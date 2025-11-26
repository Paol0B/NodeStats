import mongoose, { Document, Schema } from 'mongoose';

/**
 * Interface for status history entry
 */
export interface IStatusHistoryEntry {
  nodeId: mongoose.Types.ObjectId;
  serviceName?: string;
  status: string;
  responseTime?: number;
  errorMessage?: string;
  timestamp: Date;
}

/**
 * Interface for StatusHistory document
 */
export interface IStatusHistory extends Document {
  nodeId: mongoose.Types.ObjectId;
  serviceName?: string;
  status: string;
  responseTime?: number;
  errorMessage?: string;
  timestamp: Date;
}

/**
 * Schema for storing status history
 * This helps track uptime and performance over time
 */
const StatusHistorySchema = new Schema<IStatusHistory>({
  nodeId: { 
    type: Schema.Types.ObjectId, 
    ref: 'Node', 
    required: true,
    index: true 
  },
  serviceName: { type: String },
  status: { type: String, required: true },
  responseTime: { type: Number },
  errorMessage: { type: String },
  timestamp: { type: Date, default: Date.now, index: true }
});

// TTL index to automatically delete old records after 30 days
StatusHistorySchema.index({ timestamp: 1 }, { expireAfterSeconds: 2592000 });

// Compound index for efficient queries
StatusHistorySchema.index({ nodeId: 1, timestamp: -1 });

export const StatusHistory = mongoose.model<IStatusHistory>('StatusHistory', StatusHistorySchema);
