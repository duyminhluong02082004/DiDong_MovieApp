import axios from '../config/axios-customize';
import { IBackendRes, IMedia, IModelPaginate, IReview } from '../types/backend';

export const callGetAllMedias = async (page: number, limit: number, type?: string) => {
    return await axios.get<IBackendRes<IModelPaginate<IMedia>>>('/api/medias/', {
        params: { page, limit, type },
    });
};

export const callGetMediaById = async (id: string) => {
    return await axios.get<IBackendRes<IMedia>>(`/api/medias/${id}`);
};

export const callGetReviewsByMediaId = async (mediaId: string) => {
    return await axios.get<IBackendRes<IReview[]>>(`/api/medias/${mediaId}/reviews`);
};
