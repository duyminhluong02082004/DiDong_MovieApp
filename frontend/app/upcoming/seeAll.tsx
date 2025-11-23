import { useLanguageStore } from '@/store/useLanguageStore';
import { getGenreTranslation } from '@/utils/categoryMapper';
import { getMediaTitle, getMediaDescription } from '@/utils/mediaTranslationHelpers';
import { getSectionTitle } from '@/utils/sectionTitleMapper';
import { translations } from '@/utils/translations';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Link, router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { Dimensions, FlatList, Image, Platform, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import ChristmasSnowfall from '../components/ChristmasSnowfall';

const normalize = (arr: any[]) =>
    arr.map((it) => ({
        id: String(it?._id ?? ''),
        image: String(it?.thumbnail ?? ''),
        type: it?.type === 'TV_SERIES' ? 'TV_SERIES' : 'MOVIE',
        genres: it?.genres || [],
        description: it?.description || '',
        releaseYear: it?.releaseYear || '',
        ageRestriction: it?.ageRestriction || '',
        title: it?.title || 'No Title',
        releaseDate: it?.releaseDate || '',
        duration: it?.duration || undefined,
    }));

export default function SeeAllScreen() {
    const params = useLocalSearchParams();
    const { language } = useLanguageStore();
    const t = translations[language];

    const filterText = params.filterText as string;
    const selectedGenre = params.selectedGenre as string;
    const mediaSections = params.mediaSections ? JSON.parse(params.mediaSections as string) : [];

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;
    const totalPages = Math.ceil(mediaSections.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentItems = normalize(mediaSections).slice(startIndex, endIndex);

    const getSectionTitleText = () => {
        if (filterText === 'Genres' && selectedGenre) {
            return getGenreTranslation(selectedGenre, language);
        } else if (filterText === 'Movies') {
            return t.moviesSectionTitle;
        } else if (filterText === 'TV Shows') {
            return t.tvSeriesSectionTitle;
        } else {
            return getSectionTitle(filterText, language);
        }
    };

    const goToPreviousPage = () => {
        if (currentPage > 1) {
            setCurrentPage(currentPage - 1);
        }
    };

    const goToNextPage = () => {
        if (currentPage < totalPages) {
            setCurrentPage(currentPage + 1);
        }
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <ChristmasSnowfall />
            <View style={styles.container}>
                {/* Header */}
                <View style={styles.header}>
                    <View style={styles.headerTop}>
                        <Pressable onPress={() => router.back()} style={styles.backButton}>
                            <Ionicons name="arrow-back" size={24} color="#FFD700" />
                        </Pressable>
                        <View style={styles.titleWrapper}>
                            <MaterialCommunityIcons name="star" size={18} color="#FFD700" />
                            <Text style={styles.title}>{getSectionTitleText()}</Text>
                            <MaterialCommunityIcons name="star" size={18} color="#FFD700" />
                        </View>
                        <View style={{ width: 40 }} />
                    </View>
                </View>

                {/* List */}
                <FlatList
                    data={currentItems}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => {
                        // Translate title and description
                        const displayTitle = getMediaTitle(item.title, language);
                        const displayDescription = getMediaDescription(item.title, item.description, language);
                        const typeBadge = item.type === 'TV_SERIES' ? t.series : t.movies;

                        return (
                            <Link
                                href={{
                                    pathname: '/upcoming/[id]',
                                    params: { id: item.id },
                                }}
                                asChild
                            >
                                <Pressable style={styles.upcomingCard}>
                                    <View style={styles.posterContainer}>
                                        <Image source={{ uri: item.image }} style={styles.poster} resizeMode="cover" />
                                        {/* Release Date Badge */}
                                        {item.releaseDate && (
                                            <View style={styles.releaseBadge}>
                                                <Ionicons name="calendar-outline" size={14} color="#FFD700" />
                                                <Text style={styles.releaseBadgeText}>{item.releaseDate}</Text>
                                            </View>
                                        )}
                                        {/* Type Badge */}
                                        <View style={styles.typeBadge}>
                                            <Text style={styles.typeBadgeText}>{typeBadge}</Text>
                                        </View>
                                    </View>
                                    <View style={styles.contentContainer}>
                                        <Text style={styles.upcomingTitle} numberOfLines={2}>
                                            {displayTitle}
                                        </Text>

                                        {/* Meta Info Row */}
                                        <View style={styles.metaRow}>
                                            {item.releaseYear && (
                                                <View style={styles.metaItem}>
                                                    <Text style={styles.metaText}>{item.releaseYear}</Text>
                                                </View>
                                            )}
                                            {item.ageRestriction && (
                                                <View style={styles.ageRestrictionBadge}>
                                                    <Text style={styles.ageRestrictionText}>{item.ageRestriction}</Text>
                                                </View>
                                            )}
                                            {item.duration && (
                                                <View style={styles.metaItem}>
                                                    <Ionicons name="time-outline" size={12} color="#999" />
                                                    <Text style={styles.metaText}>{item.duration} min</Text>
                                                </View>
                                            )}
                                        </View>

                                        {/* Genres */}
                                        {item.genres && item.genres.length > 0 && (
                                            <View style={styles.genresContainer}>
                                                {item.genres.slice(0, 3).map((genre: string, index: number) => (
                                                    <View key={index} style={styles.genreTag}>
                                                        <Text style={styles.genreText}>{genre}</Text>
                                                    </View>
                                                ))}
                                            </View>
                                        )}

                                        {/* Description */}
                                        {displayDescription && (
                                            <Text style={styles.upcomingDescription} numberOfLines={3}>
                                                {displayDescription}
                                            </Text>
                                        )}

                                        {/* Coming Soon Label */}
                                        <View style={styles.comingSoonContainer}>
                                            <MaterialCommunityIcons name="snowflake" size={14} color="#87CEEB" />
                                            <Text style={styles.comingSoonText}>Coming Soon</Text>
                                            <MaterialCommunityIcons name="gift" size={14} color="#c41e3a" />
                                        </View>
                                    </View>
                                </Pressable>
                            </Link>
                        );
                    }}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                />

                {/* Pagination Controls */}
                {totalPages > 1 && (
                    <View style={styles.paginationContainer}>
                        <View style={styles.paginationControls}>
                            <Pressable
                                onPress={goToPreviousPage}
                                disabled={currentPage === 1}
                                style={[styles.pageButton, currentPage === 1 && styles.pageButtonDisabled]}
                            >
                                <Ionicons name="chevron-back" size={20} color={currentPage === 1 ? '#666' : 'white'} />
                                <Text
                                    style={[styles.pageButtonText, currentPage === 1 && styles.pageButtonTextDisabled]}
                                >
                                    Previous
                                </Text>
                            </Pressable>
                            <Text style={styles.pageInfo}>
                                Page {currentPage} of {totalPages}
                            </Text>
                            <Pressable
                                onPress={goToNextPage}
                                disabled={currentPage === totalPages}
                                style={[styles.pageButton, currentPage === totalPages && styles.pageButtonDisabled]}
                            >
                                <Text
                                    style={[
                                        styles.pageButtonText,
                                        currentPage === totalPages && styles.pageButtonTextDisabled,
                                    ]}
                                >
                                    Next
                                </Text>
                                <Ionicons
                                    name="chevron-forward"
                                    size={20}
                                    color={currentPage === totalPages ? '#666' : 'white'}
                                />
                            </Pressable>
                        </View>
                    </View>
                )}
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#0a0f0a',
    },
    container: {
        flex: 1,
        backgroundColor: '#0a0f0a',
    },
    header: {
        marginTop: Platform.OS === 'ios' ? 20 : 30,
        paddingHorizontal: 10,
        paddingTop: Platform.OS === 'ios' ? 20 : 20,
        paddingBottom: 20,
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
    headerTop: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    backButton: {
        padding: 10,
        borderRadius: 20,
        backgroundColor: 'rgba(45, 122, 45, 0.3)',
        borderWidth: 2,
        borderColor: 'rgba(255, 215, 0, 0.6)',
    },
    titleWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        flex: 1,
        justifyContent: 'center',
    },
    title: {
        color: '#FFD700',
        fontSize: Math.min(Dimensions.get('window').width * 0.05, 20),
        fontWeight: '900',
        letterSpacing: 0.8,
        textShadowColor: 'rgba(255, 215, 0, 0.6)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 4,
    },
    listContent: {
        paddingBottom: 20,
    },
    upcomingCard: {
        marginHorizontal: 16,
        marginVertical: 12,
        backgroundColor: 'rgba(20, 50, 30, 0.3)',
        borderRadius: 16,
        overflow: 'hidden',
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
    posterContainer: {
        position: 'relative',
        width: '100%',
        height: 240,
    },
    poster: {
        width: '100%',
        height: '100%',
    },
    releaseBadge: {
        position: 'absolute',
        top: 12,
        left: 12,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(20, 50, 30, 0.95)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        gap: 6,
        borderWidth: 1.5,
        borderColor: '#FFD700',
    },
    releaseBadgeText: {
        color: '#FFD700',
        fontSize: 12,
        fontWeight: '800',
        letterSpacing: 0.3,
    },
    typeBadge: {
        position: 'absolute',
        top: 12,
        right: 12,
        backgroundColor: 'rgba(196, 30, 58, 0.95)',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: '#FFD700',
    },
    typeBadgeText: {
        color: '#FFD700',
        fontSize: 10,
        fontWeight: '900',
        letterSpacing: 0.5,
    },
    contentContainer: {
        padding: 16,
    },
    upcomingTitle: {
        color: '#FFD700',
        fontSize: 20,
        fontWeight: '900',
        marginBottom: 12,
        letterSpacing: 0.5,
        textShadowColor: 'rgba(255, 215, 0, 0.5)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 3,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 12,
        flexWrap: 'wrap',
    },
    metaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    metaText: {
        color: '#999',
        fontSize: 13,
        fontWeight: '500',
    },
    ageRestrictionBadge: {
        backgroundColor: '#636363',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 4,
    },
    ageRestrictionText: {
        color: 'white',
        fontSize: 11,
        fontWeight: 'bold',
    },
    genresContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 12,
    },
    genreTag: {
        backgroundColor: 'rgba(45, 122, 45, 0.2)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        borderWidth: 1.5,
        borderColor: 'rgba(45, 122, 45, 0.5)',
    },
    genreText: {
        color: '#c9d1c9',
        fontSize: 12,
        fontWeight: '700',
    },
    upcomingDescription: {
        color: '#aaa',
        fontSize: 14,
        lineHeight: 20,
        marginBottom: 12,
    },
    comingSoonContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingTop: 12,
        borderTopWidth: 2,
        borderTopColor: 'rgba(45, 122, 45, 0.5)',
    },
    comingSoonText: {
        color: '#FFD700',
        fontSize: 14,
        fontWeight: '900',
        fontStyle: 'italic',
        letterSpacing: 0.5,
        textShadowColor: 'rgba(255, 215, 0, 0.4)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 2,
    },
    paginationContainer: {
        padding: 20,
        paddingBottom: 40,
        alignItems: 'center',
    },
    paginationControls: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        maxWidth: 300,
    },
    pageButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 15,
        backgroundColor: 'rgba(45, 122, 45, 0.3)',
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: 'rgba(255, 215, 0, 0.6)',
    },
    pageButtonDisabled: {
        backgroundColor: 'rgba(45, 122, 45, 0.1)',
        borderColor: 'rgba(255, 215, 0, 0.2)',
        opacity: 0.5,
    },
    pageButtonText: {
        color: '#FFD700',
        fontSize: 14,
        fontWeight: '800',
        marginHorizontal: 5,
        letterSpacing: 0.3,
    },
    pageButtonTextDisabled: {
        color: '#666',
    },
    pageInfo: {
        color: '#FFD700',
        fontSize: 14,
        fontWeight: '800',
        letterSpacing: 0.3,
    },
});
