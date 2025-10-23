import mongoose from 'mongoose';

const seasonSchema = new mongoose.Schema(
    {
        seasonName: { type: String, required: true },
        media: { type: mongoose.Schema.Types.ObjectId, ref: 'Media', required: true },
        episodes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Episode' }],
    },
    { timestamps: true },
);

const Season = mongoose.model('Season', seasonSchema);

export default Season;
