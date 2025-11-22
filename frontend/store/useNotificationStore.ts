import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface NotificationMedia {
    id: string;
    title: string;
    posterUrl: string;
    releaseDate?: string;
    addedAt: number;
}

interface NotificationState {
    notifications: NotificationMedia[];
    addNotification: (media: NotificationMedia) => void;
    removeNotification: (mediaId: string) => void;
    hasNotification: (mediaId: string) => boolean;
    clearAllNotifications: () => void;
}

export const useNotificationStore = create<NotificationState>()(
    persist(
        (set, get) => ({
            notifications: [],
            
            addNotification: (media) => {
                set((state) => {
                    // Kiểm tra xem đã tồn tại chưa
                    if (state.notifications.some(n => n.id === media.id)) {
                        return state;
                    }
                    return {
                        notifications: [...state.notifications, media]
                    };
                });
            },
            
            removeNotification: (mediaId) => {
                set((state) => ({
                    notifications: state.notifications.filter(n => n.id !== mediaId)
                }));
            },
            
            hasNotification: (mediaId) => {
                return get().notifications.some(n => n.id === mediaId);
            },
            
            clearAllNotifications: () => {
                set({ notifications: [] });
            }
        }),
        {
            name: 'notification-storage',
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);
