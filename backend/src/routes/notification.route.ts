import express from 'express';
import {
    getUserNotifications,
    addNotification,
    removeNotification,
    hasNotification,
    clearAllNotifications,
} from '../controllers/notification.controller';
import protectedRoute from '../middlewares/auth.middleware';

const router = express.Router();

// Get all notifications for the current user
router.get('/', protectedRoute, getUserNotifications);

// Add a notification
router.post('/', protectedRoute, addNotification);

// Check if a notification exists
router.get('/check/:mediaId', protectedRoute, hasNotification);

// Clear all notifications (must come before /:mediaId)
router.delete('/all', protectedRoute, clearAllNotifications);

// Remove a notification
router.delete('/:mediaId', protectedRoute, removeNotification);

export default router;
