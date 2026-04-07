import mongoose, { Document, Schema } from 'mongoose';
import { IList } from './List';
import { IUser } from './User';

export interface ITask extends Document {
    title: string;
    description?: string;
    listId: IList['_id'];
    assignees: IUser['_id'][];
    dueDate?: Date;
    status: string;
    orderIndex: number;
    createdAt: Date;
    updatedAt: Date;
}

const TaskSchema: Schema = new Schema({
    title: { type: String, required: true },
    description: { type: String },
    listId: { type: Schema.Types.ObjectId, ref: 'List', required: true },
    assignees: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    dueDate: { type: Date },
    status: { type: String, default: 'Todo' },
    orderIndex: { type: Number, required: true, default: 0 },
}, { timestamps: true });

TaskSchema.index({ listId: 1 }); // Optimize fetching tasks by list
TaskSchema.index({ assignees: 1 }); // Optimize finding tasks for a user

export default mongoose.model<ITask>('Task', TaskSchema);
