import ChristmasSnowfall from '@/app/components/ChristmasSnowfall';
import { useLanguageStore } from '@/store/useLanguageStore';
import { useMediaStore } from '@/store/useMediaStore';
import { IMedia } from '@/types/backend';
import { getMediaTitle } from '@/utils/mediaTranslationHelpers';
import { getSectionTitle } from '@/utils/sectionTitleMapper';
import { translations } from '@/utils/translations';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
    Dimensions,
    FlatList,
    Image,
    Platform,
    Pressable,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

const MAX_ITEMS = 5;

// Chuẩn hoá mảng để đảm bảo 'type' là union hợp lệ
const normalize = (arr: any[]) =>
    arr.map((it) => ({
        id: String(it?._id ?? ''),
        image: String(it?.thumbnail ?? ''),
        type: it?.type === 'TV_SERIES' ? 'TV_SERIES' : 'MOVIE',
        genres: it?.genres || [],
        title: it?.title || 'No Title',
        releaseDate: it?.releaseDate || '',
    }));

export default function NewsAndHotScreen() {
    const router = useRouter();
    const { language } = useLanguageStore();
    const { upcomingMedias, getAllUpcomingMedia } = useMediaStore();
    const t = translations[language];

    const [mediaSections, setMediaSections] = useState<any[]>([]);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        const fetchUpcoming = async () => {
            await getAllUpcomingMedia(1, 1000);
        };
        fetchUpcoming();
    }, []);

    useEffect(() => {
        const grouped = upcomingMedias.reduce((acc: Record<string, IMedia[]>, item) => {
            const cat = item.category || 'Others';
            if (!acc[cat]) acc[cat] = [];
            acc[cat].push(item);
            return acc;
        }, {});

        const sections = Object.entries(grouped).map(([id, data]) => ({ id, title: id, data }));
        setMediaSections(sections);
    }, [upcomingMedias]);

    const onRefresh = async () => {
        setRefreshing(true);
        try {
            await getAllUpcomingMedia(1, 1000);
        } catch (error) {
            console.error('Error refreshing upcoming media:', error);
        } finally {
            setRefreshing(false);
        }
    };

    const renderCard = useCallback(
        ({ item }: { item: any }) => {
            // Translate title
            const displayTitle = getMediaTitle(item.title, language);
            const typeBadge = item.type === 'TV_SERIES' ? t.series : t.movies;

            return (
                <Pressable
                    onPress={() => router.push(`/upcoming/${item.id}`)}
                    style={styles.upcomingCard}
                    android_ripple={{ color: 'rgba(255,215,0,0.2)' }}
                    accessibilityRole="button"
                    accessibilityLabel={`${t.viewDetails} ${item.type === 'TV_SERIES' ? 'series' : 'movie'}`}
                >
                    <View style={styles.posterContainer}>
                        <Image source={{ uri: item.image }} style={styles.poster} resizeMode="cover" />

                        {/* Coming Soon Overlay */}
                        <View style={styles.comingSoonOverlay}>
                            <MaterialCommunityIcons name="snowflake" size={14} color="#87CEEB" />
                            <Text style={styles.comingSoonText}>{t.comingSoon}</Text>
                            <MaterialCommunityIcons name="gift" size={14} color="#c41e3a" />
                        </View>

                        {/* Release Date Badge */}
                        {item.releaseDate && (
                            <View style={styles.releaseBadge}>
                                <Ionicons name="calendar-outline" size={12} color="#FFD700" />
                                <Text style={styles.releaseBadgeText}>{item.releaseDate}</Text>
                            </View>
                        )}

                        {/* Type Badge */}
                        <View style={styles.typeBadge}>
                            <Text style={styles.typeBadgeText}>{typeBadge}</Text>
                        </View>
                    </View>

                    {/* Title */}
                    <Text style={styles.cardTitle} numberOfLines={2}>
                        {displayTitle}
                    </Text>
                </Pressable>
            );
        },
        [router, t, language],
    );

    return (
        <View style={{ flex: 1 }}>
            {/* Christmas Effects */}
            <ChristmasSnowfall />

            <View style={styles.header}>
                <View style={styles.titleContainer}>
                    <MaterialCommunityIcons name="pine-tree" size={24} color="#2d7a2d" style={{ marginRight: 8 }} />
                    <MaterialCommunityIcons name="snowflake" size={20} color="#87CEEB" style={{ marginRight: 6 }} />
                    <Text style={styles.title}>New & Hot</Text>
                    <MaterialCommunityIcons name="snowflake" size={20} color="#87CEEB" style={{ marginLeft: 6 }} />
                    <MaterialCommunityIcons name="star" size={22} color="#FFD700" style={{ marginLeft: 8 }} />
                </View>
                <Text style={styles.subtitle}>{t.upcomingSubtitle}</Text>
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor="#e50914"
                        colors={['#e50914', '#2d7a2d']}
                        progressBackgroundColor="rgba(20, 50, 30, 0.9)"
                    />
                }
            >
                {mediaSections.map((section, index) => (
                    <View key={index} style={{ marginBottom: 10 }}>
                        <View style={styles.headerChild}>
                            <View style={styles.sectionTitleContainer}>
                                <MaterialCommunityIcons
                                    name="star"
                                    size={16}
                                    color="#FFD700"
                                    style={{ marginRight: 6 }}
                                />
                                <Text style={styles.sectionTitle}>{getSectionTitle(section.title, language)}</Text>
                                <MaterialCommunityIcons
                                    name="star"
                                    size={16}
                                    color="#FFD700"
                                    style={{ marginLeft: 6 }}
                                />
                            </View>
                            <Pressable
                                style={styles.viewAllButton}
                                onPress={() =>
                                    router.push({
                                        pathname: '/upcoming/seeAll',
                                        params: {
                                            filterText: section.title,
                                            mediaSections: JSON.stringify(section.data),
                                        },
                                    })
                                }
                            >
                                <MaterialCommunityIcons name="gift" size={14} color="#FFD700" />
                                <Text style={styles.viewAllText}>{t.seeAll}</Text>
                                <Ionicons name="arrow-forward" size={14} color="#FFD700" />
                            </Pressable>
                        </View>
                        <FlatList
                            horizontal
                            data={normalize(section.data).slice(0, MAX_ITEMS)}
                            keyExtractor={(it) => it.id}
                            contentContainerStyle={{ paddingHorizontal: 10, gap: 10 }}
                            renderItem={renderCard}
                            showsHorizontalScrollIndicator={false}
                        />
                    </View>
                ))}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        paddingHorizontal: 16,
        paddingVertical: 20,
        gap: 8,
        alignItems: 'center',
        backgroundColor: 'rgba(20, 50, 30, 0.95)',
        borderBottomWidth: 2,
        borderBottomColor: 'rgba(45, 122, 45, 0.6)',
        ...Platform.select({
            ios: {
                shadowColor: '#2d7a2d',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.5,
                shadowRadius: 8,
            },
            android: {
                elevation: 8,
            },
        }),
    },
    headerChild: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        marginBottom: 12,
        marginTop: 8,
        paddingVertical: 12,
        backgroundColor: 'rgba(45, 122, 45, 0.08)',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 'rgba(45, 122, 45, 0.3)',
    },
    sectionTitleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    viewAllButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(45, 122, 45, 0.3)',
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 20,
        gap: 6,
        borderWidth: 1.5,
        borderColor: 'rgba(255, 215, 0, 0.6)',
        ...Platform.select({
            ios: {
                shadowColor: '#FFD700',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.4,
                shadowRadius: 4,
            },
            android: {
                elevation: 4,
            },
        }),
    },
    viewAllText: {
        color: '#FFD700',
        fontSize: 14,
        fontWeight: '800',
        letterSpacing: 0.5,
        textShadowColor: 'rgba(255, 215, 0, 0.4)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 2,
    },
    titleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    title: {
        color: '#FFD700',
        fontSize: 28,
        fontWeight: '900',
        letterSpacing: 1,
        textShadowColor: 'rgba(255, 215, 0, 0.6)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 6,
    },
    subtitle: {
        color: '#c9d1c9',
        fontSize: 14,
        fontStyle: 'italic',
        fontWeight: '600',
    },
    sectionTitle: {
        fontSize: 19,
        color: '#FFD700',
        fontWeight: '800',
        letterSpacing: 0.6,
        textShadowColor: 'rgba(255, 215, 0, 0.5)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 3,
    },
    upcomingCard: {
        width: Math.min(Dimensions.get('window').width * 0.42, 180),
        marginBottom: 12,
    },
    posterContainer: {
        position: 'relative',
        width: '100%',
        height: 240,
        borderRadius: 12,
        overflow: 'hidden',
        backgroundColor: '#1a1a1a',
        borderWidth: 2,
        borderColor: 'rgba(45, 122, 45, 0.5)',
        ...Platform.select({
            ios: {
                shadowColor: '#2d7a2d',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.5,
                shadowRadius: 10,
            },
            android: {
                elevation: 8,
            },
        }),
    },
    poster: {
        width: '100%',
        height: '100%',
    },
    comingSoonOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(20, 50, 30, 0.95)',
        paddingVertical: 10,
        gap: 8,
        borderBottomWidth: 1.5,
        borderBottomColor: 'rgba(255, 215, 0, 0.4)',
    },
    comingSoonText: {
        color: '#FFD700',
        fontSize: 12,
        fontWeight: '900',
        textTransform: 'uppercase',
        letterSpacing: 0.8,
        textShadowColor: 'rgba(255, 215, 0, 0.5)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 2,
    },
    releaseBadge: {
        position: 'absolute',
        bottom: 12,
        left: 8,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(20, 50, 30, 0.95)',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 16,
        gap: 4,
        borderWidth: 1.5,
        borderColor: '#FFD700',
        ...Platform.select({
            ios: {
                shadowColor: '#FFD700',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.5,
                shadowRadius: 4,
            },
            android: {
                elevation: 4,
            },
        }),
    },
    releaseBadgeText: {
        color: '#FFD700',
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 0.3,
    },
    typeBadge: {
        position: 'absolute',
        bottom: 12,
        right: 8,
        backgroundColor: 'rgba(196, 30, 58, 0.95)',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: '#FFD700',
        ...Platform.select({
            ios: {
                shadowColor: '#c41e3a',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.5,
                shadowRadius: 4,
            },
            android: {
                elevation: 4,
            },
        }),
    },
    typeBadgeText: {
        color: '#FFD700',
        fontSize: 10,
        fontWeight: '900',
        letterSpacing: 0.5,
    },
    cardTitle: {
        color: '#FFD700',
        fontSize: 15,
        fontWeight: '700',
        marginTop: 8,
        paddingHorizontal: 4,
        lineHeight: 20,
        textShadowColor: 'rgba(255, 215, 0, 0.4)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 2,
    },
});
