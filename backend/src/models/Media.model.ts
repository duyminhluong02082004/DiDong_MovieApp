import mongoose from 'mongoose';
import Genre from './Genre.model';
import {IMedia} from '../interfaces/IMedia';

const mediaSchema = new mongoose.Schema(
    {
        type: { type: String, enum: ['MOVIE', 'TV_SERIES'], required: true },
        title: { type: String, required: true },
        description: { type: String },
        releaseYear: { type: Number },
        ageRestriction: { type: String },
        thumbnail: { type: String },
        trailer: { type: String },

        genres: [Genre],
        seasons: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Season' }],
        reviews: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Review' }],
        uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
        saved: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    },
    { timestamps: true },
);

const Media = mongoose.model<IMedia>('Media', mediaSchema);

export default Media;
