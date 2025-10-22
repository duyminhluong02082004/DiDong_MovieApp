import mongoose from 'mongoose';
import Genre from './Genre.js';
import Season from './Season.js';
import Review from './Review.js';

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
        seasons: [Season],
        reviews: [Review],
        uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
        saved: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    },
    { timestamps: true },
);

const Media = mongoose.model('Media', mediaSchema);

export default Media;
