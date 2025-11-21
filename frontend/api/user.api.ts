import { IBackendRes, IUser, IMedia } from '@/types/backend';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from '../config/axios-customize';

export const callUpdateUser = async (id: string, username: string, email: string, profileImage: any) => {
    const token = await AsyncStorage.getItem('token');

    const formData = new FormData();
    formData.append('username', username);
    formData.append('email', email);
    formData.append('image', {
        uri: profileImage,
        name: 'avatar.jpg',
        type: 'image/jpeg',
    } as any);

    return await axios.put<IBackendRes<IUser>>(`/api/users/update/${id}`, formData, {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
        },
    });
};

export const callGetWatchHistory = async () => {
    const token = await AsyncStorage.getItem('token');
    return await axios.get<IBackendRes<{ watchedMedias: IMedia[] }>>('/api/users/watch-history', {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

export const callAddToWatchHistory = async (mediaId: string) => {
    const token = await AsyncStorage.getItem('token');
    return await axios.post<IBackendRes<{ success: boolean }>>(
        '/api/users/watch-history',
        { mediaId },
        {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        },
    );
};
