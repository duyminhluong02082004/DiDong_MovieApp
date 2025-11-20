import express from 'express';
import protectedRoute from '../middlewares/auth.middleware';
import * as mediaLikeController from '../controllers/mediaLike.controller';
import { validate } from '../middlewares/error.middleware';
import { toggleMediaLikeSchema } from '../validations/mediaLike.validation';

const router = express.Router();

// Toggle like on a media (requires auth)
router.post(
    '/:mediaId/toggle',
    protectedRoute,
    validate(toggleMediaLikeSchema),
    mediaLikeController.toggleMediaLike,
);

// Get media like status (requires auth)
router.get(
    '/:mediaId/status',
    protectedRoute,
    validate(toggleMediaLikeSchema),
    mediaLikeController.getMediaLikeStatus,
);

export default router;
