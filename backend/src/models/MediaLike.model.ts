import mongoose from 'mongoose';
import { IMediaLike } from '../interfaces/IMediaLike';

const mediaLikeSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        media: { type: String, required: true }, // media ID từ JSON file (media-1, media-2...)
    },
    { timestamps: true },
);

// Index để tìm nhanh và đảm bảo user chỉ like 1 lần
mediaLikeSchema.index({ user: 1, media: 1 }, { unique: true });

const MediaLike = mongoose.model<IMediaLike>('MediaLike', mediaLikeSchema);

export default MediaLike;
