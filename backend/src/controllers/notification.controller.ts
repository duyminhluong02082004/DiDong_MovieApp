import { NextFunction, Response } from 'express';
import notificationService from '../services/notification.service';

const getUserNotifications = async (req: any, res: Response, next: NextFunction) => {
    try {
        const userId = req.user._id;
        const notifications = await notificationService.getUserNotifications(userId);
        res.status(200).json({ notifications });
    } catch (error) {
        next(error);
    }
};

const addNotification = async (req: any, res: Response, next: NextFunction) => {
    try {
        const userId = req.user._id;
        const { mediaId } = req.body;
        
        if (!mediaId) {
            throw Object.assign(new Error('Media ID is required'), { statusCode: 400 });
        }

        const notification = await notificationService.addNotification(userId, mediaId);
        res.status(201).json({ notification });
    } catch (error) {
        next(error);
    }
};

const removeNotification = async (req: any, res: Response, next: NextFunction) => {
    try {
        const userId = req.user._id;
        const { mediaId } = req.params;
        
        const notification = await notificationService.removeNotification(userId, mediaId);
        res.status(200).json({ notification });
    } catch (error) {
        next(error);
    }
};

const hasNotification = async (req: any, res: Response, next: NextFunction) => {
    try {
        const userId = req.user._id;
        const { mediaId } = req.params;
        
        const exists = await notificationService.hasNotification(userId, mediaId);
        res.status(200).json({ exists });
    } catch (error) {
        next(error);
    }
};

const clearAllNotifications = async (req: any, res: Response, next: NextFunction) => {
    try {
        const userId = req.user._id;
        const result = await notificationService.clearAllNotifications(userId);
        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
};

export { getUserNotifications, addNotification, removeNotification, hasNotification, clearAllNotifications };
