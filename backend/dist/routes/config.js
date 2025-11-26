"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const Node_1 = require("../models/Node");
const StatusHistory_1 = require("../models/StatusHistory");
const HealthCheckService_1 = require("../services/HealthCheckService");
const logger_1 = __importDefault(require("../utils/logger"));
const router = (0, express_1.Router)();
/**
 * GET /api/config/export
 * Export full configuration as JSON
 */
router.get('/export', async (_req, res) => {
    try {
        const nodes = await Node_1.Node.find({});
        const exportData = {
            version: '1.0.0',
            exportedAt: new Date().toISOString(),
            nodes: nodes.map(node => ({
                name: node.name,
                description: node.description,
                type: node.type,
                parentId: node.parentId,
                healthCheck: node.healthCheck,
                services: node.services.map(service => ({
                    name: service.name,
                    description: service.description,
                    healthCheck: service.healthCheck,
                })),
                position: node.position,
                tags: node.tags,
                metadata: node.metadata,
            })),
        };
        logger_1.default.info('Configuration exported');
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Content-Disposition', `attachment; filename="nodestats-config-${Date.now()}.json"`);
        res.json(exportData);
    }
    catch (error) {
        logger_1.default.error('Error exporting configuration:', error);
        res.status(500).json({ error: 'Failed to export configuration' });
    }
});
/**
 * POST /api/config/import
 * Import configuration from JSON
 * Options: merge (add new nodes) or replace (delete all and import)
 */
router.post('/import', async (req, res) => {
    try {
        const { nodes, options } = req.body;
        const mode = options?.mode || 'merge'; // 'merge' or 'replace'
        if (!nodes || !Array.isArray(nodes)) {
            return res.status(400).json({ error: 'Invalid import data: nodes array required' });
        }
        let importedCount = 0;
        let updatedCount = 0;
        let errorCount = 0;
        const errors = [];
        // If replace mode, delete all existing nodes and history
        if (mode === 'replace') {
            logger_1.default.info('Replace mode: Deleting all existing nodes');
            // Stop all health checks
            HealthCheckService_1.healthCheckService.stop();
            // Delete all nodes and history
            await Node_1.Node.deleteMany({});
            await StatusHistory_1.StatusHistory.deleteMany({});
            logger_1.default.info('All existing data deleted');
        }
        // Build a map to handle parent references
        const oldIdToNewId = new Map();
        const nodesByOldId = new Map();
        // First pass: collect all nodes
        nodes.forEach(nodeData => {
            const oldId = nodeData._id || nodeData.id;
            if (oldId) {
                nodesByOldId.set(oldId, nodeData);
            }
        });
        // Second pass: import nodes (root nodes first, then children)
        const processNode = async (nodeData, isRetry = false) => {
            try {
                // If node has a parent, check if parent exists or has been imported
                if (nodeData.parentId) {
                    const newParentId = oldIdToNewId.get(nodeData.parentId);
                    if (!newParentId) {
                        // Parent not yet imported, will retry later
                        if (!isRetry) {
                            return false;
                        }
                        // On retry, check if parent exists in database
                        const parentExists = await Node_1.Node.findOne({
                            name: nodesByOldId.get(nodeData.parentId)?.name
                        });
                        if (parentExists) {
                            oldIdToNewId.set(nodeData.parentId, parentExists._id.toString());
                            nodeData.parentId = parentExists._id;
                        }
                        else {
                            // Skip parent reference if not found
                            delete nodeData.parentId;
                        }
                    }
                    else {
                        nodeData.parentId = newParentId;
                    }
                }
                // Check if node already exists (by name)
                const existingNode = await Node_1.Node.findOne({ name: nodeData.name });
                if (existingNode && mode === 'merge') {
                    // Update existing node
                    Object.assign(existingNode, {
                        description: nodeData.description,
                        type: nodeData.type,
                        parentId: nodeData.parentId,
                        healthCheck: nodeData.healthCheck,
                        services: nodeData.services || [],
                        position: nodeData.position,
                        tags: nodeData.tags,
                        metadata: nodeData.metadata,
                    });
                    await existingNode.save();
                    const oldId = nodeData._id || nodeData.id;
                    if (oldId) {
                        oldIdToNewId.set(oldId, existingNode._id.toString());
                    }
                    // Reschedule health checks
                    HealthCheckService_1.healthCheckService.scheduleNodeCheck(existingNode);
                    updatedCount++;
                    logger_1.default.info(`Updated node: ${nodeData.name}`);
                }
                else {
                    // Create new node
                    const newNode = new Node_1.Node({
                        name: nodeData.name,
                        description: nodeData.description,
                        type: nodeData.type,
                        parentId: nodeData.parentId,
                        healthCheck: nodeData.healthCheck,
                        services: nodeData.services || [],
                        position: nodeData.position,
                        tags: nodeData.tags,
                        metadata: nodeData.metadata,
                    });
                    await newNode.save();
                    const oldId = nodeData._id || nodeData.id;
                    if (oldId) {
                        oldIdToNewId.set(oldId, newNode._id.toString());
                    }
                    // Schedule health checks
                    HealthCheckService_1.healthCheckService.scheduleNodeCheck(newNode);
                    importedCount++;
                    logger_1.default.info(`Imported node: ${nodeData.name}`);
                }
                return true;
            }
            catch (error) {
                errorCount++;
                const errorMsg = `Failed to import node ${nodeData.name}: ${error.message}`;
                errors.push(errorMsg);
                logger_1.default.error(errorMsg);
                return false;
            }
        };
        // Process root nodes first
        const pendingNodes = [];
        for (const nodeData of nodes) {
            if (!nodeData.parentId) {
                await processNode(nodeData);
            }
            else {
                pendingNodes.push(nodeData);
            }
        }
        // Process child nodes (retry logic for parent references)
        let retryCount = 0;
        const maxRetries = 3;
        while (pendingNodes.length > 0 && retryCount < maxRetries) {
            const remainingNodes = [];
            for (const nodeData of pendingNodes) {
                const success = await processNode(nodeData, retryCount > 0);
                if (!success) {
                    remainingNodes.push(nodeData);
                }
            }
            if (remainingNodes.length === pendingNodes.length) {
                // No progress made, increment retry counter
                retryCount++;
            }
            else {
                retryCount = 0; // Reset if we made progress
            }
            pendingNodes.length = 0;
            pendingNodes.push(...remainingNodes);
        }
        // Log any remaining failed nodes
        if (pendingNodes.length > 0) {
            pendingNodes.forEach(nodeData => {
                const errorMsg = `Failed to import node ${nodeData.name}: parent not found`;
                errors.push(errorMsg);
                logger_1.default.error(errorMsg);
                errorCount++;
            });
        }
        // Restart health check service if it was stopped
        if (mode === 'replace') {
            await HealthCheckService_1.healthCheckService.start();
        }
        logger_1.default.info(`Import completed: ${importedCount} imported, ${updatedCount} updated, ${errorCount} errors`);
        return res.json({
            success: true,
            mode,
            imported: importedCount,
            updated: updatedCount,
            errors: errorCount,
            errorDetails: errors.length > 0 ? errors : undefined,
        });
    }
    catch (error) {
        logger_1.default.error('Error importing configuration:', error);
        // Try to restart health check service if it was stopped
        try {
            await HealthCheckService_1.healthCheckService.start();
        }
        catch (restartError) {
            logger_1.default.error('Failed to restart health check service:', restartError);
        }
        return res.status(500).json({ error: 'Failed to import configuration' });
    }
});
/**
 * POST /api/config/validate
 * Validate configuration file without importing
 */
