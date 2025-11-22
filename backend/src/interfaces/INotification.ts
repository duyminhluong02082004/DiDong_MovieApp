import { Document } from 'mongoose';

export interface INotification extends Document {
    user: string; // User ID
    media: string; // Media ID
    title: string;
    posterUrl: string;
    releaseDate: string;
    addedAt: Date;
    createdAt: Date;
    updatedAt: Date;
}
