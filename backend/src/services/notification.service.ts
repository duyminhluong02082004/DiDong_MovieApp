import Notification from '../models/Notification.model';
import Media from '../models/Media.model';

// Get all notifications for a user
const getUserNotifications = async (userId: string) => {
    try {
        const notifications = await Notification.find({ user: userId })
            .sort({ addedAt: -1 })
            .lean();
        return notifications;
    } catch (error) {
        throw error;
    }
};

// Add a notification
const addNotification = async (userId: string, mediaId: string) => {
    try {
        // Check if media exists
        const media = await Media.findById(mediaId);
        if (!media) {
            throw Object.assign(new Error('Media not found'), { statusCode: 404 });
        }

        // Check if notification already exists
        const existingNotification = await Notification.findOne({ user: userId, media: mediaId });
        if (existingNotification) {
            throw Object.assign(new Error('Notification already exists'), { statusCode: 400 });
        }

        // Create new notification
        const notification = new Notification({
            user: userId,
            media: mediaId,
            title: media.title,
            posterUrl: media.thumbnail,
            releaseDate: media.releaseDate || '',
        });

        await notification.save();
        return notification;
    } catch (error) {
        throw error;
    }
};

// Remove a notification
const removeNotification = async (userId: string, mediaId: string) => {
    try {
        const notification = await Notification.findOneAndDelete({ user: userId, media: mediaId });
        if (!notification) {
            throw Object.assign(new Error('Notification not found'), { statusCode: 404 });
        }
        return notification;
    } catch (error) {
        throw error;
    }
};

// Check if notification exists
const hasNotification = async (userId: string, mediaId: string) => {
    try {
        const notification = await Notification.findOne({ user: userId, media: mediaId });
        return !!notification;
    } catch (error) {
        throw error;
    }
};

// Clear all notifications for a user
const clearAllNotifications = async (userId: string) => {
    try {
        await Notification.deleteMany({ user: userId });
        return { message: 'All notifications cleared' };
    } catch (error) {
        throw error;
    }
};

export default {
    getUserNotifications,
    addNotification,
    removeNotification,
    hasNotification,
    clearAllNotifications,
};
