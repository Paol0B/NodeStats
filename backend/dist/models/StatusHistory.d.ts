import mongoose, { Document } from 'mongoose';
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
export declare const StatusHistory: mongoose.Model<IStatusHistory, {}, {}, {}, mongoose.Document<unknown, {}, IStatusHistory, {}, {}> & IStatusHistory & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=StatusHistory.d.ts.map