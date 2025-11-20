import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type MediaType = 'MOVIE' | 'TV_SERIES';

export type Progress = {
    position: number; // giây đã xem
    duration: number; // tổng giây
    updatedAt: number; // ms
    mediaType: MediaType;
    episodeId?: string; // với TV series
};

type State = {
    progressMap: Record<string, Progress>; // key: movie:<id> | episode:<showId>:<episodeId>
    setProgress: (key: string, data: Progress) => void;
    removeProgress: (key: string) => void;

    // Helpers:
    getProgressByKey: (key: string) => Progress | undefined;
    getPercentForMedia: (mediaId: string, mediaType: MediaType) => number; // 0..100
};

export const progressKeyForMovie = (mediaId: string) => `movie:${mediaId}`;
export const progressKeyForEpisode = (showId: string, episodeId: string) => `episode:${showId}:${episodeId}`;

const clampPercent = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

export const usePlaybackStore = create<State>()(
    persist(
        (set, get) => ({
            progressMap: {},

            setProgress: (key, data) =>
                set((s) => ({
                    progressMap: {
                        ...s.progressMap,
                        [key]: { ...data, updatedAt: Date.now() },
                    },
                })),

            removeProgress: (key) =>
                set((s) => {
                    const { [key]: _removed, ...rest } = s.progressMap;
                    return { progressMap: rest };
                }),

            getProgressByKey: (key) => get().progressMap[key],

            getPercentForMedia: (mediaId, mediaType) => {
                const map = get().progressMap;

                if (mediaType === 'MOVIE') {
                    const p = map[progressKeyForMovie(mediaId)];
                    if (!p || !p.duration) return 0;
                    return clampPercent((p.position / p.duration) * 100);
                }

                // TV_SERIES: lấy episode xem gần nhất (updatedAt lớn nhất)
                let latest: Progress | undefined;
                for (const [k, v] of Object.entries(map)) {
                    if (k.startsWith(`episode:${mediaId}:`)) {
                        if (!latest || v.updatedAt > latest.updatedAt) latest = v;
                    }
                }
                if (!latest || !latest.duration) return 0;
                return clampPercent((latest.position / latest.duration) * 100);
            },
        }),
        {
            name: 'watch-progress-v1', // key trong AsyncStorage
            storage: createJSONStorage(() => AsyncStorage), // <-- QUAN TRỌNG
            // (tuỳ chọn) migrate phiên bản cũ nếu sau này đổi schema
            // migrate: async (persisted, version) => persisted,
        },
    ),
);
