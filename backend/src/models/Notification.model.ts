import mongoose from 'mongoose';
import { INotification } from '../interfaces/INotification';

const notificationSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        media: { type: mongoose.Schema.Types.ObjectId, ref: 'Media', required: true },
        title: { type: String, required: true },
        posterUrl: { type: String, required: true },
        releaseDate: { type: String, required: true },
        addedAt: { type: Date, default: Date.now },
    },
    { timestamps: true },
);

// Create compound index to prevent duplicate notifications for same user-media combination
notificationSchema.index({ user: 1, media: 1 }, { unique: true });

const Notification = mongoose.model<INotification>('Notification', notificationSchema);

export default Notification;
