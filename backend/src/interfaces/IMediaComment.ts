import { Document, Types } from 'mongoose';

export interface IMediaComment extends Document {
    user: Types.ObjectId;
    media: string; // media ID từ JSON file (media-1, media-2...)
    content: string;
    likes: Types.ObjectId[];
    createdAt?: Date;
    updatedAt?: Date;
}
