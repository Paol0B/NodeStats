import axios, { AxiosRequestConfig } from 'axios';
import { Node, INode, NodeStatus, CheckMethod } from '../models/Node';
import { StatusHistory } from '../models/StatusHistory';
import logger from '../utils/logger';
import { EventEmitter } from 'events';

/**
 * Result of a health check operation
 */
interface CheckResult {
  status: NodeStatus;
  responseTime?: number;
  errorMessage?: string;
}

/**
 * HealthCheckService
 * Manages health checks for all nodes and services
 * Emits events when status changes occur
 */
export class HealthCheckService extends EventEmitter {
  private checkIntervals: Map<string, NodeJS.Timeout> = new Map();
  private isRunning: boolean = false;

  /**
   * Start the health check service
   */
  async start(): Promise<void> {
    if (this.isRunning) {
      logger.warn('HealthCheckService is already running');
      return;
    }

    this.isRunning = true;
    logger.info('Starting HealthCheckService');

    // Load all nodes and start checking them
    await this.initializeChecks();
  }

  /**
   * Stop the health check service
   */
  stop(): void {
    logger.info('Stopping HealthCheckService');
    this.isRunning = false;

    // Clear all intervals
    this.checkIntervals.forEach((interval) => clearInterval(interval));
    this.checkIntervals.clear();
  }

  /**
   * Initialize health checks for all nodes
   */
  private async initializeChecks(): Promise<void> {
    try {
      const nodes = await Node.find({});
      
      for (const node of nodes) {
        this.scheduleNodeCheck(node);
      }

      logger.info(`Initialized health checks for ${nodes.length} nodes`);
    } catch (error) {
      logger.error('Error initializing health checks:', error);
    }
  }

