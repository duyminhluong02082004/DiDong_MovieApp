import { Document, Types } from 'mongoose';

export interface IReview extends Document {
    user: Types.ObjectId;
    rating: number;
    comment: string;

    createdAt: Date;
    updatedAt: Date;
}
