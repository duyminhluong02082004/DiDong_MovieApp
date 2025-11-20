import jwt from 'jsonwebtoken';
import User from '../models/User.model';
import { Request, NextFunction, Response } from 'express';

export interface AuthenticatedRequest extends Request {
    token?: string;
    user?: any;
}

const protectedRoute = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
        const token = req.get('Authorization')?.split(' ')[1];
        if (!token) {
            return res.status(401).json({ error: 'No authentication token' });
        }

        const decoded: any = jwt.verify(token, process.env['JWT_SECRET']);

        const user = await User.findById(decoded.userId).select('-password');
        if (!user) {
            return res.status(401).json({ error: 'User does not exist' });
        }

        req.token = token;
        req.user = user;
        return next();
    } catch (error) {
        return res.status(401).json({ error: 'Token is invalid' });
    }
};

export default protectedRoute;
