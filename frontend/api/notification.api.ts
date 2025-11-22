import axios from '../config/axios-customize';
import { IBackendRes } from '../types/backend';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface INotification {
    _id: string;
    user: string;
    media: string;
    title: string;
    posterUrl: string;
    releaseDate: string;
    addedAt: string;
    createdAt: string;
    updatedAt: string;
}

export const callGetUserNotifications = async () => {
    const token = await AsyncStorage.getItem('token');
    return await axios.get<IBackendRes<{ notifications: INotification[] }>>('/api/notifications', {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

export const callAddNotification = async (mediaId: string) => {
    const token = await AsyncStorage.getItem('token');
    return await axios.post<IBackendRes<{ notification: INotification }>>(
        '/api/notifications',
        { mediaId },
        {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        },
    );
};

export const callRemoveNotification = async (mediaId: string) => {
    const token = await AsyncStorage.getItem('token');
    return await axios.delete<IBackendRes<{ notification: INotification }>>(`/api/notifications/${mediaId}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

export const callCheckNotification = async (mediaId: string) => {
    const token = await AsyncStorage.getItem('token');
    return await axios.get<IBackendRes<{ exists: boolean }>>(`/api/notifications/check/${mediaId}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

export const callClearAllNotifications = async () => {
    const token = await AsyncStorage.getItem('token');
    return await axios.delete<IBackendRes<{ message: string }>>('/api/notifications/all', {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};
