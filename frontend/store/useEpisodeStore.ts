import { callGetAllEpisodes, callGetEpisodeById} from '@/api/episode.api';
import { IEpisode } from '@/types/backend';
import { create } from 'zustand';

interface EpisodeState {
    episodes: IEpisode[];
    episodeDetail: IEpisode | null;

    getAll: (page: number, limit: number, seasonId?: string, title?: string) => Promise<{ success: boolean; message: string }>;
    getEpisodeDetail: (id: string) => Promise<{ success: boolean; message: string }>;
}

export const useEpisodeStore = create<EpisodeState>((set) => ({
    episodes: [],
    episodeDetail: null,

    getAll: async (page: number, limit: number, seasonId?: string, title?: string) => {
        try {
            const response = await callGetAllEpisodes(page, limit, seasonId, title);
            set({ episodes: response.data.data?.result });
            return { success: true, message: response.data.message };
        } catch (error: any) {
            const message = error.response?.data?.message || error.message || 'Registration failed';
            return { success: false, message: message || 'Registration failed' };
        }
    },

    getEpisodeDetail: async (id: string) => {
        try {
            const response = await callGetEpisodeById(id);
            set({ episodeDetail: response.data.data });
            return { success: true, message: response.data.message };
        } catch (error: any) {
            const message = error.response?.data?.message || error.message || 'Registration failed';
            return { success: false, message: message || 'Registration failed' };
        }
    },
}));
