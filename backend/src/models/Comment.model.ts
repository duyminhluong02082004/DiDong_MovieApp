import mongoose from 'mongoose';
import { IComment } from '../interfaces/IComment';

const commentSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        episode: { type: mongoose.Schema.Types.ObjectId, ref: 'Episode', required: true },
        content: { type: String, required: true },
        likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    },
    { timestamps: true },
);

const Comment = mongoose.model<IComment>('Comment', commentSchema);

export default Comment;