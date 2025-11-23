import { create } from 'zustand';
import {
    callGetUserNotifications,
    callAddNotification,
    callRemoveNotification,
    callClearAllNotifications,
    INotification,
} from '../api/notification.api';

export interface NotificationMedia {
    id: string;
    title: string;
    posterUrl: string;
    releaseDate?: string;
    addedAt: number;
}

interface NotificationState {
    notifications: NotificationMedia[];
    isLoading: boolean;
    fetchNotifications: () => Promise<void>;
    addNotification: (mediaId: string, media: NotificationMedia) => Promise<void>;
    removeNotification: (mediaId: string) => Promise<void>;
    hasNotification: (mediaId: string) => boolean;
    clearAllNotifications: () => Promise<void>;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
    notifications: [],
    isLoading: false,

    fetchNotifications: async () => {
        try {
            set({ isLoading: true });
            const response = await callGetUserNotifications();
            if (response.data.data) {
                const notifications = response.data.data.notifications.map((n: INotification) => ({
                    id: n.media,
                    title: n.title,
                    posterUrl: n.posterUrl,
                    releaseDate: n.releaseDate,
                    addedAt: new Date(n.addedAt).getTime(),
                }));
                set({ notifications, isLoading: false });
            } else {
                set({ notifications: [], isLoading: false });
            }
        } catch (error: any) {
            console.error('Error fetching notifications:', error?.response?.data || error?.message || error);
            // Don't throw error, just set empty array for first time users
            set({ notifications: [], isLoading: false });
        }
    },

    addNotification: async (mediaId: string, media: NotificationMedia) => {
        try {
            await callAddNotification(mediaId);
            set((state) => ({
                notifications: [...state.notifications, media],
            }));
        } catch (error: any) {
            console.error('Error adding notification:', error);
            if (error.response?.data?.message === 'Notification already exists') {
                // Already exists, just update local state
                set((state) => {
                    if (!state.notifications.some((n) => n.id === mediaId)) {
                        return {
                            notifications: [...state.notifications, media],
                        };
                    }
                    return state;
                });
            }
            throw error;
        }
    },

    removeNotification: async (mediaId: string) => {
        try {
            await callRemoveNotification(mediaId);
            set((state) => ({
                notifications: state.notifications.filter((n) => n.id !== mediaId),
            }));
        } catch (error) {
            console.error('Error removing notification:', error);
            throw error;
        }
    },

    hasNotification: (mediaId: string) => {
        return get().notifications.some((n) => n.id === mediaId);
    },

    clearAllNotifications: async () => {
        try {
            await callClearAllNotifications();
            set({ notifications: [] });
        } catch (error) {
            console.error('Error clearing notifications:', error);
            throw error;
        }
    },
}));
