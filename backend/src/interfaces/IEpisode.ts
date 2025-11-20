import { Document, Types } from 'mongoose';

export interface IEpisode extends Document {
    // for TV_SERIES
    title?: string;
    description?: string;
    number?: number;
    thumbnail?: string;

    duration: number;
    videoUrl: string;
    subtitle?: string;

    views: number;
    likes?: Types.ObjectId[];
    saved?: Types.ObjectId[];
    comments?: Types.ObjectId[];

    createdAt?: Date;
    updatedAt?: Date;
}
