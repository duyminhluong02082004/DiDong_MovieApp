import { NextFunction, Request, Response } from 'express';
import { episodeSchema } from '../validations/episode.validation';
import { add, getAll, getById, update, remove } from '../services/episode.service';

const addEpisode = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { error } = episodeSchema.validate(req.body);
        if (error) throw Object.assign(new Error(error.details[0].message), { statusCode: 400 });

        const { newEpisode } = await add(req);
        res.status(201).json({ episode: newEpisode });
    } catch (error) {
        next(error);
    }
};

const getAllEpisodes = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await getAll(req.query);
        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
};

const getEpisodeById = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await getById(req.params['id']);
        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
};

const updateEpisode = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { updatedEpisode } = await update(req);
        res.status(200).json({ episode: updatedEpisode });
    } catch (error) {
        next(error);
    }
};

const deleteEpisode = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await remove(req.params['id']);
        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
};

export { addEpisode, getAllEpisodes, getEpisodeById, updateEpisode, deleteEpisode };
