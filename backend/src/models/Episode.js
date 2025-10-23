import mongoose from 'mongoose';

const episodeSchema = new mongoose.Schema(
    {
        episodeTitle: { type: String, required: true },
        episodeDescription: { type: String },
        episodeNumber: { type: Number, required: true },
        duration: { type: String, required: true },
        episodeThumbnail: { type: String },
        videoUrl: { type: String },
        views: { type: Number, default: 0 },

        season: { type: mongoose.Schema.Types.ObjectId, ref: 'Season', required: true },

        likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
        saved: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
        comments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Comment' }],
    },
    { timestamps: true },
);

const Episode = mongoose.model('Episode', episodeSchema);

export default Episode;
