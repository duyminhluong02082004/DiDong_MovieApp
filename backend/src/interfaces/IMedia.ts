import { Document, Types } from 'mongoose';

export interface IMedia extends Document {
    type: string;
    title: string;
    description: string;
    releaseYear: number;
    ageRestriction: string;
    thumbnail?: string;
    trailer?: string;
    genres?: Array<{ name: string }>;
    seasons?: Types.ObjectId[];
    reviews?: Types.ObjectId[];
    uploadedBy: Types.ObjectId;
    likes?: Types.ObjectId[];
    saved?: Types.ObjectId[];
    createdAt: Date;
    updatedAt: Date;
}
