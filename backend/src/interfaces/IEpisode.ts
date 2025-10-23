import { Document, Types } from 'mongoose';

export interface IEpisode extends Document {
    title: string;
    description: string;
    number: number;
    duration: string;
    thumbnail?: string;
    videoUrl?: string;
    views: number;
    season: Types.ObjectId;
    likes: Types.ObjectId[];
    saved: Types.ObjectId[];
    comments: Types.ObjectId[];
    createdAt?: Date;
    updatedAt?: Date;
}
