import { NextFunction, Request, Response } from 'express';
import { mediaSchema } from '../validations/media.validation';
import {
    add,
    update,
    remove,
    getAll,
    getById,
    getAllReviewsByMediaId,
    getUpcomingMedia,
} from '../services/media.service';

const addMedia = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { error } = mediaSchema.validate(req.body, { allowUnknown: true });
        if (error) throw Object.assign(new Error(error.details[0].message), { statusCode: 400 });

        const { newMedia } = await add(req);
        res.status(201).json({ media: newMedia });
    } catch (error) {
        next(error);
    }
};

const updateMedia = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { error } = mediaSchema.validate(req.body, { allowUnknown: true });
        if (error) throw Object.assign(new Error(error.details[0].message), { statusCode: 400 });

        const { updatedMedia } = await update(req);
        res.status(200).json({ media: updatedMedia });
    } catch (error) {
        next(error);
    }
};

const deleteMedia = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await remove(req.params['id']);
        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
};

const getAllMedia = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await getAll(req.query);
        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
};

const getMediaById = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await getById(req.params['id']);
        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
};

const getMediaReviews = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await getAllReviewsByMediaId(req.params['id']);
        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
};

const getUpcoming = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await getUpcomingMedia(req.query);
        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
};

export { addMedia, updateMedia, deleteMedia, getAllMedia, getMediaById, getMediaReviews, getUpcoming };
