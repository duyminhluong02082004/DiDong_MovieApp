import { Document, Types } from 'mongoose';

export interface IMessage extends Document {
    user: Types.ObjectId;
    sender: 'user' | 'ai';
    content: string;
    recommendedMedia?: Types.ObjectId[];

    createdAt?: Date;
    updatedAt?: Date;
}
