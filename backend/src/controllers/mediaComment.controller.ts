import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import * as mediaCommentService from '../services/mediaComment.service';

export const createComment = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const { mediaId, content } = req.body;
        const comment = await mediaCommentService.createComment(userId, mediaId, content);

        return res.status(201).json({
            message: 'Comment created successfully',
            data: comment,
        });
    } catch (error: any) {
        return next(error);
    }
};

export const getCommentsByMedia = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { mediaId } = req.params;
        const comments = await mediaCommentService.getCommentsByMedia(mediaId);

        return res.status(200).json({
            message: 'Comments retrieved successfully',
            data: comments,
        });
    } catch (error: any) {
        return next(error);
    }
};

export const deleteComment = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const { commentId } = req.params;
        const result = await mediaCommentService.deleteComment(commentId, userId);

        return res.status(200).json(result);
    } catch (error: any) {
        return next(error);
    }
};

export const toggleCommentLike = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const { commentId } = req.params;
        const comment = await mediaCommentService.toggleCommentLike(commentId, userId);

        return res.status(200).json({
            message: 'Comment like toggled successfully',
            data: comment,
        });
    } catch (error: any) {
        return next(error);
    }
};

export const getCommentLikeStatus = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const { commentId } = req.params;
        const status = await mediaCommentService.getCommentLikeStatus(commentId, userId);

        return res.status(200).json({
            message: 'Comment like status retrieved successfully',
            data: status,
        });
    } catch (error: any) {
        return next(error);
    }
};
