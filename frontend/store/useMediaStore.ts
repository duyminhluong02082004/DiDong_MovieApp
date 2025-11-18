import { callGetAllMedias, callGetMediaById, callGetReviewsByMediaId } from '@/api/media.api';
import { IMedia, IReview } from '@/types/backend';
import { create } from 'zustand';

interface MediaState {
    media: IMedia[];
    movieSeries: IMedia[];
    tvSeries: IMedia[];
    mediaDetail: IMedia | null;
    reviews: IReview[];

    getAll: (page: number, limit: number, type?: string) => Promise<{ success: boolean; message: string }>;
    getMovieSeries: (page: number, limit: number, type?: string) => Promise<{ success: boolean; message: string }>;
    getTVSeries: (page: number, limit: number, type?: string) => Promise<{ success: boolean; message: string }>;
    getMediaDetail: (id: string) => Promise<{ success: boolean; message: string }>;
    getReviewsByMediaId: (mediaId: string) => Promise<{ success: boolean; message: string }>;
}

export const useMediaStore = create<MediaState>((set) => ({
    media: [],
    movieSeries: [],
    tvSeries: [],
    mediaDetail: null,
    reviews: [],

    getAll: async (page: number, limit: number, type?: string) => {
        try {
            const response = await callGetAllMedias(page, limit, type);
            set({ media: response.data.data?.result });
            return { success: true, message: response.data.message };
        } catch (error: any) {
            const message = error.response?.data?.message || error.message || 'Registration failed';
            return { success: false, message: message || 'Registration failed' };
        }
    },

    getMovieSeries: async (page: number, limit: number, type?: string) => {
        try {
            const response = await callGetAllMedias(page, limit, 'MOVIE');
            set({ movieSeries: response.data.data?.result });
            return { success: true, message: response.data.message };
        } catch (error: any) {
            const message = error.response?.data?.message || error.message || 'Registration failed';
            return { success: false, message: message || 'Registration failed' };
        }
    },

    getTVSeries: async (page: number, limit: number, type?: string) => {
        try {
            const response = await callGetAllMedias(page, limit, 'TV_SERIES');
            set({ tvSeries: response.data.data?.result });
            return { success: true, message: response.data.message };
        } catch (error: any) {
            const message = error.response?.data?.message || error.message || 'Registration failed';
            return { success: false, message: message || 'Registration failed' };
        }
    },

    getMediaDetail: async (id: string) => {
        try {
            const response = await callGetMediaById(id);
            set({ mediaDetail: response.data.data });
            return { success: true, message: response.data.message };
        } catch (error: any) {
            const message = error.response?.data?.message || error.message || 'Registration failed';
            return { success: false, message: message || 'Registration failed' };
        }
    },

    getReviewsByMediaId: async (mediaId: string) => {
        try {
            const response = await callGetReviewsByMediaId(mediaId);
            set({ reviews: response.data.data });
            return { success: true, message: response.data.message };
        } catch (error: any) {
            const message = error.response?.data?.message || error.message || 'Failed to fetch reviews';
            return { success: false, message: message || 'Failed to fetch reviews' };
        }
    },
}));
