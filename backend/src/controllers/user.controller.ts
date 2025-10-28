import { NextFunction, Request, Response } from "express";
import { userSchema } from "../validations/user.validation";
import { update } from "../services/user.service";

const updateUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { error } = userSchema.validate(req.body, { allowUnknown: true });
        if (error) throw Object.assign(new Error(error.details[0].message), { statusCode: 400 });

        const { updatedUser } = await update(req);
        res.status(200).json({ user: updatedUser });
    } catch (error) {
        next(error);
    }
};

export { updateUser };
