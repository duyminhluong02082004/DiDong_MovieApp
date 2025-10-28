import { IBackendRes, IUser } from '@/types/backend';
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
