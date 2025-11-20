import { Document } from 'mongoose';

export interface IUser extends Document {
    username: string;
    email: string;
    password: string;
    profileImage: string;

    uploadedMedias?: string[];
    likedMedias?: string[];
    savedMedias?: string[];
    watchedMedias?: string[];

    likedEpisodes?: string[];
    savedEpisodes?: string[];
    watchedEpisodes?: string[];
    comments?: string[];

    createdAt: Date;
    updatedAt: Date;

    comparePassword(userPassword: string): Promise<boolean>;
}
