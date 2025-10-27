import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from '../config/axios-customize';
import { IBackendRes, IEpisode, IModelPaginate } from '../types/backend';

export const callGetAllEpisodes = async (page: number, limit: number, seasonId?: string, title?: string) => {
    const token = await AsyncStorage.getItem('token');
    return await axios.get<IBackendRes<IModelPaginate<IEpisode>>>('/api/episodes/', {
        params: { seasonId, page, limit },
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

export const callGetEpisodeById = async (id: string) => {
    const token = await AsyncStorage.getItem('token');
    return await axios.get<IBackendRes<IEpisode>>(`/api/episodes/${id}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};
