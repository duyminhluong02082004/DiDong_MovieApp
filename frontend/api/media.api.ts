import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from '../config/axios-customize';
import { IBackendRes, IMedia, IModelPaginate, IReview } from '../types/backend';

export const callGetAllMedias = async (page: number, limit: number, type?: string) => {
    const token = await AsyncStorage.getItem('token');
    return await axios.get<IBackendRes<IModelPaginate<IMedia>>>('/api/medias/', {
        params: { page, limit, type },
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

export const callGetMediaById = async (id: string) => {
    const token = await AsyncStorage.getItem('token');
    return await axios.get<IBackendRes<IMedia>>(`/api/medias/${id}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

export const callGetReviewsByMediaId = async (mediaId: string) => {
    const token = await AsyncStorage.getItem('token');
    return await axios.get<IBackendRes<IReview[]>>(`/api/medias/${mediaId}/reviews`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};
