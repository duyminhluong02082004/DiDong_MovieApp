import { IAccount, IBackendRes } from '@/types/backend';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from '../config/axios-customize';

export const callRegister = (username: string, email: string, password: string) => {
    return axios.post<IBackendRes<IAccount>>('/api/auth/register', { username, email, password });
};

export const callLogin = (email: string, password: string) => {
    return axios.post<IBackendRes<IAccount>>('/api/auth/login', { email, password });
};

export const callCheckAuth = async () => {
    const token = await AsyncStorage.getItem('token');
    return axios.get<IBackendRes<IAccount>>('/api/auth/check-auth', {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
        },
    });
};

export const callResetPassword = (email: string, newPassword: string, confirmPassword: string) => {
    return axios.post<IBackendRes<{ message: string }>>('/api/auth/reset-password', {
        email,
        newPassword,
        confirmPassword,
    });
};