router.post('/validate', async (req, res) => {
    try {
        const { nodes } = req.body;
        if (!nodes || !Array.isArray(nodes)) {
            return res.status(400).json({
                valid: false,
                error: 'Invalid format: nodes array required'
            });
        }
        const issues = [];
        const warnings = [];
        // Check for required fields
        nodes.forEach((node, index) => {
            if (!node.name) {
                issues.push(`Node at index ${index}: name is required`);
            }
            if (!node.type) {
                issues.push(`Node at index ${index}: type is required`);
            }
            if (node.healthCheck && !node.healthCheck.method) {
                issues.push(`Node at index ${index}: healthCheck.method is required`);
            }
            // Check for valid health check configuration
            if (node.healthCheck) {
                const method = node.healthCheck.method;
                if (!['http', 'https', 'tcp', 'icmp'].includes(method)) {
                    issues.push(`Node ${node.name}: invalid healthCheck method '${method}'`);
                }
                if ((method === 'http' || method === 'https') && !node.healthCheck.url) {
                    issues.push(`Node ${node.name}: healthCheck.url required for HTTP/HTTPS`);
                }
                if (method === 'tcp' && (!node.healthCheck.host || !node.healthCheck.port)) {
                    issues.push(`Node ${node.name}: healthCheck.host and port required for TCP`);
                }
                if (method === 'icmp' && !node.healthCheck.host) {
                    issues.push(`Node ${node.name}: healthCheck.host required for ICMP`);
                }
            }
            // Check services
            if (node.services && Array.isArray(node.services)) {
                node.services.forEach((service, serviceIndex) => {
                    if (!service.name) {
                        issues.push(`Node ${node.name}, service at index ${serviceIndex}: name is required`);
                    }
                    if (!service.healthCheck || !service.healthCheck.method) {
                        issues.push(`Node ${node.name}, service ${service.name}: healthCheck.method is required`);
                    }
                });
            }
        });
        // Check for duplicate names
        const nameCount = new Map();
        nodes.forEach(node => {
            if (node.name) {
                nameCount.set(node.name, (nameCount.get(node.name) || 0) + 1);
            }
        });
        nameCount.forEach((count, name) => {
            if (count > 1) {
                warnings.push(`Duplicate node name: '${name}' (${count} occurrences)`);
            }
        });
        // Check for orphaned parent references
        const nodeIds = new Set(nodes.map(n => n._id || n.id).filter(Boolean));
        nodes.forEach(node => {
            if (node.parentId && !nodeIds.has(node.parentId)) {
                warnings.push(`Node ${node.name}: parent reference '${node.parentId}' not found in import data`);
            }
        });
        const valid = issues.length === 0;
        return res.json({
            valid,
            nodeCount: nodes.length,
            issues: issues.length > 0 ? issues : undefined,
            warnings: warnings.length > 0 ? warnings : undefined,
        });
    }
    catch (error) {
        logger_1.default.error('Error validating configuration:', error);
        return res.status(500).json({
            valid: false,
            error: 'Validation failed'
        });
    }
});
exports.default = router;
//# sourceMappingURL=config.js.map