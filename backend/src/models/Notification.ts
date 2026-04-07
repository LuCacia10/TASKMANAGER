import mongoose, { Document, Schema } from 'mongoose';
import { IUser } from './User';

export interface INotification extends Document {
    userId: IUser['_id'];
    type: string;
    message: string;
    readStatus: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const NotificationSchema: Schema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, required: true },
    message: { type: String, required: true },
    readStatus: { type: Boolean, default: false },
}, { timestamps: true });

NotificationSchema.index({ userId: 1, readStatus: 1 }); // Optimize fetching unread user notifications

export default mongoose.model<INotification>('Notification', NotificationSchema);
