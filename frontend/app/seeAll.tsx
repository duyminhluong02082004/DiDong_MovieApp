import { useLanguageStore } from '@/store/useLanguageStore';
import { getGenreTranslation } from '@/utils/categoryMapper';
import { getSectionTitle } from '@/utils/sectionTitleMapper';
import { translations } from '@/utils/translations';
import { Ionicons } from '@expo/vector-icons';
import { Link, router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { Dimensions, FlatList, Image, Platform, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';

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
            <View style={styles.container}>
                {/* Header */}
                <View style={styles.header}>
                    <View style={styles.headerTop}>
                        <Pressable onPress={() => router.back()} style={styles.backButton}>
                            <Ionicons name="arrow-back" size={24} color="white" />
                        </Pressable>
                        <Text style={styles.title}>{getSectionTitleText()}</Text>
                        <View style={{ width: 40 }} />
                    </View>
                </View>

                {/* List */}
                <FlatList
                    data={currentItems}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                        <Link
                            href={{
                                pathname: '/mediaDetails/[id]',
                                params: { id: item.id },
                            }}
                            asChild
                        >
                            <Pressable style={styles.itemContainer}>
                                <View style={styles.itemRow}>
                                    <Image source={{ uri: item.image }} style={styles.itemImage} resizeMode="cover" />
                                    <View style={styles.itemDetails}>
                                        <Text style={styles.itemTitle}>{item.title || 'No Title'}</Text>
                                        <Text style={styles.itemType}>
                                            {item.type === 'TV_SERIES' ? 'Series' : 'Movie'}
                                        </Text>
                                        {item.genres && item.genres.length > 0 && (
                                            <Text style={styles.itemGenres}>Genres: {item.genres.join(', ')}</Text>
                                        )}
                                        {item.releaseYear && (
                                            <Text style={styles.itemYear}>Year: {item.releaseYear}</Text>
                                        )}
                                        {item.ageRestriction && (
                                            <Text style={styles.itemAge}>Age: {item.ageRestriction}</Text>
                                        )}
                                        {item.description && (
                                            <Text style={styles.itemDescription} numberOfLines={2}>
                                                {item.description}
                                            </Text>
                                        )}
                                    </View>
                                </View>
                            </Pressable>
                        </Link>
                    )}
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
        backgroundColor: '#0f0f23',
    },
    header: {
        marginTop: Platform.OS === 'ios' ? 20 : 30,
        paddingHorizontal: 10,
        paddingTop: Platform.OS === 'ios' ? 20 : 20,
        paddingBottom: 20,
        backgroundColor: 'rgba(15, 15, 35, 0.95)',
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.1)',
        ...Platform.select({
            ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.25,
                shadowRadius: 3.84,
            },
            android: {
                elevation: 5,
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
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
    },
    title: {
        color: 'white',
        fontSize: Math.min(Dimensions.get('window').width * 0.05, 20),
        fontWeight: 'bold',
        flex: 1,
        textAlign: 'center',
    },
    listContent: {},
    itemContainer: {
        margin: 10,
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: 10,
        padding: 10,
    },
    itemRow: {
        flexDirection: 'row',
    },
    itemImage: {
        width: 80,
        height: 120,
        borderRadius: 8,
    },
    itemDetails: {
        flex: 1,
        marginLeft: 10,
    },
    itemTitle: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    itemType: {
        color: '#e50914',
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 2,
    },
    itemGenres: {
        color: '#ccc',
        fontSize: 12,
        marginBottom: 2,
    },
    itemYear: {
        color: '#ccc',
        fontSize: 12,
        marginBottom: 2,
    },
    itemAge: {
        color: '#ccc',
        fontSize: 12,
        marginBottom: 4,
    },
    itemDescription: {
        color: '#888',
        fontSize: 12,
        lineHeight: 16,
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
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: 8,
    },
    pageButtonDisabled: {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        opacity: 0.5,
    },
    pageButtonText: {
        color: 'white',
        fontSize: 14,
        fontWeight: '600',
        marginHorizontal: 5,
    },
    pageButtonTextDisabled: {
        color: '#666',
    },
    pageInfo: {
        color: '#ccc',
        fontSize: 14,
        fontWeight: '600',
    },
});
