import mongoose from 'mongoose';
import { IGenre } from '../interfaces/IGenre';

const genreSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, unique: true },
    },
    { timestamps: true },
);

const Genre = mongoose.model<IGenre>('Genre', genreSchema);

export default Genre;
