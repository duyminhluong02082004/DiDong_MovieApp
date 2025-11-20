import { seasonSchema } from "../validations/season.validation";
import { NextFunction, Request, Response } from "express";
import { add, getAll, getById, update, remove } from "../services/season.service";

const addSeason = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { error } = seasonSchema.validate(req.body, { allowUnknown: true });
        if (error) throw Object.assign(new Error(error.details[0].message), { statusCode: 400 });

        const { newSeason } = await add(req);
        res.status(201).json({ season: newSeason });
    } catch (error) {
        next(error);
    }
};

const getSeasons = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await getAll(req.query);
        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
};

const getSeasonById = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await getById(req.params['id']);
        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
};

const updateSeason = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { updatedSeason } = await update(req);
        res.status(200).json({ season: updatedSeason });
    } catch (error) {
        next(error);
    }
};

const deleteSeason = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await remove(req.params['id']);
        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
};

export { addSeason, getSeasons, getSeasonById, updateSeason, deleteSeason };
