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

        likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
        saved: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
        comments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Comment' }],
    },
    { timestamps: true },
);

const Episode = mongoose.model<IEpisode>('Episode', episodeSchema);

export default Episode;