import mongoose, { Document, Schema } from 'mongoose';
import { IUser } from './User';

export interface IBoard extends Document {
    title: string;
    owner: IUser['_id'];
    members: IUser['_id'][];
    createdAt: Date;
    updatedAt: Date;
}

const BoardSchema: Schema = new Schema({
    title: { type: String, required: true },
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    members: [{ type: Schema.Types.ObjectId, ref: 'User' }],
}, { timestamps: true });

export default mongoose.model<IBoard>('Board', BoardSchema);
