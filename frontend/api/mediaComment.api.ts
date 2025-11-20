import axios from '@/config/axios-customize';

export interface MediaComment {
    _id: string;
    user: {
        _id: string;
        username: string;
        avatar?: string;
    };
    media: string;
    content: string;
    likes: string[];
    createdAt: string;
    updatedAt: string;
}

export interface CreateCommentRequest {
    mediaId: string;
    content: string;
}

export interface CommentLikeStatus {
    isLiked: boolean;
    likeCount: number;
}

export const getCommentsByMedia = async (mediaId: string, token?: string) => {
    const config = token
        ? {
              headers: {
                  Authorization: `Bearer ${token}`,
              },
          }
        : {};

    const response = await axios.get(`/api/media-comments/${mediaId}`, config);
    return response.data;
};

export const createComment = async (data: CreateCommentRequest, token: string) => {
    const response = await axios.post('/api/media-comments', data, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response.data;
};

export const deleteComment = async (commentId: string, token: string) => {
    const response = await axios.delete(`/api/media-comments/${commentId}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response.data;
};

export const toggleCommentLike = async (commentId: string, token: string) => {
    const response = await axios.post(
        `/api/media-comments/${commentId}/like`,
        {},
        {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        },
    );
    return response.data;
};

export const getCommentLikeStatus = async (commentId: string, token: string) => {
    const response = await axios.get(`/api/media-comments/${commentId}/like-status`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response.data;
};
