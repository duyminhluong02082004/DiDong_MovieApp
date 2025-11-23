import { callCheckAuth, callLogin, callRegister } from '@/api/auth.api';
import { callUpdateUser } from '@/api/user.api';
import { IUser } from '@/types/backend';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { useNotificationStore } from './useNotificationStore';
import { usePlaybackStore } from './usePlaybackStore';

interface AuthState {
    user: IUser | null;
    token: string | null;
    isLoading: boolean;
    isEdit: boolean;

    register: (username: string, email: string, password: string) => Promise<{ success: boolean; message: string }>;
    login: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
    logout: () => Promise<void>;
    checkAuth: () => Promise<void>;
    updateUser: (
        id: string,
        username: string,
        email: string,
        profileImage: string,
    ) => Promise<{ success: boolean; message: string }>;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    token: null,
    isLoading: false,
    isEdit: false,

    register: async (username: string, email: string, password: string) => {
        set({ isLoading: true });

        try {
            const response = await callRegister(username, email, password);
            const data = response.data;

            // ✅ Set current user - sẽ tự động clear progress nếu khác user cũ
            usePlaybackStore.getState().setCurrentUser(data.data?.user?.id || null);

            await AsyncStorage.setItem('user', JSON.stringify(data.data?.user));
            await AsyncStorage.setItem('token', data.data?.token || '');

            set({ user: data.data?.user, token: data.data?.token, isLoading: false });

            return { success: true, message: data.message };
        } catch (error: any) {
            set({ isLoading: false });

            const message = error.response?.data?.message || error.message || 'Registration failed';
            return { success: false, message: message || 'Registration failed' };
        }
    },

    login: async (email: string, password: string) => {
        set({ isLoading: true });

        try {
            const response = await callLogin(email, password);
            const data = response.data;

            // ✅ Set current user - sẽ tự động clear progress nếu khác user cũ
            usePlaybackStore.getState().setCurrentUser(data.data?.user?.id || null);

            await AsyncStorage.setItem('user', JSON.stringify(data.data?.user));
            await AsyncStorage.setItem('token', data.data?.token || '');

            set({ user: data.data?.user, token: data.data?.token, isLoading: false });

            // ✅ Fetch notifications after login
            await useNotificationStore.getState().fetchNotifications();

            return { success: true, message: data.message };
        } catch (error: any) {
            set({ isLoading: false });

            const message = error.response?.data?.message || error.message || 'Login failed';
            return { success: false, message: message || 'Login failed' };
        }
    },

    logout: async () => {
        // ✅ Set user null - sẽ tự động clear progress
        usePlaybackStore.getState().setCurrentUser(null);

        // ✅ Clear notifications when logout
        useNotificationStore.setState({ notifications: [] });

        await AsyncStorage.removeItem('user');
        await AsyncStorage.removeItem('token');
        set({ user: null, token: null });
    },

    checkAuth: async () => {
        try {
            const response = await callCheckAuth();
            const data = response.data;

            if (data) {
                // ✅ Set current user khi check auth thành công
                usePlaybackStore.getState().setCurrentUser(data.data?.user?.id || null);
                set({ user: data.data?.user, token: data.data?.token, isLoading: false });

                // ✅ Fetch notifications after successful auth check
                await useNotificationStore.getState().fetchNotifications();
            } else {
                usePlaybackStore.getState().setCurrentUser(null);
                useNotificationStore.setState({ notifications: [] });
                set({ user: null, token: null, isLoading: false });
            }
        } catch (error: any) {
            usePlaybackStore.getState().setCurrentUser(null);
            useNotificationStore.setState({ notifications: [] });
            set({ user: null, token: null, isLoading: false });
        }
    },

    updateUser: async (id: string, username: string, email: string, profileImage: string) => {
        set({ isLoading: true, isEdit: false });
        try {
            const response = await callUpdateUser(id, username, email, profileImage);
            const data = response.data;

            if (!data?.data) {
                throw new Error('Failed to update user. Data is missing.');
            }

            // Lấy user data từ backend response (đã có ảnh Cloudinary nếu upload)
            const updatedUser = {
                ...data.data,
                id: data.data.id || id,
            };

            // Update AsyncStorage và state
            await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
            set({ user: updatedUser, isLoading: false, isEdit: true });

            return { success: true, message: data.message || 'Profile updated successfully' };
        } catch (error: any) {
            set({ isLoading: false, isEdit: false });
            const message = error.response?.data?.message || error.message || 'Profile update failed';
            return { success: false, message: message };
        }
    },
}));
