import { Document, Types } from 'mongoose';

export interface ISeason extends Document {
    seasonName: string;
    media: Types.ObjectId;
    episodes?: Types.ObjectId[];

    createdAt: Date;
    updatedAt: Date;
}
