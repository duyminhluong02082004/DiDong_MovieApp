import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { callAddToWatchHistory } from '@/api/user.api';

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
    currentUserId: string | null; // ✅ Track user hiện tại
    setProgress: (key: string, data: Progress, mediaId?: string) => void;
    removeProgress: (key: string) => void;
    clearAllProgress: () => void; // ✅ Clear tất cả tiến trình
    setCurrentUser: (userId: string | null) => void; // ✅ Set user và clear progress nếu khác

    // Helpers:
    getProgressByKey: (key: string) => Progress | undefined;
    getPercentForMedia: (mediaId: string, mediaType: MediaType) => number; // 0..100
    getLastWatchedEpisode: (mediaId: string) => string | undefined; // ✅ NEW: Get episode ID of last watched
    
    // Trigger để notify UI update history
    lastHistoryUpdate: number;
};

export const progressKeyForMovie = (mediaId: string) => `movie:${mediaId}`;
export const progressKeyForEpisode = (showId: string, episodeId: string) => `episode:${showId}:${episodeId}`;

const clampPercent = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

// Debounce để tránh gọi API liên tục cho cùng 1 media
const watchHistoryDebounce: Record<string, ReturnType<typeof setTimeout>> = {};

// Helper để gọi API thêm vào watch history với debounce
const updateWatchHistoryInBackground = async (mediaId: string, onComplete?: () => void) => {
    // Clear timeout cũ nếu có
    if (watchHistoryDebounce[mediaId]) {
        clearTimeout(watchHistoryDebounce[mediaId]);
    }

    // Debounce 2 giây - chỉ gọi API sau khi user xem ổn định
    watchHistoryDebounce[mediaId] = setTimeout(async () => {
        try {
            await callAddToWatchHistory(mediaId);
            console.log('✅ Updated watch history for:', mediaId);
            // Notify UI ngay sau khi API thành công
            if (onComplete) onComplete();
        } catch (error) {
            // Fail silently - không cản trở UX
            console.log('Failed to update watch history:', error);
        } finally {
            delete watchHistoryDebounce[mediaId];
        }
    }, 2000);
};

export const usePlaybackStore = create<State>()(
    persist(
        (set, get) => ({
            progressMap: {},
            currentUserId: null,
            lastHistoryUpdate: 0,

            setCurrentUser: (userId) => {
                const currentId = get().currentUserId;
                
                // Nếu user khác với user hiện tại, clear progress
                if (currentId && userId && currentId !== userId) {
                    console.log('🔄 User changed from', currentId, 'to', userId, '- clearing progress');
                    set({ progressMap: {}, currentUserId: userId, lastHistoryUpdate: Date.now() });
                } else if (!userId) {
                    // Logout - clear progress
                    console.log('👋 User logged out - clearing progress');
                    set({ progressMap: {}, currentUserId: null, lastHistoryUpdate: Date.now() });
                } else {
                    // Same user hoặc lần đầu set
                    set({ currentUserId: userId });
                }
            },

            setProgress: (key, data, mediaId) => {
                set((s) => ({
                    progressMap: {
                        ...s.progressMap,
                        [key]: { ...data, updatedAt: Date.now() },
                    },
                }));

                // Tự động thêm vào watch history nếu xem > 10 giây
                if (mediaId && data.position > 10) {
                    updateWatchHistoryInBackground(mediaId, () => {
                        // Notify UI ngay sau khi API hoàn tất
                        set({ lastHistoryUpdate: Date.now() });
                    });
                }
            },

            removeProgress: (key) =>
                set((s) => {
                    const { [key]: _removed, ...rest } = s.progressMap;
                    return { progressMap: rest };
                }),

            clearAllProgress: () => {
                console.log('🧹 Clearing all playback progress');
                set({ progressMap: {}, lastHistoryUpdate: Date.now() });
            },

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

            // ✅ NEW: Get last watched episode for TV series
            getLastWatchedEpisode: (mediaId: string) => {
                const map = get().progressMap;
                let latestProgress: Progress | undefined;
                let latestEpisodeId: string | undefined;

                for (const [key, progress] of Object.entries(map)) {
                    if (key.startsWith(`episode:${mediaId}:`)) {
                        // Extract episode ID from key format: "episode:<mediaId>:<episodeId>"
                        const episodeId = key.split(':')[2];
                        
                        if (!latestProgress || progress.updatedAt > latestProgress.updatedAt) {
                            latestProgress = progress;
                            latestEpisodeId = episodeId;
                        }
                    }
                }

                return latestEpisodeId;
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
