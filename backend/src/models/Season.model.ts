import mongoose from 'mongoose';
import { ISeason } from '../interfaces/ISeason';

const seasonSchema = new mongoose.Schema(
    {
        seasonName: { type: String, required: true },
        media: { type: mongoose.Schema.Types.ObjectId, ref: 'Media', required: true },
        episodes: {
            type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Episode', default: undefined }],
            default: undefined,
        },
    },
    { timestamps: true },
);

const Season = mongoose.model<ISeason>('Season', seasonSchema);

export default Season;
