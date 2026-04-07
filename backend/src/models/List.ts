import mongoose, { Document, Schema } from 'mongoose';
import { IBoard } from './Board';

export interface IList extends Document {
    title: string;
    boardId: IBoard['_id'];
    orderIndex: number;
    createdAt: Date;
    updatedAt: Date;
}

const ListSchema: Schema = new Schema({
    title: { type: String, required: true },
    boardId: { type: Schema.Types.ObjectId, ref: 'Board', required: true },
    orderIndex: { type: Number, required: true, default: 0 },
}, { timestamps: true });

ListSchema.index({ boardId: 1 }); // Optimize fetching lists for a board

export default mongoose.model<IList>('List', ListSchema);
