"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.healthCheckService = exports.HealthCheckService = void 0;
const axios_1 = __importDefault(require("axios"));
const Node_1 = require("../models/Node");
const StatusHistory_1 = require("../models/StatusHistory");
const logger_1 = __importDefault(require("../utils/logger"));
const events_1 = require("events");
/**
 * HealthCheckService
 * Manages health checks for all nodes and services
 * Emits events when status changes occur
 */
class HealthCheckService extends events_1.EventEmitter {
    constructor() {
        super(...arguments);
        this.checkIntervals = new Map();
        this.isRunning = false;
    }
    /**
     * Start the health check service
     */
    async start() {
        if (this.isRunning) {
            logger_1.default.warn('HealthCheckService is already running');
            return;
        }
        this.isRunning = true;
        logger_1.default.info('Starting HealthCheckService');
        // Load all nodes and start checking them
        await this.initializeChecks();
    }
    /**
     * Stop the health check service
     */
    stop() {
        logger_1.default.info('Stopping HealthCheckService');
        this.isRunning = false;
        // Clear all intervals
        this.checkIntervals.forEach((interval) => clearInterval(interval));
        this.checkIntervals.clear();
    }
    /**
     * Initialize health checks for all nodes
     */
    async initializeChecks() {
        try {
            const nodes = await Node_1.Node.find({});
            for (const node of nodes) {
                this.scheduleNodeCheck(node);
            }
            logger_1.default.info(`Initialized health checks for ${nodes.length} nodes`);
        }
        catch (error) {
            logger_1.default.error('Error initializing health checks:', error);
        }
    }
    /**
     * Schedule health check for a specific node
     */
    scheduleNodeCheck(node) {
        const nodeId = node._id.toString();
        // Clear existing interval if any
        if (this.checkIntervals.has(nodeId)) {
            clearInterval(this.checkIntervals.get(nodeId));
        }
        // Perform immediate check
        this.checkNode(node);
        // Schedule recurring checks
        const interval = node.healthCheck?.interval || 30000;
        const intervalId = setInterval(() => {
            this.checkNode(node);
        }, interval);
        this.checkIntervals.set(nodeId, intervalId);
    }
    /**
     * Remove scheduled check for a node
     */
    removeNodeCheck(nodeId) {
        if (this.checkIntervals.has(nodeId)) {
            clearInterval(this.checkIntervals.get(nodeId));
            this.checkIntervals.delete(nodeId);
        }
    }
    /**
     * Perform health check on a node and its services
     */
    async checkNode(node) {
        try {
            // Check the node itself if it has a health check configured
            if (node.healthCheck) {
                const result = await this.performCheck(node.healthCheck);
                await this.updateNodeStatus(node._id.toString(), result);
            }
            // Check all services
            for (const service of node.services) {
                const result = await this.performCheck(service.healthCheck);
                await this.updateServiceStatus(node._id.toString(), service._id.toString(), result);
            }
            // Update overall node status based on services
            await this.updateOverallNodeStatus(node._id.toString());
        }
        catch (error) {
            logger_1.default.error(`Error checking node ${node.name}:`, error);
        }
    }
    /**
     * Perform a single health check based on the method
     */
    async performCheck(healthCheck) {
        const startTime = Date.now();
        try {
            switch (healthCheck.method) {
                case Node_1.CheckMethod.HTTP:
                case Node_1.CheckMethod.HTTPS:
                    return await this.performHttpCheck(healthCheck);
                case Node_1.CheckMethod.TCP:
                    return await this.performTcpCheck(healthCheck);
                case Node_1.CheckMethod.ICMP:
                    return await this.performIcmpCheck(healthCheck);
                default:
                    return {
                        status: Node_1.NodeStatus.UNKNOWN,
                        errorMessage: `Unsupported check method: ${healthCheck.method}`
                    };
            }
        }
        catch (error) {
            const responseTime = Date.now() - startTime;
            return {
                status: Node_1.NodeStatus.OFFLINE,
                responseTime,
                errorMessage: error.message
            };
        }
    }
    /**
     * Perform HTTP/HTTPS health check
     */
    async performHttpCheck(healthCheck) {
        const startTime = Date.now();
        try {
            const config = {
                method: 'GET',
                url: healthCheck.url,
                timeout: healthCheck.timeout || 5000,
                headers: healthCheck.headers || {},
                validateStatus: () => true // Don't throw on any status
            };
            const response = await (0, axios_1.default)(config);
            const responseTime = Date.now() - startTime;
            const expectedStatus = healthCheck.expectedStatus || 200;
            const isHealthy = response.status === expectedStatus;
            return {
                status: isHealthy ? Node_1.NodeStatus.ONLINE : Node_1.NodeStatus.DEGRADED,
                responseTime,
                errorMessage: isHealthy ? undefined : `Unexpected status: ${response.status}`
            };
        }
        catch (error) {
            const responseTime = Date.now() - startTime;
            return {
                status: Node_1.NodeStatus.OFFLINE,
                responseTime,
                errorMessage: error.message
            };
        }
    }
    /**
     * Perform TCP health check
     */
    async performTcpCheck(healthCheck) {
        const startTime = Date.now();
        if (!healthCheck.host) {
            return {
                status: Node_1.NodeStatus.OFFLINE,
                responseTime: 0,
                errorMessage: 'Host is required for TCP check'
            };
        }
        if (!healthCheck.port) {
            return {
                status: Node_1.NodeStatus.OFFLINE,
                responseTime: 0,
                errorMessage: 'Port is required for TCP check'
            };
        }
        return new Promise((resolve) => {
            const net = require('net');
            const socket = new net.Socket();
            const timeout = healthCheck.timeout || 5000;
            const timer = setTimeout(() => {
                socket.destroy();
                resolve({
                    status: Node_1.NodeStatus.OFFLINE,
                    responseTime: Date.now() - startTime,
                    errorMessage: 'Connection timeout'
                });
            }, timeout);
            socket.connect(healthCheck.port, healthCheck.host, () => {
                clearTimeout(timer);
                socket.destroy();
                resolve({
                    status: Node_1.NodeStatus.ONLINE,
                    responseTime: Date.now() - startTime
                });
            });
            socket.on('error', (error) => {
                clearTimeout(timer);
                socket.destroy();
                resolve({
                    status: Node_1.NodeStatus.OFFLINE,
                    responseTime: Date.now() - startTime,
                    errorMessage: error.message
                });
            });
        });
    }
    /**
     * Perform ICMP (ping) health check
     */
    async performIcmpCheck(healthCheck) {
        const startTime = Date.now();
        if (!healthCheck.host) {
            return {
                status: Node_1.NodeStatus.OFFLINE,
                responseTime: 0,
                errorMessage: 'Host is required for ICMP check'
            };
        }
        try {
            const { exec } = require('child_process');
            const { promisify } = require('util');
            const execAsync = promisify(exec);
            const isWindows = process.platform === 'win32';
            const timeout = healthCheck.timeout || 5000;
            const timeoutSeconds = Math.floor(timeout / 1000);
            // Build ping command based on OS
            const pingCommand = isWindows
                ? `ping -n 1 -w ${timeout} ${healthCheck.host}`
                : `ping -c 1 -W ${timeoutSeconds} ${healthCheck.host}`;
            const { stdout } = await execAsync(pingCommand);
            const responseTime = Date.now() - startTime;
            // Parse response time from ping output
            let actualResponseTime = responseTime;
            if (isWindows) {
                const match = stdout.match(/time[=<](\d+)ms/i);
                if (match) {
                    actualResponseTime = parseInt(match[1], 10);
                }
            }
            else {
                const match = stdout.match(/time=(\d+\.?\d*)\s*ms/i);
                if (match) {
                    actualResponseTime = parseFloat(match[1]);
                }
            }
            return {
                status: Node_1.NodeStatus.ONLINE,
                responseTime: actualResponseTime
            };
        }
        catch (error) {
            return {
                status: Node_1.NodeStatus.OFFLINE,
                responseTime: Date.now() - startTime,
                errorMessage: 'Ping failed - host unreachable'
            };
        }
    }
    /**
     * Update node status in database
     */
    async updateNodeStatus(nodeId, result) {
        try {
            const updateData = {
                status: result.status,
                lastCheck: new Date(),
                responseTime: result.responseTime
            };
            if (result.status === Node_1.NodeStatus.ONLINE) {
                updateData.lastOnline = new Date();
            }
            const updatedNode = await Node_1.Node.findByIdAndUpdate(nodeId, updateData, { new: true });
            // Save to history
            await StatusHistory_1.StatusHistory.create({
                nodeId,
                status: result.status,
                responseTime: result.responseTime,
                errorMessage: result.errorMessage,
                timestamp: new Date()
            });
            // Emit status change event
            this.emit('statusChange', {
                nodeId,
                status: result.status,
                responseTime: result.responseTime,
                node: updatedNode
            });
            logger_1.default.debug(`Node ${nodeId} status updated to ${result.status}`);
        }
        catch (error) {
            logger_1.default.error(`Error updating node status for ${nodeId}:`, error);
        }
    }
    /**
     * Update service status within a node
     */
    async updateServiceStatus(nodeId, serviceId, result) {
        try {
            const node = await Node_1.Node.findById(nodeId);
            if (!node)
                return;
            const service = node.services.find(s => s._id.toString() === serviceId);
            if (!service)
                return;
            service.status = result.status;
            service.lastCheck = new Date();
            service.responseTime = result.responseTime;
            if (result.status === Node_1.NodeStatus.ONLINE) {
                service.lastOnline = new Date();
            }
            await node.save();
            // Save to history
            await StatusHistory_1.StatusHistory.create({
                nodeId,
                serviceName: service.name,
                status: result.status,
                responseTime: result.responseTime,
                errorMessage: result.errorMessage,
                timestamp: new Date()
            });
            // Emit status change event
            this.emit('statusChange', {
                nodeId,
                serviceId,
                serviceName: service.name,
                status: result.status,
                responseTime: result.responseTime
            });
            logger_1.default.debug(`Service ${service.name} status updated to ${result.status}`);
        }
        catch (error) {
            logger_1.default.error(`Error updating service status for ${serviceId}:`, error);
        }
    }
    /**
     * Update overall node status based on service statuses
     */
    async updateOverallNodeStatus(nodeId) {
        try {
            const node = await Node_1.Node.findById(nodeId);
            if (!node || node.services.length === 0)
                return;
            const serviceStatuses = node.services.map(s => s.status);
            let overallStatus;
            if (serviceStatuses.every(s => s === Node_1.NodeStatus.ONLINE)) {
                overallStatus = Node_1.NodeStatus.ONLINE;
            }
            else if (serviceStatuses.every(s => s === Node_1.NodeStatus.OFFLINE)) {
                overallStatus = Node_1.NodeStatus.OFFLINE;
            }
            else {
                overallStatus = Node_1.NodeStatus.DEGRADED;
            }
            if (node.status !== overallStatus) {
                node.status = overallStatus;
                await node.save();
                this.emit('statusChange', {
                    nodeId,
                    status: overallStatus,
                    node
                });
            }
        }
        catch (error) {
            logger_1.default.error(`Error updating overall node status for ${nodeId}:`, error);
        }
    }
    /**
     * Manually trigger a check for a specific node
     */
    async triggerNodeCheck(nodeId) {
        const node = await Node_1.Node.findById(nodeId);
        if (node) {
            await this.checkNode(node);
        }
    }
}
exports.HealthCheckService = HealthCheckService;
// Export singleton instance
exports.healthCheckService = new HealthCheckService();
//# sourceMappingURL=HealthCheckService.js.map