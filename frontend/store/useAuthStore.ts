import { callLogin, callRegister } from '@/api/auth.api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { IUser } from '@/types/backend';

interface AuthState {
    user: IUser | null;
    token: string | null;
    isLoading: boolean;
    register: (username: string, email: string, password: string) => Promise<{ success: boolean; message: string }>;
    login: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    token: null,
    isLoading: false,

    register: async (username: string, email: string, password: string) => {
        set({ isLoading: true });

        try {
            const response = await callRegister(username, email, password);
            const data = response.data;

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

            await AsyncStorage.setItem('user', JSON.stringify(data.data?.user));
            await AsyncStorage.setItem('token', data.data?.token || '');

            set({ user: data.data?.user, token: data.data?.token, isLoading: false });
            return { success: true, message: data.message };
        } catch (error: any) {
            set({ isLoading: false });

            const message = error.response?.data?.message || error.message || 'Login failed';

            return { success: false, message: message || 'Login failed' };
        }
    },
}));
