import { NextFunction, Request, Response } from 'express';
import { mediaSchema } from '../validations/media.validation';
import ApiError from '../utils/apiError';
import { add, update, remove, getAll, getById } from '../services/media.service';

const addMedia = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { error } = mediaSchema.validate(req.body, { allowUnknown: true });
        if (error) throw new ApiError(400, error.details[0].message);

        const { newMedia } = await add(req);
        res.status(201).json({ media: newMedia });
    } catch (error) {
        next(error);
    }
};

const updateMedia = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { error } = mediaSchema.validate(req.body, { allowUnknown: true });
        if (error) throw new ApiError(400, error.details[0].message);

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

export { addMedia, updateMedia, deleteMedia, getAllMedia, getMediaById };
