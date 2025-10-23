import { NextFunction, Request, Response } from 'express';
import { episodeSchema } from '../validations/episode.validation';
import ApiError from '../utils/apiError';
import { add } from '../services/episode.service';

const addEpisode = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { error } = episodeSchema.validate(req.body);
        if (error) throw new ApiError(400, error.details[0].message);

        const { newEpisode } = await add(req);
        res.status(201).json({ episode: newEpisode });
    } catch (error) {
        next(error);
    }
};

export { addEpisode };
