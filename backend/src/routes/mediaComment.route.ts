import express from 'express';
import protectedRoute from '../middlewares/auth.middleware';
import * as mediaCommentController from '../controllers/mediaComment.controller';
import { validate } from '../middlewares/error.middleware';
import {
    createCommentSchema,
    deleteCommentSchema,
    getCommentsSchema,
    toggleCommentLikeSchema,
} from '../validations/mediaComment.validation';

const router = express.Router();

// Get all comments for a media
router.get('/:mediaId', validate(getCommentsSchema), mediaCommentController.getCommentsByMedia);

// Create a new comment (requires auth)
router.post('/', protectedRoute, validate(createCommentSchema), mediaCommentController.createComment);

// Delete a comment (requires auth)
router.delete(
    '/:commentId',
    protectedRoute,
    validate(deleteCommentSchema),
    mediaCommentController.deleteComment,
);

// Toggle like on a comment (requires auth)
router.post(
    '/:commentId/like',
    protectedRoute,
    validate(toggleCommentLikeSchema),
    mediaCommentController.toggleCommentLike,
);

// Get comment like status (requires auth)
router.get(
    '/:commentId/like-status',
    protectedRoute,
    validate(toggleCommentLikeSchema),
    mediaCommentController.getCommentLikeStatus,
);

export default router;
