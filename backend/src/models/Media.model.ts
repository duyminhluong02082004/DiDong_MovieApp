import mongoose from 'mongoose';
import { IMedia } from '../interfaces/IMedia';

const mediaSchema = new mongoose.Schema(
    {
        category: { type: String, default: undefined },
        type: { type: String, enum: ['MOVIE', 'TV_SERIES'], required: true },
        title: { type: String, required: true },
        description: { type: String, required: true },
        releaseYear: { type: Number, required: true },
        ageRestriction: { type: String, required: true },
        genres: { type: [{ type: String }], default: undefined },
        thumbnail: { type: String },
        trailer: { type: String },

        // For MOVIE
        episode: { type: mongoose.Schema.Types.ObjectId, ref: 'Episode' },

        // For TV_SERIES
        seasons: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Season' }], default: undefined },
        reviews: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Review' }], default: undefined },
        likes: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], default: undefined },
        saved: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], default: undefined },

        // For UPCOMING
        releaseDate: { type: String, default: undefined },
        duration: { type: Number, default: undefined },
        nrOfSeasonsPlanned: { type: Number, default: undefined },

        uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    },
    { timestamps: true },
);

// Enforce structure: MOVIE must have `episode`; TV_SERIES must have `seasons`
mediaSchema.pre('validate', function (next) {
    // @ts-ignore
    const t = this.type;

    if (t === 'MOVIE') {
        if (this.releaseDate) {
            next();
        }
        // @ts-ignore
        if (!this.episode) {
            return next(new Error('MOVIE media must have a single `episode` reference'));
        }
        // @ts-ignore
        this.seasons = undefined;
    } else if (t === 'TV_SERIES') {
        // @ts-ignore
        if (!this.seasons || this.seasons.length === 0) {
            return next(new Error('TV_SERIES media must have at least one season'));
        }
        // @ts-ignore
        this.episode = undefined;
    }

    next();
});

const Media = mongoose.model<IMedia>('Media', mediaSchema);

export default Media;
