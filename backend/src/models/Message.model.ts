import mongoose from 'mongoose';
import { IMessage } from '../interfaces/IMessage';

const messageSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        sender: { type: String, enum: ['user', 'ai'], required: true },
        content: { type: String, required: true },
        recommendedMedia: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Media' }],
    },
    { timestamps: true },
);

const Message = mongoose.model<IMessage>('Message', messageSchema);

export default Message;
