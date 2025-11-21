import { callGetAllMedias, callGetMediaById, callGetReviewsByMediaId, callGetUpcomingMedias } from '@/api/media.api';
import { IMedia, IModelPaginate, IReview } from '@/types/backend';
import { create } from 'zustand';

interface MediaState {
    medias: IMedia[];
    upcomingMedias: IMedia[];
    mediaPagination: IModelPaginate<IMedia> | null;
    currentMedia: IMedia | null;
    reviews: IReview[];
    isLoading: boolean;
    isLoadingReviews: boolean;
    error: string | null;
    reviewsError: string | null;

    getAllMedia: (
        page: number,
        limit: number,
        type?: string,
        genre?: string,
    ) => Promise<{ success: boolean; message: string }>;
    getAllUpcomingMedia: (
        page: number,
        limit: number,
        type?: string,
        genre?: string,
    ) => Promise<{ success: boolean; message: string }>;
    getMediaById: (id: string) => Promise<{ success: boolean; message: string }>;
    getReviewsByMediaId: (mediaId: string) => Promise<{ success: boolean; message: string }>;
    clearMedia: () => void;
    clearReviews: () => void;
    clearErrors: () => void;
}

export const useMediaStore = create<MediaState>((set) => ({
    medias: [],
    upcomingMedias: [],
    mediaPagination: null,
    currentMedia: null,
    reviews: [],
    isLoading: false,
    isLoadingReviews: false,
    error: null,
    reviewsError: null,

    getAllMedia: async (page: number = 1, limit: number = 10, type?: string, genre?: string) => {
        set({ isLoading: true, error: null });
        try {
            const response = await callGetAllMedias(page, limit, type, genre);
            const paginationData = response.data.data;

            set({
                medias: paginationData?.result || [],
                mediaPagination: paginationData || null,
                isLoading: false,
            });

            return { success: true, message: response.data.message };
        } catch (error: any) {
            const message = error.response?.data?.message || error.message || 'Failed to fetch media';
            set({ error: message, isLoading: false });
            return { success: false, message };
        }
    },

     getAllUpcomingMedia: async (page: number = 1, limit: number = 10, type?: string, genre?: string) => {
        set({ isLoading: true, error: null });
        try {
            const response = await callGetUpcomingMedias(page, limit, type, genre);
            const paginationData = response.data.data;

            set({
                upcomingMedias: paginationData?.result || [],
                mediaPagination: paginationData || null,
                isLoading: false,
            });

            return { success: true, message: response.data.message };
        } catch (error: any) {
            const message = error.response?.data?.message || error.message || 'Failed to fetch media';
            set({ error: message, isLoading: false });
            return { success: false, message };
        }
    },

    getMediaById: async (id: string) => {
        set({ isLoading: true, error: null });
        try {
            const response = await callGetMediaById(id);
            set({
                currentMedia: response.data.data,
                isLoading: false,
            });
            return { success: true, message: response.data.message };
        } catch (error: any) {
            const message = error.response?.data?.message || error.message || 'Failed to fetch media';
            set({ error: message, isLoading: false });
            return { success: false, message };
        }
    },

    getReviewsByMediaId: async (mediaId: string) => {
        set({ isLoadingReviews: true, reviewsError: null });
        try {
            const response = await callGetReviewsByMediaId(mediaId);
            set({
                reviews: response.data.data || [],
                isLoadingReviews: false,
            });
            return { success: true, message: response.data.message };
        } catch (error: any) {
            const message = error.response?.data?.message || error.message || 'Failed to fetch reviews';
            set({ reviewsError: message, isLoadingReviews: false });
            return { success: false, message };
        }
    },

    clearMedia: () => set({ medias: [], mediaPagination: null, currentMedia: null, error: null }),
    clearReviews: () => set({ reviews: [], reviewsError: null }),
    clearErrors: () => set({ error: null, reviewsError: null }),
}));
