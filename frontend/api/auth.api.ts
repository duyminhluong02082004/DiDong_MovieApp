import { IAccount, IBackendRes } from '@/types/backend';
import axios from '../config/axios-customize';

export const callRegister = (username: string, email: string, password: string) => {
    return axios.post<IBackendRes<IAccount>>('/api/auth/register', { username, email, password });
};

export const callLogin = (email: string, password: string) => {
    return axios.post<IBackendRes<IAccount>>('/api/auth/login', { email, password });
};
