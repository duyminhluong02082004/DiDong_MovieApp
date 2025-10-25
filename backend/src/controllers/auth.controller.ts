import { NextFunction, Request, Response } from 'express';
import { registerSchema, loginSchema } from '../validations/auth.validation';
import { register as registerUser, login as loginUser } from '../services/auth.service';

const register = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { error } = registerSchema.validate(req.body);
        if (error) throw Object.assign(new Error(error.details[0].message), { statusCode: 400 });

        const { token, user } = await registerUser(req.body);

        res.status(201).json({
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                profileImage: user.profileImage,
            },
        });
    } catch (error) {
        next(error);
    }
};

const login = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { error } = loginSchema.validate(req.body);
        if (error) throw Object.assign(new Error(error.details[0].message), { statusCode: 400 });

        const { token, user } = await loginUser(req.body);

        res.status(200).json({
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                profileImage: user.profileImage,
            },
        });
    } catch (error) {
        next(error);
    }
};

export { register, login };
