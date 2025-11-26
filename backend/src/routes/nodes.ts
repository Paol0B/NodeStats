import { Router, Request, Response } from 'express';
import { Node } from '../models/Node';
import { healthCheckService } from '../services/HealthCheckService';
import { body, param, validationResult } from 'express-validator';
import logger from '../utils/logger';

const router = Router();

/**
 * GET /api/nodes
 * Get all nodes with optional filtering
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const { parentId, type, status } = req.query;
    const filter: any = {};

    if (parentId) filter.parentId = parentId;
    if (type) filter.type = type;
    if (status) filter.status = status;

    const nodes = await Node.find(filter).sort({ createdAt: -1 });
    res.json(nodes);
  } catch (error) {
    logger.error('Error fetching nodes:', error);
    res.status(500).json({ error: 'Failed to fetch nodes' });
  }
});

/**
 * GET /api/nodes/tree
 * Get nodes in a tree structure
 */
router.get('/tree', async (_req: Request, res: Response) => {
  try {
    const allNodes = await Node.find({});
    
    // Build tree structure
    const nodeMap = new Map();
    const rootNodes: any[] = [];

    // First pass: create map
    allNodes.forEach(node => {
      nodeMap.set(node._id.toString(), {
        ...node.toObject(),
        children: []
      });
    });

    // Second pass: build tree
    allNodes.forEach(node => {
      const nodeObj = nodeMap.get(node._id.toString());
      if (node.parentId) {
        const parent = nodeMap.get(node.parentId.toString());
        if (parent) {
          parent.children.push(nodeObj);
        } else {
          rootNodes.push(nodeObj);
        }
      } else {
        rootNodes.push(nodeObj);
      }
    });

    res.json(rootNodes);
  } catch (error) {
    logger.error('Error fetching node tree:', error);
    res.status(500).json({ error: 'Failed to fetch node tree' });
  }
});

/**
 * GET /api/nodes/:id
 * Get a specific node by ID
 */
router.get('/:id', 
  param('id').isMongoId(),
  async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const node = await Node.findById(req.params.id);
      
      if (!node) {
        return res.status(404).json({ error: 'Node not found' });
      }

      return res.json(node);
    } catch (error) {
      logger.error('Error fetching node:', error);
      return res.status(500).json({ error: 'Failed to fetch node' });
    }
  }
);

/**
 * POST /api/nodes
 * Create a new node
 */
router.post('/',
  [
    body('name').notEmpty().trim(),
    body('type').notEmpty().trim(),
    body('healthCheck.method').optional().isIn(['http', 'https', 'tcp', 'icmp']),
  ],
  async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const node = new Node(req.body);
      await node.save();

      // Schedule health checks for the new node
      healthCheckService.scheduleNodeCheck(node);

      logger.info(`Created new node: ${node.name} (${node._id})`);
      return res.status(201).json(node);
    } catch (error) {
      logger.error('Error creating node:', error);
      return res.status(500).json({ error: 'Failed to create node' });
    }
  }
);

/**
 * PUT /api/nodes/:id
 * Update an existing node
 */
router.put('/:id',
  [
    param('id').isMongoId(),
    body('name').optional().notEmpty().trim(),
    body('type').optional().notEmpty().trim(),
  ],
  async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const node = await Node.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true }
      );

      if (!node) {
        return res.status(404).json({ error: 'Node not found' });
      }

      // Reschedule health checks if health check config changed
      if (req.body.healthCheck) {
        healthCheckService.scheduleNodeCheck(node);
      }

      logger.info(`Updated node: ${node.name} (${node._id})`);
      return res.json(node);
    } catch (error) {
      logger.error('Error updating node:', error);
      return res.status(500).json({ error: 'Failed to update node' });
    }
  }
);

/**
 * DELETE /api/nodes/:id
 * Delete a node
 */
router.delete('/:id',
  param('id').isMongoId(),
  async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const node = await Node.findByIdAndDelete(req.params.id);

      if (!node) {
        return res.status(404).json({ error: 'Node not found' });
      }

      // Remove scheduled health checks
      healthCheckService.removeNodeCheck(req.params.id);

      // Delete child nodes
      await Node.deleteMany({ parentId: req.params.id });

      logger.info(`Deleted node: ${node.name} (${node._id})`);
      return res.json({ message: 'Node deleted successfully' });
    } catch (error) {
      logger.error('Error deleting node:', error);
      return res.status(500).json({ error: 'Failed to delete node' });
    }
  }
);

/**
 * POST /api/nodes/:id/services
 * Add a service to a node
 */
router.post('/:id/services',
  [
    param('id').isMongoId(),
    body('name').notEmpty().trim(),
    body('healthCheck.method').isIn(['http', 'https', 'tcp', 'icmp']),
  ],
  async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const node = await Node.findById(req.params.id);

      if (!node) {
        return res.status(404).json({ error: 'Node not found' });
      }

      node.services.push(req.body);
      await node.save();

      // Reschedule health checks
      healthCheckService.scheduleNodeCheck(node);

      logger.info(`Added service ${req.body.name} to node ${node.name}`);
      return res.status(201).json(node);
    } catch (error) {
      logger.error('Error adding service:', error);
      return res.status(500).json({ error: 'Failed to add service' });
    }
  }
);

/**
 * PUT /api/nodes/:nodeId/services/:serviceId
 * Update a service
 */
router.put('/:nodeId/services/:serviceId',
  [
    param('nodeId').isMongoId(),
    param('serviceId').isMongoId(),
  ],
  async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const node = await Node.findById(req.params.nodeId);

      if (!node) {
        return res.status(404).json({ error: 'Node not found' });
      }

      const service = node.services.find(s => s._id?.toString() === req.params.serviceId);
      if (!service) {
        return res.status(404).json({ error: 'Service not found' });
      }

      Object.assign(service, req.body);
      await node.save();

      // Reschedule health checks
      healthCheckService.scheduleNodeCheck(node);

      logger.info(`Updated service ${service.name} on node ${node.name}`);
      return res.json(node);
    } catch (error) {
      logger.error('Error updating service:', error);
      return res.status(500).json({ error: 'Failed to update service' });
    }
  }
);

/**
 * DELETE /api/nodes/:nodeId/services/:serviceId
 * Delete a service
 */
router.delete('/:nodeId/services/:serviceId',
  [
    param('nodeId').isMongoId(),
    param('serviceId').isMongoId(),
  ],
  async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const node = await Node.findById(req.params.nodeId);

      if (!node) {
        return res.status(404).json({ error: 'Node not found' });
      }

      const serviceIndex = node.services.findIndex(s => s._id?.toString() === req.params.serviceId);
      if (serviceIndex === -1) {
        return res.status(404).json({ error: 'Service not found' });
      }

      node.services.splice(serviceIndex, 1);
      await node.save();

      logger.info(`Deleted service from node ${node.name}`);
      return res.json({ message: 'Service deleted successfully' });
    } catch (error) {
      logger.error('Error deleting service:', error);
      return res.status(500).json({ error: 'Failed to delete service' });
    }
  }
);

/**
 * POST /api/nodes/:id/check
 * Manually trigger a health check
 */
router.post('/:id/check',
  param('id').isMongoId(),
  async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      await healthCheckService.triggerNodeCheck(req.params.id);
      return res.json({ message: 'Health check triggered' });
    } catch (error) {
      logger.error('Error triggering health check:', error);
      return res.status(500).json({ error: 'Failed to trigger health check' });
    }
  }
);

export default router;
