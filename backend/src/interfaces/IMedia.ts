import { Document, Types } from 'mongoose';

export interface IMedia extends Document {
    category: string;
    type: 'MOVIE' | 'TV_SERIES';
    title: string;
    description: string;
    releaseYear: number;
    ageRestriction: string;
    genres: string[];
    thumbnail: string;
    trailer: string;

    // for MOVIE
    episode?: Types.ObjectId;

    // for TV_SERIES
    seasons?: Types.ObjectId[];
    reviews?: Types.ObjectId[];
    likes?: Types.ObjectId[];
    saved?: Types.ObjectId[];

    // for UPCOMING
    releaseDate?: string;
    duration?: number;
    nrOfSeasonsPlanned?: number;

    uploadedBy: Types.ObjectId;

    createdAt: Date;
    updatedAt: Date;
}
