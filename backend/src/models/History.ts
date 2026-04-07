import mongoose, { Document, Schema } from 'mongoose';
import { ITask } from './Task';
import { IUser } from './User';

export interface IHistory extends Document {
    taskId: ITask['_id'];
    userId: IUser['_id'];
    actionType: string;
    details: string;
    createdAt: Date;
    updatedAt: Date;
}

const HistorySchema: Schema = new Schema({
    taskId: { type: Schema.Types.ObjectId, ref: 'Task', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    actionType: { type: String, required: true },
    details: { type: String },
}, { timestamps: true });

HistorySchema.index({ taskId: 1 }); // Optimize fetching history logs for a task

export default mongoose.model<IHistory>('History', HistorySchema);
