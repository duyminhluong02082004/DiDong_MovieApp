import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import * as mediaLikeService from '../services/mediaLike.service';

export const toggleMediaLike = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const { mediaId } = req.params;
        const result = await mediaLikeService.toggleMediaLike(mediaId, userId);

        return res.status(200).json({
            message: 'Media like toggled successfully',
            data: result,
        });
    } catch (error: any) {
        return next(error);
    }
};

export const getMediaLikeStatus = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const { mediaId } = req.params;
        const status = await mediaLikeService.getMediaLikeStatus(mediaId, userId);

        return res.status(200).json({
            message: 'Media like status retrieved successfully',
            data: status,
        });
    } catch (error: any) {
        return next(error);
    }
};
