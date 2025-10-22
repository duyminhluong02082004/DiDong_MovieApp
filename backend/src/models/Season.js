import mongoose from 'mongoose';
import Episode from './Episode.js';

const seasonSchema = new mongoose.Schema(
    {
        seasonName: { type: String, required: true },
        episodes: [Episode],
    },
    { timestamps: true },
);

const Season = mongoose.model('Season', seasonSchema);

export default Season;
