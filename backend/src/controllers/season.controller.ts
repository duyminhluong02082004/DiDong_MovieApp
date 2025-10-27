import { seasonSchema } from "../validations/season.validation";
import { NextFunction, Request, Response } from "express";
import { add } from "../services/season.service";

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

export { addSeason };
