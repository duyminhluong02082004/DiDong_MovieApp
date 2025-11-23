import { NextFunction, Request, Response } from 'express';
import { userSchema } from '../validations/user.validation';
import { update, getWatchHistory, addToWatchHistory } from '../services/user.service';

const updateUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { error } = userSchema.validate(req.body, { allowUnknown: true });
        if (error) throw Object.assign(new Error(error.details[0].message), { statusCode: 400 });

        const { updatedUser } = await update(req);
        res.status(200).json({
            data: {...updatedUser, id: updatedUser._id.toString() },
            message: 'Profile updated successfully',
        });
    } catch (error) {
        next(error);
    }
};

const getWatchHistoryController = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { watchedMedias } = await getWatchHistory(req);
        res.status(200).json({ watchedMedias });
    } catch (error) {
        next(error);
    }
};

const addToWatchHistoryController = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await addToWatchHistory(req);
        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
};

export { updateUser, getWatchHistoryController, addToWatchHistoryController };
