import { IAccount, IBackendRes, IUser } from '@/types/backend';
import axios from 'axios';

export const callRegister = (username: string, email: string, password: string) => {
    return axios.post<IBackendRes<IUser>>('/api/auth/register', { username, email, password });
};

export const callLogin = (email: string, password: string) => {
    return axios.post<IBackendRes<IAccount>>('/api/auth/login', { email, password });
};