  /**
   * Schedule health check for a specific node
   */
  scheduleNodeCheck(node: INode): void {
    const nodeId = node._id.toString();

    // Clear existing interval if any
    if (this.checkIntervals.has(nodeId)) {
      clearInterval(this.checkIntervals.get(nodeId)!);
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
  removeNodeCheck(nodeId: string): void {
    if (this.checkIntervals.has(nodeId)) {
      clearInterval(this.checkIntervals.get(nodeId)!);
      this.checkIntervals.delete(nodeId);
    }
  }

  /**
   * Perform health check on a node and its services
   */
  private async checkNode(node: INode): Promise<void> {
    try {
      // Check the node itself if it has a health check configured
      if (node.healthCheck) {
        const result = await this.performCheck(node.healthCheck);
        await this.updateNodeStatus(node._id.toString(), result);
      }

      // Check all services
      for (const service of node.services) {
        const result = await this.performCheck(service.healthCheck);
        await this.updateServiceStatus(
          node._id.toString(), 
          service._id!.toString(), 
          result
        );
      }

      // Update overall node status based on services
      await this.updateOverallNodeStatus(node._id.toString());
    } catch (error) {
      logger.error(`Error checking node ${node.name}:`, error);
    }
  }

  /**
   * Perform a single health check based on the method
   */
  private async performCheck(healthCheck: any): Promise<CheckResult> {
    const startTime = Date.now();

    try {
      switch (healthCheck.method) {
        case CheckMethod.HTTP:
        case CheckMethod.HTTPS:
          return await this.performHttpCheck(healthCheck);
        
        case CheckMethod.TCP:
          return await this.performTcpCheck(healthCheck);
        
        case CheckMethod.ICMP:
          return await this.performIcmpCheck(healthCheck);
        
        default:
          return {
            status: NodeStatus.UNKNOWN,
            errorMessage: `Unsupported check method: ${healthCheck.method}`
          };
      }
    } catch (error: any) {
      const responseTime = Date.now() - startTime;
      return {
        status: NodeStatus.OFFLINE,
        responseTime,
        errorMessage: error.message
      };
    }
  }

  /**
   * Perform HTTP/HTTPS health check
   */
  private async performHttpCheck(healthCheck: any): Promise<CheckResult> {
    const startTime = Date.now();

    try {
      const config: AxiosRequestConfig = {
        method: 'GET',
        url: healthCheck.url,
        timeout: healthCheck.timeout || 5000,
        headers: healthCheck.headers || {},
        validateStatus: () => true // Don't throw on any status
      };

      const response = await axios(config);
      const responseTime = Date.now() - startTime;

      const expectedStatus = healthCheck.expectedStatus || 200;
      const isHealthy = response.status === expectedStatus;

      return {
        status: isHealthy ? NodeStatus.ONLINE : NodeStatus.DEGRADED,
        responseTime,
        errorMessage: isHealthy ? undefined : `Unexpected status: ${response.status}`
      };
    } catch (error: any) {
      const responseTime = Date.now() - startTime;
      return {
        status: NodeStatus.OFFLINE,
        responseTime,
        errorMessage: error.message
      };
    }
  }

  /**
   * Perform TCP health check
   */
  private async performTcpCheck(healthCheck: any): Promise<CheckResult> {
    const startTime = Date.now();

    if (!healthCheck.host) {
      return {
        status: NodeStatus.OFFLINE,
        responseTime: 0,
        errorMessage: 'Host is required for TCP check'
      };
    }

    if (!healthCheck.port) {
      return {
        status: NodeStatus.OFFLINE,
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
          status: NodeStatus.OFFLINE,
          responseTime: Date.now() - startTime,
          errorMessage: 'Connection timeout'
        });
      }, timeout);

      socket.connect(healthCheck.port, healthCheck.host, () => {
        clearTimeout(timer);
        socket.destroy();
        resolve({
          status: NodeStatus.ONLINE,
          responseTime: Date.now() - startTime
        });
      });

      socket.on('error', (error: any) => {
        clearTimeout(timer);
        socket.destroy();
        resolve({
          status: NodeStatus.OFFLINE,
          responseTime: Date.now() - startTime,
          errorMessage: error.message
        });
      });
    });
  }

  /**
   * Perform ICMP (ping) health check
   */
  private async performIcmpCheck(healthCheck: any): Promise<CheckResult> {
    const startTime = Date.now();

    if (!healthCheck.host) {
      return {
        status: NodeStatus.OFFLINE,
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
      } else {
        const match = stdout.match(/time=(\d+\.?\d*)\s*ms/i);
        if (match) {
          actualResponseTime = parseFloat(match[1]);
        }
      }

      return {
        status: NodeStatus.ONLINE,
        responseTime: actualResponseTime
      };
    } catch (error: any) {
      return {
        status: NodeStatus.OFFLINE,
        responseTime: Date.now() - startTime,
        errorMessage: 'Ping failed - host unreachable'
      };
    }
  }

  /**
   * Update node status in database
   */
  private async updateNodeStatus(
    nodeId: string, 
    result: CheckResult
  ): Promise<void> {
    try {
      const updateData: any = {
        status: result.status,
        lastCheck: new Date(),
        responseTime: result.responseTime
      };

      if (result.status === NodeStatus.ONLINE) {
        updateData.lastOnline = new Date();
      }

      const updatedNode = await Node.findByIdAndUpdate(
        nodeId,
        updateData,
        { new: true }
      );

      // Save to history
      await StatusHistory.create({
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

      logger.debug(`Node ${nodeId} status updated to ${result.status}`);
    } catch (error) {
      logger.error(`Error updating node status for ${nodeId}:`, error);
    }
  }

  /**
   * Update service status within a node
   */
  private async updateServiceStatus(
    nodeId: string,
    serviceId: string,
    result: CheckResult
  ): Promise<void> {
    try {
      const node = await Node.findById(nodeId);
      if (!node) return;

      const service = node.services.find(s => s._id!.toString() === serviceId);
      if (!service) return;

      service.status = result.status;
      service.lastCheck = new Date();
      service.responseTime = result.responseTime;

      if (result.status === NodeStatus.ONLINE) {
        service.lastOnline = new Date();
      }

      await node.save();

      // Save to history
      await StatusHistory.create({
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

      logger.debug(`Service ${service.name} status updated to ${result.status}`);
    } catch (error) {
      logger.error(`Error updating service status for ${serviceId}:`, error);
    }
  }

  /**
   * Update overall node status based on service statuses
   */
  private async updateOverallNodeStatus(nodeId: string): Promise<void> {
    try {
      const node = await Node.findById(nodeId);
      if (!node || node.services.length === 0) return;

      const serviceStatuses = node.services.map(s => s.status);
      
      let overallStatus: NodeStatus;
      
      if (serviceStatuses.every(s => s === NodeStatus.ONLINE)) {
        overallStatus = NodeStatus.ONLINE;
      } else if (serviceStatuses.every(s => s === NodeStatus.OFFLINE)) {
        overallStatus = NodeStatus.OFFLINE;
      } else {
        overallStatus = NodeStatus.DEGRADED;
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
    } catch (error) {
      logger.error(`Error updating overall node status for ${nodeId}:`, error);
    }
  }

  /**
   * Manually trigger a check for a specific node
   */
  async triggerNodeCheck(nodeId: string): Promise<void> {
    const node = await Node.findById(nodeId);
    if (node) {
      await this.checkNode(node);
    }
  }
}

// Export singleton instance
export const healthCheckService = new HealthCheckService();
