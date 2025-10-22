import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        episode: { type: mongoose.Schema.Types.ObjectId, ref: 'Episode', required: true },
        content: { type: String, required: true },
        likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    },
    { timestamps: true },
);

const Comment = mongoose.model('Comment', commentSchema);

export default Comment;
