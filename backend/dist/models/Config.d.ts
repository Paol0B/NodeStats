import mongoose, { Document } from 'mongoose';
/**
 * Interface for application configuration
 */
export interface IConfig extends Document {
    key: string;
    value: any;
    description?: string;
    updatedAt: Date;
}
export declare const Config: mongoose.Model<IConfig, {}, {}, {}, mongoose.Document<unknown, {}, IConfig, {}, {}> & IConfig & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=Config.d.ts.map