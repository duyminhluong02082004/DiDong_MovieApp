import { Document, Types } from 'mongoose';

export interface IComment extends Document {
    user: Types.ObjectId;
    episode: Types.ObjectId;
    content: string;
    likes: Types.ObjectId[];
    createdAt?: Date;
    updatedAt?: Date;
}
