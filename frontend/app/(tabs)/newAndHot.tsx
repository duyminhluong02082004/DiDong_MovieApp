import ChristmasSnowfall from '@/app/components/ChristmasSnowfall';
import { useLanguageStore } from '@/store/useLanguageStore';
import { useMediaStore } from '@/store/useMediaStore';
import { IMedia } from '@/types/backend';
import { getSectionTitle } from '@/utils/sectionTitleMapper';
import { translations } from '@/utils/translations';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { Dimensions, FlatList, Image, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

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

    const renderCard = useCallback(
        ({ item }: { item: any }) => (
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
                        <Ionicons name="hourglass-outline" size={16} color="#FFD700" />
                        <Text style={styles.comingSoonText}>Coming Soon</Text>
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
                        <Text style={styles.typeBadgeText}>{item.type === 'TV_SERIES' ? 'SERIES' : 'MOVIE'}</Text>
                    </View>
                </View>

                {/* Title */}
                <Text style={styles.cardTitle} numberOfLines={2}>
                    {item.title}
                </Text>
            </Pressable>
        ),
        [router, t],
    );

    return (
        <View style={{ flex: 1 }}>
            {/* Christmas Effects */}
            <ChristmasSnowfall />

            <View style={styles.header}>
                <View style={styles.titleContainer}>
                    <Ionicons name="flame" size={26} color="#FFD700" style={{ marginRight: 8 }} />
                    <Text style={styles.title}>New & Hot</Text>
                    <Ionicons name="sparkles" size={22} color="#FFD700" style={{ marginLeft: 8 }} />
                </View>
                <Text style={styles.subtitle}>{t.upcomingSubtitle}</Text>
            </View>

            <ScrollView>
                {mediaSections.map((section, index) => (
                    <View key={index} style={{ marginBottom: 10 }}>
                        <View style={styles.headerChild}>
                            <Text style={styles.sectionTitle}>{getSectionTitle(section.title, language)}</Text>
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
                                <Text style={styles.viewAllText}>{t.seeAll}</Text>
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
        paddingVertical: 16,
        gap: 6,
        alignItems: 'center',
        backgroundColor: 'rgba(255, 215, 0, 0.05)',
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 215, 0, 0.2)',
    },
    headerChild: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        marginBottom: 12,
        marginTop: 8,
    },
    viewAllButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 215, 0, 0.1)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        gap: 4,
    },
    viewAllText: {
        color: '#FFD700',
        fontSize: 13,
        fontWeight: '700',
    },
    titleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    title: {
        color: '#FFD700',
        fontSize: 26,
        fontWeight: '900',
        letterSpacing: 0.5,
    },
    subtitle: {
        color: '#ccc',
        fontSize: 13,
        fontStyle: 'italic',
    },
    sectionTitle: {
        fontSize: 18,
        color: '#FFD700',
        fontWeight: '700',
        letterSpacing: 0.5,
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
        borderWidth: 1,
        borderColor: 'rgba(255, 215, 0, 0.3)',
        ...Platform.select({
            ios: {
                shadowColor: '#FFD700',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
            },
            android: {
                elevation: 6,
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
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        paddingVertical: 8,
        gap: 6,
    },
    comingSoonText: {
        color: '#FFD700',
        fontSize: 12,
        fontWeight: 'bold',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    releaseBadge: {
        position: 'absolute',
        bottom: 12,
        left: 8,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.85)',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 16,
        gap: 4,
        borderWidth: 1,
        borderColor: '#FFD700',
    },
    releaseBadgeText: {
        color: '#FFD700',
        fontSize: 10,
        fontWeight: 'bold',
    },
    typeBadge: {
        position: 'absolute',
        bottom: 12,
        right: 8,
        backgroundColor: 'rgba(229, 9, 20, 0.9)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 10,
    },
    typeBadgeText: {
        color: 'white',
        fontSize: 9,
        fontWeight: 'bold',
        letterSpacing: 0.5,
    },
    cardTitle: {
        color: 'white',
        fontSize: 14,
        fontWeight: '600',
        marginTop: 8,
        paddingHorizontal: 4,
        lineHeight: 18,
    },
});
