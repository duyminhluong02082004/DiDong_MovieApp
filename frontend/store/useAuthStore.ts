import { callLogin, callRegister } from '@/api/auth.api';
import { callUpdateUser } from '@/api/user.api';
import { IUser } from '@/types/backend';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

interface AuthState {
    user: IUser | null;
    token: string | null;
    isLoading: boolean;

    register: (username: string, email: string, password: string) => Promise<{ success: boolean; message: string }>;
    login: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
    logout: () => Promise<void>;
    checkAuth: () => Promise<void>;
    updateUser: (
        id: string,
        username: string,
        email: string,
        profileImage: string
    ) => Promise<{ success: boolean; message: string }>;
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

    logout: async () => {
        await AsyncStorage.removeItem('user');
        await AsyncStorage.removeItem('token');
        set({ user: null, token: null });
    },

    checkAuth: async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        const userToken = await AsyncStorage.getItem('user');
        const user = userToken ? JSON.parse(userToken) : null;

        // Nếu có thông tin người dùng trong AsyncStorage, thì sử dụng thông tin đó
        if (user) {
            set({ user, token, isLoading: false });
        } else {
            set({ user: null, token: null, isLoading: false });
        }
    } catch (error: any) {
        set({ user: null, token: null, isLoading: false });
        console.error('Error fetching user from AsyncStorage:', error);
    }

    },
updateUser: async (id: string, username: string, email: string, profileImage: string) => {
    set({ isLoading: true });
    try {
        const response = await callUpdateUser(id, username, email, profileImage);
        const data = response.data;

        // Kiểm tra nếu dữ liệu trả về đúng
        if (!data?.data) {
            throw new Error('Failed to update user. Data is missing.');
        }

        const updatedUser = {
            ...data.data, 
            username,  // Cập nhật tên mới
            email: email,
            profileImage: profileImage,
            id: data.data.id || id, // Đảm bảo id đúng
        };

        // Lưu thông tin người dùng đã cập nhật vào AsyncStorage
        await AsyncStorage.setItem('user', JSON.stringify(updatedUser));

        // Cập nhật trạng thái người dùng
        set({ user: updatedUser, isLoading: false });

        return { success: true, message: 'Profile updated successfully' };
    } catch (error: any) {
        set({ isLoading: false });
        const message = error.response?.data?.message || error.message || 'Profile update failed';
        return { success: false, message: message };
    }
},


}));
