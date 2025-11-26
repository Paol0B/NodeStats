/**
 * Node status enum matching backend
 */
export enum NodeStatus {
  ONLINE = 'online',
  OFFLINE = 'offline',
  DEGRADED = 'degraded',
  UNKNOWN = 'unknown'
}

/**
 * Health check method types
 */
export enum CheckMethod {
  HTTP = 'http',
  HTTPS = 'https',
  TCP = 'tcp',
  ICMP = 'icmp'
}

/**
 * Health check configuration
 */
export interface HealthCheck {
  method: CheckMethod;
  url?: string;
  host?: string;
  port?: number;
  timeout?: number;
  interval?: number;
  expectedStatus?: number;
  headers?: Record<string, string>;
}

/**
 * Position on the map
 */
export interface Position {
  x: number;
  y: number;
}

/**
 * Service interface
 */
export interface Service {
  _id?: string;
  name: string;
  description?: string;
  healthCheck: HealthCheck;
  status: NodeStatus;
  lastCheck?: string;
  lastOnline?: string;
  responseTime?: number;
  position?: Position;
}

/**
 * Node interface
 */
export interface Node {
  _id: string;
  name: string;
  description?: string;
  type: string;
  parentId?: string;
  healthCheck?: HealthCheck;
  services: Service[];
  status: NodeStatus;
  lastCheck?: string;
  lastOnline?: string;
  responseTime?: number;
  position?: Position;
  tags?: string[];
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

/**
 * Node tree structure (includes children)
 */
export interface NodeTree extends Node {
  children: NodeTree[];
}

/**
 * Status history entry
 */
export interface StatusHistoryEntry {
  _id: string;
  nodeId: string;
  serviceName?: string;
  status: NodeStatus;
  responseTime?: number;
  errorMessage?: string;
  timestamp: string;
}

/**
 * Dashboard summary
 */
export interface DashboardSummary {
  totalNodes: number;
  onlineNodes: number;
  offlineNodes: number;
  degradedNodes: number;
  totalServices: number;
  onlineServices: number;
  lastUpdate: string;
}

/**
 * Alert interface
 */
export interface Alert {
  nodeId: string;
  nodeName: string;
  type: string;
  status: NodeStatus;
  lastCheck?: string;
  severity: 'critical' | 'warning' | 'info';
}

/**
 * Statistics interface
 */
export interface NodeStats {
  period: string;
  uptime: string;
  totalChecks: number;
  onlineChecks: number;
  avgResponseTime: string;
  history: StatusHistoryEntry[];
}

/**
 * Status update event from WebSocket
 */
export interface StatusUpdateEvent {
  nodeId: string;
  serviceId?: string;
  serviceName?: string;
  status: NodeStatus;
  responseTime?: number;
  node?: Node;
}
