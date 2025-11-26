import { Router, Request, Response } from 'express';
import { StatusHistory } from '../models/StatusHistory';
import { param, query, validationResult } from 'express-validator';
import logger from '../utils/logger';

const router = Router();

/**
 * GET /api/history/:nodeId
 * Get status history for a specific node
 */
router.get('/:nodeId',
  [
    param('nodeId').isMongoId(),
    query('from').optional().isISO8601(),
    query('to').optional().isISO8601(),
    query('limit').optional().isInt({ min: 1, max: 1000 }),
  ],
  async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { nodeId } = req.params;
      const { from, to, limit = 100, serviceName } = req.query;

      const filter: any = { nodeId };

      if (serviceName) {
        filter.serviceName = serviceName;
      }

      if (from || to) {
        filter.timestamp = {};
        if (from) filter.timestamp.$gte = new Date(from as string);
        if (to) filter.timestamp.$lte = new Date(to as string);
      }

      const history = await StatusHistory
        .find(filter)
        .sort({ timestamp: -1 })
        .limit(Number(limit));

      return res.json(history);
    } catch (error) {
      logger.error('Error fetching status history:', error);
      return res.status(500).json({ error: 'Failed to fetch status history' });
    }
  }
);

/**
 * GET /api/history/:nodeId/stats
 * Get uptime statistics for a node
 */
router.get('/:nodeId/stats',
  [
    param('nodeId').isMongoId(),
    query('period').optional().isIn(['1h', '24h', '7d', '30d']),
  ],
  async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { nodeId } = req.params;
      const period = (req.query.period as string) || '24h';

      // Calculate time range
      const now = new Date();
      const periodMs: Record<string, number> = {
        '1h': 60 * 60 * 1000,
        '24h': 24 * 60 * 60 * 1000,
        '7d': 7 * 24 * 60 * 60 * 1000,
        '30d': 30 * 24 * 60 * 60 * 1000,
      };

      const from = new Date(now.getTime() - periodMs[period]);

      const history = await StatusHistory.find({
        nodeId,
        timestamp: { $gte: from }
      }).sort({ timestamp: 1 });

      // Calculate statistics
      const total = history.length;
      const online = history.filter(h => h.status === 'online').length;
      const uptime = total > 0 ? (online / total) * 100 : 0;

      const responseTimes = history
        .filter(h => h.responseTime !== undefined)
        .map(h => h.responseTime!);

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
    } catch (error) {
      logger.error('Error fetching stats:', error);
      return res.status(500).json({ error: 'Failed to fetch statistics' });
    }
  }
);

export default router;
