import { Document, Types } from 'mongoose';

export interface IMediaLike extends Document {
    user: Types.ObjectId;
    media: string; // media ID từ JSON file (media-1, media-2...)
    createdAt?: Date;
    updatedAt?: Date;
}
