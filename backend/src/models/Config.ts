import mongoose, { Document, Schema } from 'mongoose';

/**
 * Interface for application configuration
 */
export interface IConfig extends Document {
  key: string;
  value: any;
  description?: string;
  updatedAt: Date;
}

/**
 * Schema for storing application configuration
 */
const ConfigSchema = new Schema<IConfig>({
  key: { type: String, required: true, unique: true },
  value: { type: Schema.Types.Mixed, required: true },
  description: { type: String }
}, {
  timestamps: true
});

export const Config = mongoose.model<IConfig>('Config', ConfigSchema);
