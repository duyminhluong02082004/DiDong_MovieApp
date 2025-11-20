import mongoose from 'mongoose';
import { IEpisode } from '../interfaces/IEpisode';

const episodeSchema = new mongoose.Schema(
    {
        title: { type: String },
        description: { type: String },
        number: { type: Number },
        duration: { type: Number, required: true },
        thumbnail: { type: String },
        subtitle: { type: String },
        videoUrl: { type: String },

        views: { type: Number, default: 0 },

        // optional reference to Season (for TV series). If absent, episode may be standalone (movie)
        season: { type: mongoose.Schema.Types.ObjectId, ref: 'Season' },

        likes: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], default: undefined },
        saved: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], default: undefined },
        comments: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Comment' }], default: undefined },
    },
    { timestamps: true },
);

const Episode = mongoose.model<IEpisode>('Episode', episodeSchema);

export default Episode;
