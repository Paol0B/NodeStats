import axios from 'axios';
import type { Node, NodeTree, DashboardSummary, Alert, NodeStats, StatusHistoryEntry } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Node API endpoints
 */
export const nodesAPI = {
  /**
   * Get all nodes
   */
  getAll: async (params?: { parentId?: string; type?: string; status?: string }) => {
    const response = await api.get<Node[]>('/nodes', { params });
    return response.data;
  },

  /**
   * Get nodes as a tree structure
   */
  getTree: async () => {
    const response = await api.get<NodeTree[]>('/nodes/tree');
    return response.data;
  },

  /**
   * Get a single node by ID
   */
  getById: async (id: string) => {
    const response = await api.get<Node>(`/nodes/${id}`);
    return response.data;
  },

  /**
   * Create a new node
   */
  create: async (node: Partial<Node>) => {
    const response = await api.post<Node>('/nodes', node);
    return response.data;
  },

  /**
   * Update a node
   */
  update: async (id: string, node: Partial<Node>) => {
    const response = await api.put<Node>(`/nodes/${id}`, node);
    return response.data;
  },

  /**
   * Delete a node
   */
  delete: async (id: string) => {
    const response = await api.delete(`/nodes/${id}`);
    return response.data;
  },

  /**
   * Add a service to a node
   */
  addService: async (nodeId: string, service: any) => {
    const response = await api.post<Node>(`/nodes/${nodeId}/services`, service);
    return response.data;
  },

  /**
   * Update a service
   */
  updateService: async (nodeId: string, serviceId: string, service: any) => {
    const response = await api.put<Node>(`/nodes/${nodeId}/services/${serviceId}`, service);
    return response.data;
  },

  /**
   * Delete a service
   */
  deleteService: async (nodeId: string, serviceId: string) => {
    const response = await api.delete(`/nodes/${nodeId}/services/${serviceId}`);
    return response.data;
  },

  /**
   * Manually trigger a health check
   */
  triggerCheck: async (nodeId: string) => {
    const response = await api.post(`/nodes/${nodeId}/check`);
    return response.data;
  },
};

/**
 * Dashboard API endpoints
 */
export const dashboardAPI = {
  /**
   * Get dashboard summary
   */
  getSummary: async () => {
    const response = await api.get<DashboardSummary>('/dashboard/summary');
    return response.data;
  },

  /**
   * Get current alerts
   */
  getAlerts: async () => {
    const response = await api.get<Alert[]>('/dashboard/alerts');
    return response.data;
  },
};

/**
 * History API endpoints
 */
export const historyAPI = {
  /**
   * Get status history for a node
   */
  getHistory: async (
    nodeId: string,
    params?: { from?: string; to?: string; limit?: number; serviceName?: string }
  ) => {
    const response = await api.get<StatusHistoryEntry[]>(`/history/${nodeId}`, { params });
    return response.data;
  },

  /**
   * Get node statistics
   */
  getStats: async (nodeId: string, period: '1h' | '24h' | '7d' | '30d' = '24h') => {
    const response = await api.get<NodeStats>(`/history/${nodeId}/stats`, {
      params: { period },
    });
    return response.data;
  },
};

/**
 * Configuration API endpoints
 */
export const configAPI = {
  /**
   * Export configuration as JSON
   */
  exportConfig: async () => {
    const response = await api.get('/config/export', {
      responseType: 'blob',
    });
    return response.data;
  },

  /**
   * Import configuration from JSON
   */
  importConfig: async (data: any, mode: 'merge' | 'replace' = 'merge') => {
    const response = await api.post('/config/import', {
      nodes: data.nodes,
      options: { mode },
    });
    return response.data;
  },

  /**
   * Validate configuration without importing
   */
  validateConfig: async (data: any) => {
    const response = await api.post('/config/validate', {
      nodes: data.nodes,
    });
    return response.data;
  },
};

export default api;
