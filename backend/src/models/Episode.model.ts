import mongoose from 'mongoose';
import { IEpisode } from '../interfaces/IEpisode.js';

const episodeSchema = new mongoose.Schema(
    {
        title: { type: String, required: true },
        description: { type: String },
        number: { type: Number, required: true },
        duration: { type: String, required: true },
        thumbnail: { type: String },
        videoUrl: { type: String },
        views: { type: Number, default: 0 },

        season: { type: mongoose.Schema.Types.ObjectId, ref: 'Season', required: true },

        likes: {type:[{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], default: undefined},
        saved: {type:[{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], default: undefined},
        comments: {type:[{ type: mongoose.Schema.Types.ObjectId, ref: 'Comment' }], default: undefined},
    },
    { timestamps: true },
);

const Episode = mongoose.model<IEpisode>('Episode', episodeSchema);

export default Episode;