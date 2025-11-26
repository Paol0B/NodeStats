"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const StatusHistory_1 = require("../models/StatusHistory");
const express_validator_1 = require("express-validator");
const logger_1 = __importDefault(require("../utils/logger"));
const router = (0, express_1.Router)();
/**
 * GET /api/history/:nodeId
 * Get status history for a specific node
 */
router.get('/:nodeId', [
    (0, express_validator_1.param)('nodeId').isMongoId(),
    (0, express_validator_1.query)('from').optional().isISO8601(),
    (0, express_validator_1.query)('to').optional().isISO8601(),
    (0, express_validator_1.query)('limit').optional().isInt({ min: 1, max: 1000 }),
], async (req, res) => {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    try {
        const { nodeId } = req.params;
        const { from, to, limit = 100, serviceName } = req.query;
        const filter = { nodeId };
        if (serviceName) {
            filter.serviceName = serviceName;
        }
        if (from || to) {
            filter.timestamp = {};
            if (from)
                filter.timestamp.$gte = new Date(from);
            if (to)
                filter.timestamp.$lte = new Date(to);
        }
        const history = await StatusHistory_1.StatusHistory
            .find(filter)
            .sort({ timestamp: -1 })
            .limit(Number(limit));
        return res.json(history);
    }
    catch (error) {
        logger_1.default.error('Error fetching status history:', error);
        return res.status(500).json({ error: 'Failed to fetch status history' });
    }
});
/**
 * GET /api/history/:nodeId/stats
 * Get uptime statistics for a node
 */
router.get('/:nodeId/stats', [
    (0, express_validator_1.param)('nodeId').isMongoId(),
    (0, express_validator_1.query)('period').optional().isIn(['1h', '24h', '7d', '30d']),
], async (req, res) => {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    try {
        const { nodeId } = req.params;
        const period = req.query.period || '24h';
        // Calculate time range
        const now = new Date();
        const periodMs = {
            '1h': 60 * 60 * 1000,
            '24h': 24 * 60 * 60 * 1000,
            '7d': 7 * 24 * 60 * 60 * 1000,
            '30d': 30 * 24 * 60 * 60 * 1000,
        };
        const from = new Date(now.getTime() - periodMs[period]);
        const history = await StatusHistory_1.StatusHistory.find({
            nodeId,
            timestamp: { $gte: from }
        }).sort({ timestamp: 1 });
        // Calculate statistics
        const total = history.length;
        const online = history.filter(h => h.status === 'online').length;
        const uptime = total > 0 ? (online / total) * 100 : 0;
        const responseTimes = history
            .filter(h => h.responseTime !== undefined)
            .map(h => h.responseTime);
        const avgResponseTime = responseTimes.length > 0
            ? responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length
            : 0;
        return res.json({
            period,
            uptime: uptime.toFixed(2),
            totalChecks: total,
            onlineChecks: online,
            avgResponseTime: avgResponseTime.toFixed(2),
            history: history.slice(-50) // Last 50 entries for charting
        });
    }
    catch (error) {
        logger_1.default.error('Error fetching stats:', error);
        return res.status(500).json({ error: 'Failed to fetch statistics' });
    }
});
exports.default = router;
//# sourceMappingURL=history.js.map