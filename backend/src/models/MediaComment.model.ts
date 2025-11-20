import mongoose from 'mongoose';
import { IMediaComment } from '../interfaces/IMediaComment';

const mediaCommentSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        media: { type: String, required: true }, // media ID từ JSON file (media-1, media-2...)
        content: { type: String, required: true, trim: true },
        likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    },
    { timestamps: true },
);

const MediaComment = mongoose.model<IMediaComment>('MediaComment', mediaCommentSchema);

export default MediaComment;
