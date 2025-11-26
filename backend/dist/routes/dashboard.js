"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const Node_1 = require("../models/Node");
const logger_1 = __importDefault(require("../utils/logger"));
const router = (0, express_1.Router)();
/**
 * GET /api/dashboard/summary
 * Get overall infrastructure summary
 */
router.get('/summary', async (_req, res) => {
    try {
        const nodes = await Node_1.Node.find({});
        const summary = {
            totalNodes: nodes.length,
            onlineNodes: nodes.filter(n => n.status === 'online').length,
            offlineNodes: nodes.filter(n => n.status === 'offline').length,
            degradedNodes: nodes.filter(n => n.status === 'degraded').length,
            totalServices: nodes.reduce((sum, n) => sum + n.services.length, 0),
            onlineServices: nodes.reduce((sum, n) => sum + n.services.filter(s => s.status === 'online').length, 0),
            lastUpdate: new Date(),
        };
        res.json(summary);
    }
    catch (error) {
        logger_1.default.error('Error fetching dashboard summary:', error);
        res.status(500).json({ error: 'Failed to fetch dashboard summary' });
    }
});
/**
 * GET /api/dashboard/alerts
 * Get current alerts (offline/degraded nodes)
 */
router.get('/alerts', async (_req, res) => {
    try {
        const problematicNodes = await Node_1.Node.find({
            status: { $in: ['offline', 'degraded'] }
        }).select('name type status lastCheck');
        const alerts = problematicNodes.map(node => ({
            nodeId: node._id,
            nodeName: node.name,
            type: node.type,
            status: node.status,
            lastCheck: node.lastCheck,
            severity: node.status === 'offline' ? 'critical' : 'warning'
        }));
        res.json(alerts);
    }
    catch (error) {
        logger_1.default.error('Error fetching alerts:', error);
        res.status(500).json({ error: 'Failed to fetch alerts' });
    }
});
exports.default = router;
//# sourceMappingURL=dashboard.js.map