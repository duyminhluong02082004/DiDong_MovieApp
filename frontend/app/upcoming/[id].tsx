import MediaHeader from '@/app/components/media/MediaHeader';
import { useAuthStore } from '@/store/useAuthStore';
import { useLanguageStore } from '@/store/useLanguageStore';
import { useMediaStore } from '@/store/useMediaStore';
import { useNotificationStore } from '@/store/useNotificationStore';
import { getMediaTranslation } from '@/utils/mediaTranslationHelpers';
import { translations } from '@/utils/translations';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useVideoPlayer } from 'expo-video';
import React, { useEffect, useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ChristmasSnowfall from '../components/ChristmasSnowfall';

// type UpcomingItem = {
//     id: string;
//     type: 'MOVIE' | 'TV_SERIES';
//     title: string;
//     description: string;
//     releaseDate?: string; // "YYYY-MM-DD"
//     ageRestriction?: string;
//     duration?: number; // phút
//     nrOfSeasonsPlanned?: number;
//     thumbnail: string;
//     trailer: string;
// };

export default function UpcomingDetails() {
    const { id } = useLocalSearchParams();
    const { language } = useLanguageStore();
    const { getMediaById, currentMedia } = useMediaStore();
    const { addNotification, removeNotification, hasNotification } = useNotificationStore();
    const { user } = useAuthStore();
    const t = translations[language];

    const [showTrailer] = useState(true);

    useEffect(() => {
        const fetchUpcoming = async () => {
            await getMediaById(String(id));
        };
        fetchUpcoming();
    }, [id, getMediaById]);

    // // Lấy item sắp ra mắt
    // const mediaItem = useMemo<IMedia | undefined>(() => (upcomingMedias as IMedia[]).find((m) => m._id === id), [id]);

    // Get translated content
    const mediaTranslation = getMediaTranslation(
        currentMedia?.title || '',
        currentMedia?.description || '',
        language
    );
    const title = mediaTranslation.title;
    const description = mediaTranslation.description;

    const { category, type, ageRestriction, genres, thumbnail, trailer, releaseDate, duration, nrOfSeasonsPlanned } =
        currentMedia ?? {};

    // Extract releaseYear cho MediaInfo (vì MediaInfo cần số)
    const releaseYear = (releaseDate ? new Date(releaseDate).getFullYear() : undefined) ?? new Date().getFullYear();

    // ===== Video setup =====
    // Với "Upcoming", chỉ có trailer -> tạo player cho trailer
    // Với "Upcoming", chỉ có trailer -> tạo player cho trailer
    const trailerPlayer = useVideoPlayer(trailer || '', (p) => {
        p.showNowPlayingNotification = false;
        p.currentTime = 0;
    });

    // Autoplay trailer khi đang hiển thị overlay
    useEffect(() => {
        if (showTrailer) {
            trailerPlayer.play();
        } else {
            trailerPlayer.pause();
        }
    }, [showTrailer, trailerPlayer]);

    if (!currentMedia) {
        return <Text style={{ color: 'white', padding: 16 }}>Upcoming item not found.</Text>;
    }

    return (
        <SafeAreaView style={{ flex: 1 }}>
            <ChristmasSnowfall />
            <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
                {/* Header video: dùng MediaHeader của bạn */}
                <MediaHeader thumbnail={thumbnail || ''} trailerPlayer={trailerPlayer} showTrailer={showTrailer} />

                {/* Thông tin - không có nút Play */}
                <View style={styles.contentContainer}>
                    {/* Title with Coming Soon badge */}
                    <View style={styles.titleSection}>
                        <Text style={styles.title}>{title}</Text>
                        <View style={styles.comingSoonBadge}>
                            <MaterialCommunityIcons name="snowflake" size={12} color="#87CEEB" />
                            <Text style={styles.comingSoonText}>{t.comingSoon}</Text>
                            <MaterialCommunityIcons name="gift" size={12} color="#c41e3a" />
                        </View>
                    </View>

                    {/* Notification Button */}
                    <Pressable
                        onPress={async () => {
                            if (!user) {
                                Alert.alert(
                                    t.loginRequired || 'Login Required',
                                    t.loginRequiredMessage ||
                                        'Please log in to set notifications for upcoming content.',
                                    [
                                        {
                                            text: t.cancel || 'Cancel',
                                            style: 'cancel',
                                        },
                                        {
                                            text: t.login || 'Login',
                                            onPress: () => router.replace('/Screens/auth/Login'),
                                        },
                                    ],
                                );
                                return;
                            }

                            try {
                                const isNotified = hasNotification(String(id));
                                if (isNotified) {
                                    await removeNotification(String(id));
                                } else {
                                    await addNotification(String(id), {
                                        id: String(id),
                                        title: title || '',
                                        posterUrl: thumbnail || '',
                                        releaseDate: releaseDate,
                                        addedAt: Date.now(),
                                    });
                                }
                            } catch (error: any) {
                                Alert.alert('Error', error.response?.data?.message || 'Failed to update notification');
                            }
                        }}
                        style={[
                            styles.notificationButton,
                            hasNotification(String(id)) && styles.notificationButtonActive,
                        ]}
                    >
                        <MaterialCommunityIcons
                            name={hasNotification(String(id)) ? 'bell-ring' : 'bell-outline'}
                            size={24}
                            color={hasNotification(String(id)) ? '#FFD700' : '#87CEEB'}
                        />
                        <Text
                            style={[
                                styles.notificationButtonText,
                                hasNotification(String(id)) && styles.notificationButtonTextActive,
                            ]}
                        >
                            {hasNotification(String(id)) ? t.notificationSet : t.setNotification}
                        </Text>
                        <MaterialCommunityIcons name="snowflake" size={14} color="#87CEEB" style={{ opacity: 0.6 }} />
                    </Pressable>

                    {/* Category Badge */}
                    {category && (
                        <View style={styles.categoryBadge}>
                            <Ionicons name="film-outline" size={14} color="#e50914" />
                            <Text style={styles.categoryText}>{type}</Text>
                        </View>
                    )}

                    {/* Meta Info Row */}
                    <View style={styles.metaRow}>
                        {releaseYear && (
                            <View style={styles.metaItem}>
                                <Ionicons name="calendar-outline" size={14} color="#999" />
                                <Text style={styles.metaInfoText}>{releaseYear}</Text>
                            </View>
                        )}
                        {ageRestriction && <Text style={styles.age}>{ageRestriction}</Text>}
                        {type === 'MOVIE' && duration && (
                            <View style={styles.metaItem}>
                                <Ionicons name="time-outline" size={14} color="#999" />
                                <Text style={styles.metaInfoText}>{duration} min</Text>
                            </View>
                        )}
                        {type === 'TV_SERIES' && nrOfSeasonsPlanned && (
                            <View style={styles.metaItem}>
                                <Ionicons name="tv-outline" size={14} color="#999" />
                                <Text style={styles.metaInfoText}>{nrOfSeasonsPlanned} seasons</Text>
                            </View>
                        )}
                    </View>

                    {/* Genres Tags */}
                    {genres && genres.length > 0 && (
                        <View style={styles.genresSection}>
                            <Text style={styles.sectionLabel}>Genres</Text>
                            <View style={styles.genresContainer}>
                                {genres.map((genre: string, index: number) => (
                                    <View key={index} style={styles.genreTag}>
                                        <Text style={styles.genreText}>{genre}</Text>
                                    </View>
                                ))}
                            </View>
                        </View>
                    )}

                    {/* Description */}
                    <View style={styles.descriptionSection}>
                        <Text style={styles.sectionLabel}>Overview</Text>
                        <Text style={styles.description}>{description}</Text>
                    </View>

                    {/* Release Date Info */}
                    {releaseDate && (
                        <View style={styles.releaseSection}>
                            <View style={styles.releaseHeader}>
                                <Ionicons name="calendar" size={18} color="#FFD700" />
                                <Text style={styles.releaseSectionLabel}>Release Date</Text>
                            </View>
                            <Text style={styles.releaseDate}>{releaseDate}</Text>
                        </View>
                    )}

                    {/* Upcoming Note */}
                    <View style={styles.noteContainer}>
                        <Ionicons name="information-circle-outline" size={16} color="#FFD700" />
                        <Text style={styles.note}>{t.upcomingNote}</Text>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    contentContainer: {
        paddingHorizontal: 16,
        paddingTop: 20,
        paddingBottom: 16,
        backgroundColor: 'rgba(20, 50, 30, 0.05)',
    },
    titleSection: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 16,
        gap: 12,
    },
    title: {
        flex: 1,
        color: '#FFD700',
        fontSize: 24,
        fontWeight: '900',
        letterSpacing: 0.8,
        textShadowColor: 'rgba(255, 215, 0, 0.6)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 4,
    },
    comingSoonBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(20, 50, 30, 0.8)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        gap: 6,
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
    comingSoonText: {
        color: '#FFD700',
        fontSize: 12,
        fontWeight: '900',
        letterSpacing: 0.5,
    },
    categoryBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        backgroundColor: 'rgba(196, 30, 58, 0.2)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        gap: 6,
        marginBottom: 16,
        borderWidth: 1.5,
        borderColor: 'rgba(196, 30, 58, 0.5)',
    },
    categoryText: {
        color: '#c41e3a',
        fontSize: 13,
        fontWeight: '900',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 20,
        flexWrap: 'wrap',
    },
    metaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    metaInfoText: {
        color: '#ccc',
        fontSize: 14,
        fontWeight: '500',
    },
    age: {
        color: 'white',
        fontSize: 11,
        fontWeight: 'bold',
        paddingHorizontal: 8,
        paddingVertical: 4,
        backgroundColor: '#636363',
        borderRadius: 6,
    },
    genresSection: {
        marginBottom: 24,
    },
    sectionLabel: {
        color: '#FFD700',
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 12,
        letterSpacing: 0.5,
    },
    genresContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    genreTag: {
        backgroundColor: 'rgba(45, 122, 45, 0.2)',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1.5,
        borderColor: 'rgba(45, 122, 45, 0.5)',
        ...Platform.select({
            ios: {
                shadowColor: '#2d7a2d',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.3,
                shadowRadius: 4,
            },
            android: {
                elevation: 3,
            },
        }),
    },
    genreText: {
        color: '#c9d1c9',
        fontSize: 13,
        fontWeight: '700',
    },
    descriptionSection: {
        marginBottom: 24,
    },
    description: {
        color: '#ccc',
        fontSize: 15,
        lineHeight: 24,
    },
    releaseSection: {
        backgroundColor: 'rgba(45, 122, 45, 0.15)',
        padding: 16,
        borderRadius: 12,
        marginBottom: 20,
        borderWidth: 1.5,
        borderColor: 'rgba(255, 215, 0, 0.5)',
        ...Platform.select({
            ios: {
                shadowColor: '#FFD700',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.4,
                shadowRadius: 6,
            },
            android: {
                elevation: 4,
            },
        }),
    },
    releaseHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 8,
    },
    releaseSectionLabel: {
        color: '#FFD700',
        fontSize: 14,
        fontWeight: '900',
        letterSpacing: 0.5,
        textShadowColor: 'rgba(255, 215, 0, 0.4)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 2,
    },
    releaseDate: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
        marginLeft: 26,
    },
    noteContainer: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        backgroundColor: 'rgba(45, 122, 45, 0.1)',
        padding: 12,
        borderRadius: 10,
        gap: 10,
        borderLeftWidth: 3,
        borderLeftColor: '#FFD700',
    },
    note: {
        flex: 1,
        color: '#c9d1c9',
        fontStyle: 'italic',
        fontSize: 13,
        lineHeight: 20,
    },
    notificationButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(135, 206, 235, 0.15)',
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderRadius: 12,
        gap: 10,
        marginBottom: 20,
        borderWidth: 2,
        borderColor: 'rgba(135, 206, 235, 0.4)',
        ...Platform.select({
            ios: {
                shadowColor: '#87CEEB',
                shadowOffset: { width: 0, height: 3 },
                shadowOpacity: 0.5,
                shadowRadius: 6,
            },
            android: {
                elevation: 5,
            },
        }),
    },
    notificationButtonActive: {
        backgroundColor: 'rgba(255, 215, 0, 0.2)',
        borderColor: 'rgba(255, 215, 0, 0.7)',
    },
    notificationButtonText: {
        color: '#87CEEB',
        fontSize: 16,
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    notificationButtonTextActive: {
        color: '#FFD700',
    },
});
