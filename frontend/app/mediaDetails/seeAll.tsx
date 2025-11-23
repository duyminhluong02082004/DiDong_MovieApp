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
            {/* Christmas Snowfall Effect */}
            <ChristmasSnowfall />

            <View style={styles.container}>
                {/* Header */}
                <View style={styles.header}>
                    <View style={styles.headerTop}>
                        <Pressable onPress={() => router.back()} style={styles.backButton}>
                            <Ionicons name="arrow-back" size={24} color="#FFD700" />
                        </Pressable>
                        <View style={styles.titleContainer}>
                            <MaterialCommunityIcons name="star" size={20} color="#FFD700" style={{ marginRight: 8 }} />
                            <Text style={styles.title}>{getSectionTitleText()}</Text>
                            <MaterialCommunityIcons name="star" size={20} color="#FFD700" style={{ marginLeft: 8 }} />
                        </View>
                        <View style={{ width: 40 }} />
                    </View>
                </View>

                {/* List */}
                <FlatList
                    data={currentItems}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => {
                        // Translate title
                        const displayTitle = getMediaTitle(item.title, language);
                        const typeBadge = item.type === 'TV_SERIES' ? t.series : t.movies;

                        return (
                            <Link
                                href={{
                                    pathname: '/mediaDetails/[id]',
                                    params: { id: item.id },
                                }}
                                asChild
                            >
                                <Pressable style={styles.itemContainer}>
                                    <View style={styles.itemRow}>
                                        <View style={styles.imageContainer}>
                                            <Image
                                                source={{ uri: item.image }}
                                                style={styles.itemImage}
                                                resizeMode="cover"
                                            />
                                            <View style={styles.typeBadge}>
                                                <MaterialCommunityIcons
                                                    name={item.type === 'TV_SERIES' ? 'television' : 'movie-open'}
                                                    size={12}
                                                    color="#FFD700"
                                                />
                                                <Text style={styles.typeBadgeText}>{typeBadge}</Text>
                                            </View>
                                        </View>
                                        <View style={styles.itemDetails}>
                                            <View style={styles.titleRow}>
                                                <MaterialCommunityIcons
                                                    name="filmstrip"
                                                    size={16}
                                                    color="#FFD700"
                                                    style={{ marginRight: 6 }}
                                                />
                                                <Text style={styles.itemTitle}>{displayTitle}</Text>
                                            </View>
                                        {item.genres && item.genres.length > 0 && (
                                            <View style={styles.infoRow}>
                                                <MaterialCommunityIcons
                                                    name="tag-multiple"
                                                    size={14}
                                                    color="#2d7a2d"
                                                    style={{ marginRight: 6 }}
                                                />
                                                <Text style={styles.itemGenres}>{item.genres.join(', ')}</Text>
                                            </View>
                                        )}
                                        {item.releaseYear && (
                                            <View style={styles.infoRow}>
                                                <MaterialCommunityIcons
                                                    name="calendar"
                                                    size={14}
                                                    color="#2d7a2d"
                                                    style={{ marginRight: 6 }}
                                                />
                                                <Text style={styles.itemYear}>{item.releaseYear}</Text>
                                            </View>
                                        )}
                                        {item.ageRestriction && (
                                            <View style={styles.infoRow}>
                                                <MaterialCommunityIcons
                                                    name="account-clock"
                                                    size={14}
                                                    color="#c41e3a"
                                                    style={{ marginRight: 6 }}
                                                />
                                                <Text style={styles.itemAge}>{item.ageRestriction}</Text>
                                            </View>
                                        )}
                                        {item.description && (
                                            <Text style={styles.itemDescription} numberOfLines={2}>
                                                {getMediaDescription(item.title, item.description, language)}
                                            </Text>
                                        )}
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
    },
    container: {
        flex: 1,
        backgroundColor: '#0a0a0f',
    },
    header: {
        marginTop: Platform.OS === 'ios' ? 20 : 30,
        paddingHorizontal: 16,
        paddingTop: Platform.OS === 'ios' ? 20 : 20,
        paddingBottom: 20,
        backgroundColor: 'rgba(15, 25, 15, 0.98)',
        borderBottomWidth: 2,
        borderBottomColor: 'rgba(45, 122, 45, 0.5)',
        ...Platform.select({
            ios: {
                shadowColor: '#2d7a2d',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.4,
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
        borderRadius: 24,
        backgroundColor: 'rgba(45, 122, 45, 0.2)',
        borderWidth: 1,
        borderColor: 'rgba(45, 122, 45, 0.4)',
        ...Platform.select({
            ios: {
                shadowColor: '#2d7a2d',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.3,
                shadowRadius: 4,
            },
            android: {
                elevation: 4,
            },
        }),
    },
    titleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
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
    listContent: {},
    itemContainer: {
        margin: 12,
        backgroundColor: 'rgba(45, 122, 45, 0.08)',
        borderRadius: 16,
        padding: 14,
        borderWidth: 1.5,
        borderColor: 'rgba(45, 122, 45, 0.3)',
        ...Platform.select({
            ios: {
                shadowColor: '#2d7a2d',
                shadowOffset: { width: 0, height: 3 },
                shadowOpacity: 0.3,
                shadowRadius: 6,
            },
            android: {
                elevation: 5,
            },
        }),
    },
    itemRow: {
        flexDirection: 'row',
    },
    imageContainer: {
        position: 'relative',
    },
    itemImage: {
        width: 90,
        height: 130,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: 'rgba(255, 215, 0, 0.4)',
    },
    typeBadge: {
        position: 'absolute',
        bottom: 6,
        left: 6,
        right: 6,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(196, 30, 58, 1)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        gap: 4,
        borderWidth: 1,
        borderColor: '#FFD700',
    },
    typeBadgeText: {
        color: '#FFD700',
        fontSize: 10,
        fontWeight: '900',
        letterSpacing: 0.5,
    },
    itemDetails: {
        flex: 1,
        marginLeft: 14,
        justifyContent: 'space-between',
    },
    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    itemTitle: {
        flex: 1,
        color: '#FFD700',
        fontSize: 17,
        fontWeight: '800',
        letterSpacing: 0.3,
        lineHeight: 22,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 6,
    },
    itemGenres: {
        flex: 1,
        color: 'rgba(255, 255, 255, 0.85)',
        fontSize: 13,
        fontWeight: '600',
    },
    itemYear: {
        color: 'rgba(255, 255, 255, 0.85)',
        fontSize: 13,
        fontWeight: '600',
    },
    itemAge: {
        color: 'rgba(255, 255, 255, 0.85)',
        fontSize: 13,
        fontWeight: '600',
    },
    itemDescription: {
        color: 'rgba(255, 255, 255, 0.6)',
        fontSize: 13,
        lineHeight: 18,
        marginTop: 6,
        fontWeight: '500',
    },
    paginationContainer: {
        padding: 20,
        paddingBottom: 40,
        alignItems: 'center',
        backgroundColor: 'rgba(45, 122, 45, 0.05)',
        borderTopWidth: 2,
        borderTopColor: 'rgba(45, 122, 45, 0.3)',
    },
    paginationControls: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        maxWidth: 340,
    },
    pageButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 18,
        backgroundColor: 'rgba(45, 122, 45, 0.2)',
        borderRadius: 20,
        borderWidth: 1.5,
        borderColor: 'rgba(45, 122, 45, 0.4)',
        ...Platform.select({
            ios: {
                shadowColor: '#2d7a2d',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.3,
                shadowRadius: 4,
            },
            android: {
                elevation: 4,
            },
        }),
    },
    pageButtonDisabled: {
        backgroundColor: 'rgba(255, 255, 255, 0.03)',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        opacity: 0.5,
    },
    pageButtonText: {
        color: '#FFD700',
        fontSize: 15,
        fontWeight: '800',
        marginHorizontal: 6,
        letterSpacing: 0.5,
    },
    pageButtonTextDisabled: {
        color: '#666',
    },
    pageInfo: {
        color: '#FFD700',
        fontSize: 15,
        fontWeight: '800',
        letterSpacing: 0.3,
        textShadowColor: 'rgba(255, 215, 0, 0.4)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 2,
    },
});
