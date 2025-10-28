import axios from '../config/axios-customize';
import { IBackendRes, IEpisode, IModelPaginate } from '../types/backend';

export const callGetAllEpisodes = async (page: number, limit: number, seasonId?: string, title?: string) => {
    return await axios.get<IBackendRes<IModelPaginate<IEpisode>>>('/api/episodes/', {
        params: { seasonId, page, limit },
    });
};

export const callGetEpisodeById = async (id: string) => {
    return await axios.get<IBackendRes<IEpisode>>(`/api/episodes/${id}`);
};
