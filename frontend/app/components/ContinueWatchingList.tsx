import mediaDetailedList from '@/assets/data/mediaDetailedList.json';
import { useAuthStore } from '@/store/useAuthStore';
import { useLanguageStore } from '@/store/useLanguageStore';
import { usePlaybackStore } from '@/store/usePlaybackStore';
import { translations } from '@/utils/translations';
import { Link } from 'expo-router';
import React, { useMemo } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';

export default function ContinueWatchingList() {
    const { user } = useAuthStore();
    const { language } = useLanguageStore();
    const t = translations[language];
    const progressMap = usePlaybackStore((s) => s.progressMap);
    const getPercentForMedia = usePlaybackStore((s) => s.getPercentForMedia);

    // Lọc các media có tiến trình xem
    const continueWatchingItems = useMemo(() => {
        if (!user) return [];

        const items: any[] = [];
        const addedIds = new Set<string>();

        // Duyệt qua tất cả progress
        Object.keys(progressMap).forEach((key) => {
            const progress = progressMap[key];
            if (!progress || progress.position <= 0) return;

            // Lấy mediaId từ key
            let mediaId: string | undefined;
            if (key.startsWith('movie:')) {
                mediaId = key.replace('movie:', '');
            } else if (key.startsWith('episode:')) {
                // Format: episode:<showId>:<episodeId>
                const parts = key.split(':');
                if (parts.length >= 2) {
                    mediaId = parts[1];
                }
            }

            if (!mediaId || addedIds.has(mediaId)) return;

            // Tìm media trong mediaDetailedList
            const media = mediaDetailedList.find((m) => m.id === mediaId);
            if (!media) return;

            addedIds.add(mediaId);
            items.push({
                ...media,
                lastWatched: progress.updatedAt,
            });
        });

        // Sắp xếp theo thời gian xem gần nhất
        return items.sort((a, b) => b.lastWatched - a.lastWatched);
    }, [progressMap, user]);

    if (!user || continueWatchingItems.length === 0) {
        return null;
    }

    return (
        <View style={styles.container}>
            <Text style={styles.sectionTitle}>{t.History}</Text>
            <FlatList
                horizontal
                data={continueWatchingItems}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => {
                    const percent = getPercentForMedia(item.id, item.type);

                    return (
                        <Link
                            href={{
                                pathname: '/mediaDetails/[id]',
                                params: { id: item.id },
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
    sectionTitle: {
        fontSize: 20,
        color: 'white',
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
    },
    poster: {
        width: '100%',
        height: '100%',
    },
    badge: {
        position: 'absolute',
        bottom: 6,
        left: 6,
        backgroundColor: 'rgba(0,0,0,0.6)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    badgeText: {
        color: 'white',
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
