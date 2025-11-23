import { NextFunction, Request, Response } from 'express';
import { registerSchema, loginSchema } from '../validations/auth.validation';
import { register as registerUser, login as loginUser, resetPassword as resetUserPassword } from '../services/auth.service';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';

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

const checkAuth = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
        if (!req.user) {
            throw Object.assign(new Error('User not authenticated'), { statusCode: 400 });
        }

        res.status(200).json({
            token: req.token,
            user: {
                id: req.user._id,
                username: req.user.username,
                email: req.user.email,
                profileImage: req.user.profileImage,
            },
        });
    } catch (error) {
        next(error);
    }
};

const resetPassword = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { email, newPassword, confirmPassword } = req.body;
        
        if (!email || !newPassword || !confirmPassword) {
            throw Object.assign(new Error('All fields are required'), { statusCode: 400 });
        }

        if (newPassword !== confirmPassword) {
            throw Object.assign(new Error('Passwords do not match'), { statusCode: 400 });
        }

        if (newPassword.length < 6) {
            throw Object.assign(new Error('Password must be at least 6 characters'), { statusCode: 400 });
        }

        const { message } = await resetUserPassword({ email, newPassword });
        res.status(200).json({ message });
    } catch (error) {
        next(error);
    }
};

export { register, login, checkAuth, resetPassword };
