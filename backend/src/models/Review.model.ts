import mongoose from 'mongoose';
import { IReview } from '../interfaces/IReview';

const reviewSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        rating: { type: Number, required: true, min: 1, max: 5 },
        comment: { type: String, default: '' },
    },
    { timestamps: true },
);

const Review = mongoose.model<IReview>('Review', reviewSchema);

export default Review;
