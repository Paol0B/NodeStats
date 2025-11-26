import mongoose, { Document } from 'mongoose';
/**
 * Health check method types supported by the system
 */
export declare enum CheckMethod {
    HTTP = "http",
    HTTPS = "https",
    TCP = "tcp",
    ICMP = "icmp"
}
/**
 * Status of a node or service
 */
export declare enum NodeStatus {
    ONLINE = "online",
    OFFLINE = "offline",
    DEGRADED = "degraded",
    UNKNOWN = "unknown"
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
    type: string;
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
export declare const Node: mongoose.Model<INode, {}, {}, {}, mongoose.Document<unknown, {}, INode, {}, {}> & INode & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=Node.d.ts.map