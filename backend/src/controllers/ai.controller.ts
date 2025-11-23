import { NextFunction, Response } from 'express';
import { sendMessage, getMessageHistory, clearMessageHistory } from '../services/ai.service';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';

const sendAIMessage = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const userId = req.user._id;
        const { content } = req.body;

        if (!content) {
            return res.status(400).json({ error: 'Message content is required' });
        }

        const result = await sendMessage(userId, content);
        return res.status(200).json(result);
    } catch (error) {
        return next(error);
    }
};

const getMessages = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const userId = req.user._id;
        const page = parseInt(req.query['page'] as string) || 1;
        const limit = parseInt(req.query['limit'] as string) || 20;

        const result = await getMessageHistory(userId, page, limit);
        return res.status(200).json(result);
    } catch (error) {
        return next(error);
    }
};

const clearMessages = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const userId = req.user._id;
        const result = await clearMessageHistory(userId);
        return res.status(200).json(result);
    } catch (error) {
        return next(error);
    }
};

export { sendAIMessage, getMessages, clearMessages };
