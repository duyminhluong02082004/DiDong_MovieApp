import axios from '@/config/axios-customize';

export interface MediaLikeStatus {
    isLiked: boolean;
    likeCount: number;
}

export const toggleMediaLike = async (mediaId: string, token: string) => {
    const response = await axios.post(
        `/api/media-likes/${mediaId}/toggle`,
        {},
        {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        },
    );
    return response.data;
};

export const getMediaLikeStatus = async (mediaId: string, token: string) => {
    const response = await axios.get(`/api/media-likes/${mediaId}/status`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response.data;
};
