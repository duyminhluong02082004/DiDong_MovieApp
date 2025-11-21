import { callGetWatchHistory } from '@/api/user.api';
import { useAuthStore } from '@/store/useAuthStore';
import { useLanguageStore } from '@/store/useLanguageStore';
import { usePlaybackStore } from '@/store/usePlaybackStore';
import { IMedia } from '@/types/backend';
import { translations } from '@/utils/translations';
import { Link, router } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';

interface ContinueWatchingListProps {
    refresh?: number; // Timestamp trigger để force refresh từ parent
}

const MAX_ITEMS = 5;

export default function ContinueWatchingList({ refresh }: ContinueWatchingListProps) {
    const { user } = useAuthStore();
    const { language } = useLanguageStore();
    const t = translations[language];
    const getPercentForMedia = usePlaybackStore((s) => s.getPercentForMedia);
    const lastHistoryUpdate = usePlaybackStore((s) => s.lastHistoryUpdate);

    const [watchHistory, setWatchHistory] = useState<IMedia[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const lastFetchTimeRef = useRef(0);
    const initialRefreshValueRef = useRef<number | undefined>(undefined);

    const fetchWatchHistory = useCallback(
        async (force = false) => {
            if (!user) return;

            // Debounce: Không fetch nếu vừa fetch < 1s trước (trừ khi force)
            const now = Date.now();
            if (!force && now - lastFetchTimeRef.current < 1000) {
                console.log('Debounce skip fetch, last fetch was', now - lastFetchTimeRef.current, 'ms ago');
                return;
            }

            console.log('Fetching watch history, force:', force);
            try {
                setIsLoading(true);
                const res = await callGetWatchHistory();
                if (res.data?.data?.watchedMedias) {
                    setWatchHistory(res.data.data.watchedMedias);
                    lastFetchTimeRef.current = now;
                }
            } catch (error) {
                console.error('Error fetching watch history:', error);
            } finally {
                setIsLoading(false);
            }
        },
        [user],
    );

    // Fetch khi component mount
    useEffect(() => {
        fetchWatchHistory();
    }, []); // ✅ Chỉ chạy 1 lần khi mount

    // Refetch khi user thay đổi
    useEffect(() => {
        if (user) {
            fetchWatchHistory(true);
        }
    }, [user, fetchWatchHistory]);

    // Refetch khi lastHistoryUpdate thay đổi (realtime tracking)
    useEffect(() => {
        if (lastHistoryUpdate > 0) {
            // Debounce ngắn 200ms vì API đã hoàn tất và notify
            const timer = setTimeout(() => {
                fetchWatchHistory(true); // Force = true vì đây là update từ API, cần refetch ngay
            }, 200);

            return () => clearTimeout(timer);
        }
    }, [lastHistoryUpdate, fetchWatchHistory]);

    // Refresh từ parent trigger (khi focus screen) - FORCE REFRESH
    useEffect(() => {
        // Lưu giá trị initial để skip lần đầu
        if (initialRefreshValueRef.current === undefined) {
            initialRefreshValueRef.current = refresh;
            return;
        }

        // Chỉ fetch khi refresh thay đổi từ lần thứ 2 trở đi
        if (refresh !== undefined && refresh !== initialRefreshValueRef.current) {
            console.log('Trigger refresh from parent, value:', refresh);
            fetchWatchHistory(true); // Force = true để bypass debounce
            initialRefreshValueRef.current = refresh;
        }
    }, [refresh, fetchWatchHistory]);

    if (!user || (watchHistory.length === 0 && !isLoading)) {
        return null;
    }

    if (isLoading) {
        return (
            <View style={styles.container}>
                <Text style={styles.sectionTitle}>{t.History}</Text>
                <ActivityIndicator size="small" color="#e50914" style={{ marginVertical: 20 }} />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.sectionTitle}>{t.History}</Text>
                <Pressable
                    style={styles.viewAllButton}
                    onPress={() =>
                        router.push({
                            pathname: '/mediaDetails/seeAll',
                            params: { filterText: 'History', mediaSections: JSON.stringify(watchHistory) },
                        })
                    }
                >
                    <Text style={styles.viewAllText}>{t.seeAll}</Text>
                </Pressable>
            </View>
            <FlatList
                horizontal
                data={watchHistory.slice(0, MAX_ITEMS)}
                keyExtractor={(item) => item._id}
                renderItem={({ item }) => {
                    const percent = getPercentForMedia(item._id, item.type as 'MOVIE' | 'TV_SERIES');

                    return (
                        <Link
                            href={{
                                pathname: '/mediaDetails/[id]',
                                params: { id: item._id },
                            }}
                            asChild
                        >
                            <Pressable style={styles.posterWrap}>
                                <Image source={{ uri: item.thumbnail }} style={styles.poster} resizeMode="cover" />

                                {/* Badge: Movie / Series */}
                                <View style={styles.badge}>
                                    <Text style={styles.badgeText}>
                                        {item.type === 'TV_SERIES' ? 'Series' : 'Movie'}
                                    </Text>
                                </View>

                                {/* Progress bar */}
                                {percent > 0 && (
                                    <View style={styles.progressContainer}>
                                        <View style={[styles.progressBar, { width: `${Math.min(percent, 100)}%` }]} />
                                    </View>
                                )}
                            </Pressable>
                        </Link>
                    );
                }}
                contentContainerStyle={{ paddingHorizontal: 10, gap: 10 }}
                showsHorizontalScrollIndicator={false}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: 16,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 10,
        marginBottom: 8,
    },
    viewAllButton: {
        paddingVertical: 8,
    },
    viewAllText: {
        color: '#e50914',
        fontSize: 14,
        fontWeight: '600',
    },
    sectionTitle: {
        fontSize: 18,
        color: '#FFD700',
        fontWeight: '700',
        paddingVertical: 12,
        paddingHorizontal: 10,
    },
    posterWrap: {
        width: 130,
        height: 190,
        borderRadius: 10,
        overflow: 'hidden',
        position: 'relative',
        backgroundColor: '#222',
        borderWidth: 2,
        borderColor: 'rgba(45, 122, 45, 0.3)', // Christmas green border
    },
    poster: {
        width: '100%',
        height: '100%',
    },
    badge: {
        position: 'absolute',
        bottom: 6,
        left: 6,
        backgroundColor: 'rgba(196, 30, 58, 0.9)', // Christmas red
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    badgeText: {
        color: '#FFD700', // Gold text
        fontSize: 10,
        fontWeight: '700',
    },
    progressContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 4,
        backgroundColor: '#2f2f2f',
        borderRadius: 3,
        overflow: 'hidden',
    },
    progressBar: {
        height: '100%',
        backgroundColor: '#e50914',
        borderRadius: 3,
    },
});
