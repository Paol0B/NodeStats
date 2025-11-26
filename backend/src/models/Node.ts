import mongoose, { Document, Schema } from 'mongoose';

/**
 * Health check method types supported by the system
 */
export enum CheckMethod {
  HTTP = 'http',
  HTTPS = 'https',
  TCP = 'tcp',
  ICMP = 'icmp'
}

/**
 * Status of a node or service
 */
export enum NodeStatus {
  ONLINE = 'online',
  OFFLINE = 'offline',
  DEGRADED = 'degraded',
  UNKNOWN = 'unknown'
}

/**
 * Interface for health check configuration
 */
export interface IHealthCheck {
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
 * Interface for position on the map
 */
export interface IPosition {
  x: number;
  y: number;
}

/**
 * Interface for Service subdocument
 */
export interface IService {
  _id?: string;
  name: string;
  description?: string;
  healthCheck: IHealthCheck;
  status: NodeStatus;
  lastCheck?: Date;
  lastOnline?: Date;
  responseTime?: number;
  position?: IPosition;
}

/**
 * Interface for Node document
 */
export interface INode extends Document {
  name: string;
  description?: string;
  type: string; // e.g., 'proxmox', 'server', 'vm', 'container'
  parentId?: mongoose.Types.ObjectId;
  healthCheck?: IHealthCheck;
  services: IService[];
  status: NodeStatus;
  lastCheck?: Date;
  lastOnline?: Date;
  responseTime?: number;
  position?: IPosition;
  tags?: string[];
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Service schema for embedded documents
 */
const ServiceSchema = new Schema<IService>({
  name: { type: String, required: true },
  description: { type: String },
  healthCheck: {
    method: { type: String, enum: Object.values(CheckMethod), required: true },
    url: { type: String },
    host: { type: String },
    port: { type: Number },
    timeout: { type: Number, default: 5000 },
    interval: { type: Number, default: 30000 },
    expectedStatus: { type: Number, default: 200 },
    headers: { type: Map, of: String }
  },
  status: { 
    type: String, 
    enum: Object.values(NodeStatus), 
    default: NodeStatus.UNKNOWN 
  },
  lastCheck: { type: Date },
  lastOnline: { type: Date },
  responseTime: { type: Number },
  position: {
    x: { type: Number },
    y: { type: Number }
  }
});

/**
 * Node schema for infrastructure monitoring
 */
const NodeSchema = new Schema<INode>({
  name: { type: String, required: true },
  description: { type: String },
  type: { type: String, required: true, default: 'server' },
  parentId: { type: Schema.Types.ObjectId, ref: 'Node' },
  healthCheck: {
    method: { type: String, enum: Object.values(CheckMethod) },
    url: { type: String },
    host: { type: String },
    port: { type: Number },
    timeout: { type: Number, default: 5000 },
    interval: { type: Number, default: 30000 },
    expectedStatus: { type: Number, default: 200 },
    headers: { type: Map, of: String }
  },
  services: [ServiceSchema],
  status: { 
    type: String, 
    enum: Object.values(NodeStatus), 
    default: NodeStatus.UNKNOWN 
  },
  lastCheck: { type: Date },
  lastOnline: { type: Date },
  responseTime: { type: Number },
  position: {
    x: { type: Number, default: 0 },
    y: { type: Number, default: 0 }
  },
  tags: [{ type: String }],
  metadata: { type: Map, of: Schema.Types.Mixed }
}, {
  timestamps: true
});

// Indexes for better query performance
NodeSchema.index({ parentId: 1 });
NodeSchema.index({ status: 1 });
NodeSchema.index({ type: 1 });

export const Node = mongoose.model<INode>('Node', NodeSchema);
