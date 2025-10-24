import mongoose from 'mongoose';
import { IMedia } from '../interfaces/IMedia';

const mediaSchema = new mongoose.Schema(
    {
        type: { type: String, enum: ['MOVIE', 'TV_SERIES'], required: true },
        title: { type: String, required: true },
        description: { type: String, required: true },
        releaseYear: { type: Number, required: true },
        ageRestriction: { type: String, required: true },
        thumbnail: { type: String },
        trailer: { type: String },

        genres: {
            type: [
                {
                    name: { type: String },
                },
            ],
            default: undefined,
        },
        seasons: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Season' }], default: undefined },
        reviews: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Review' }], default: undefined },
        uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        likes: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], default: undefined },
        saved: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], default: undefined },
    },
    { timestamps: true },
);

const Media = mongoose.model<IMedia>('Media', mediaSchema);

export default Media;
