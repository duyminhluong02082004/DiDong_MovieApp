import { useAuthStore } from '@/store/useAuthStore';
import { useLanguageStore } from '@/store/useLanguageStore';
import { useMediaStore } from '@/store/useMediaStore';
import { IMedia } from '@/types/backend';
import { getAllGenres, getGenreTranslation } from '@/utils/categoryMapper';
import { translations } from '@/utils/translations';
import { Ionicons } from '@expo/vector-icons';
import Feather from '@expo/vector-icons/Feather';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    Modal,
    Platform,
    Pressable,
    RefreshControl,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import ChristmasDecoration from '../components/ChristmasDecoration';
import ChristmasSnowfall from '../components/ChristmasSnowfall';
import ContinueWatchingList from '../components/ContinueWatchingList';
import SectionMediaList from '../components/SectionMediaList';

export default function HomeScreen() {
    const { medias, getAllMedia, isLoading } = useMediaStore();
    const { user, checkAuth } = useAuthStore();
    const { language } = useLanguageStore();
    const t = translations[language];
    const genresList = getAllGenres(language);

    const [filterText, setFilterText] = useState<string>('All');
    const [selectedGenre, setSelectedGenre] = useState<string>('');
    const [showGenreModal, setShowGenreModal] = useState(false);

    const [page, setPage] = useState<number>(1);
    const [limit, setLimit] = useState<number>(1000);
    const [mediaSections, setMediaSections] = useState<any[]>([]);

    // Pull to refresh
    const [refreshing, setRefreshing] = useState(false);
    const [historyRefreshTrigger, setHistoryRefreshTrigger] = useState(0);

    useEffect(() => {
        checkAuth();
    }, []);

    // Force refresh history khi quay lại home screen
    useFocusEffect(
        useCallback(() => {
            setHistoryRefreshTrigger((prev) => prev + 1);
        }, []),
    );

    useEffect(() => {
        const runFilter = async () => {
            await getAllMedia(
                page,
                limit,
                filterText === 'Movies' ? 'MOVIE' : filterText === 'TV Shows' ? 'TV_SERIES' : undefined,
                filterText === 'Genres' ? selectedGenre : undefined,
            );
        };

        runFilter();
    }, [filterText, selectedGenre, page, limit]);

    useEffect(() => {
        if (filterText === 'All') {
            const grouped = medias.reduce((acc: Record<string, IMedia[]>, item) => {
                const cat = item.category || 'Others';
                if (!acc[cat]) acc[cat] = [];
                acc[cat].push(item);
                return acc;
            }, {});

            const sections = Object.entries(grouped).map(([id, data]) => ({ id, title: id, data }));
            setMediaSections(sections);
        } else {
            setMediaSections([{ id: 'filtered', title: selectedGenre || filterText, data: medias }]);
        }
    }, [medias, filterText, selectedGenre]);

    const handleFilterPress = (text: string) => {
        if (text === 'Genres') {
            setShowGenreModal(true);
        } else {
            setFilterText(text);
            setSelectedGenre('');
        }
    };

    const handleGenreSelect = (genre: string) => {
        setSelectedGenre(genre);
        setFilterText('Genres');
        setShowGenreModal(false);
    };

    const onRefresh = async () => {
        setRefreshing(true);
        try {
            // Refetch media
            await getAllMedia(
                page,
                limit,
                filterText === 'Movies' ? 'MOVIE' : filterText === 'TV Shows' ? 'TV_SERIES' : undefined,
                filterText === 'Genres' ? selectedGenre : undefined,
            );
            // Trigger history refresh
            setHistoryRefreshTrigger((prev) => prev + 1);
        } catch (error) {
            console.error('Error refreshing:', error);
        } finally {
            setRefreshing(false);
        }
    };

    return (
        <SafeAreaView style={{ flex: 1 }}>
            {/* Christmas Effects */}
            <ChristmasSnowfall />
            <ChristmasDecoration />

            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <View style={styles.titleContainer}>
                        <MaterialCommunityIcons name="pine-tree" size={20} color="#2d7a2d" style={{ marginRight: 6 }} />
                        <Text style={styles.title}>{user?.username || 'Welcome back'}</Text>
                        <MaterialCommunityIcons name="snowflake" size={16} color="#87CEEB" style={{ marginLeft: 6 }} />
                    </View>
                    <Feather name="search" size={22} color="white" />
                </View>
                <Text style={styles.subtitle}>{t.discoverSubtitle}</Text>

                {/* Filter buttons */}
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.filterContainer}
                >
                    {[
                        { key: 'All', label: t.all, icon: 'grid' },
                        { key: 'TV Shows', label: t.tvShows, icon: 'tv' },
                        { key: 'Movies', label: t.movies, icon: 'film' },
                        {
                            key: 'Genres',
                            label: selectedGenre ? getGenreTranslation(selectedGenre, language) : t.genres,
                            icon: 'menu',
                        },
                    ].map(({ key, label, icon }) => (
                        <Pressable
                            key={key}
                            style={[styles.filterButton, filterText === key && styles.filterButtonActive]}
                            onPress={() => handleFilterPress(key)}
                        >
                            <Ionicons
                                name={icon as any}
                                size={16}
                                color={filterText === key ? '#e50914' : '#ccc'}
                                style={styles.filterIcon}
                            />
                            <Text style={[styles.filterText, filterText === key && styles.filterTextActive]}>
                                {label}
                            </Text>
                        </Pressable>
                    ))}
                </ScrollView>
            </View>

            {/* Category Selection Modal */}
            <Modal
                visible={showGenreModal}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setShowGenreModal(false)}
            >
                <Pressable style={styles.modalOverlay} onPress={() => setShowGenreModal(false)}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>{t.genres}</Text>
                            <Pressable onPress={() => setShowGenreModal(false)}>
                                <Ionicons name="close" size={24} color="#fff" />
                            </Pressable>
                        </View>
                        <ScrollView style={styles.categoryList}>
                            {genresList.map((genre) => (
                                <Pressable
                                    key={genre.key}
                                    style={[
                                        styles.categoryItem,
                                        selectedGenre === genre.key && styles.categoryItemActive,
                                    ]}
                                    onPress={() => handleGenreSelect(genre.key)}
                                >
                                    <Text
                                        style={[
                                            styles.categoryText,
                                            selectedGenre === genre.key && styles.categoryTextActive,
                                        ]}
                                    >
                                        {genre.label}
                                    </Text>
                                    {selectedGenre === genre.key && (
                                        <Ionicons name="checkmark" size={20} color="#e50914" />
                                    )}
                                </Pressable>
                            ))}
                        </ScrollView>
                    </View>
                </Pressable>
            </Modal>

            <ScrollView
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor="#e50914"
                        colors={['#e50914']}
                    />
                }
            >
                {isLoading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="#e50914" />
                        <Text style={styles.loadingText}>Loading...</Text>
                    </View>
                ) : (
                    <>
                        {/* Your Next Watch - Chỉ hiển thị phim đang xem khi không lọc */}
                        {filterText === 'All' && <ContinueWatchingList refresh={historyRefreshTrigger} />}

                        {(filterText === 'Movies' ||
                            filterText === 'TV Shows' ||
                            (filterText === 'Genres' && selectedGenre)) && (
                            <SectionMediaList
                                filterText={filterText}
                                selectedGenre={selectedGenre}
                                mediaSections={medias}
                            />
                        )}

                        {filterText === 'All' &&
                            mediaSections.map((section, index) => (
                                <SectionMediaList key={index} filterText={section.title} mediaSections={section.data} />
                            ))}

                        {/* Hiển thị thông báo khi không có kết quả */}
                        {mediaSections.length === 0 && (
                            <View style={styles.emptyState}>
                                <Ionicons name="search" size={64} color="#666" style={styles.emptyIcon} />
                                <Text style={styles.emptyTitle}>No movies found</Text>
                                <Text style={styles.emptySubtitle}>
                                    Try adjusting your filters or search for something else
                                </Text>
                            </View>
                        )}
                    </>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#0f0f23',
    },
    container: {
        flex: 1,
        backgroundColor: 'linear-gradient(135deg, #0f0f23 0%, #1a1a2e 100%)',
    },
    // ── Header ───────────────────────────────────────────────────────
    header: {
        paddingHorizontal: 10,
        paddingTop: Platform.OS === 'ios' ? 20 : 16,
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
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    welcomeSection: {
        flex: 1,
    },
    titleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    title: {
        color: 'white',
        fontSize: Math.min(Dimensions.get('window').width * 0.06, 24),
        fontWeight: 'bold',
        marginBottom: 4,
    },
    subtitle: {
        color: '#ccc',
        fontSize: 14,
        opacity: 0.8,
    },
    searchButton: {
        padding: 10,
        borderRadius: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
    },

    // ── Filter ───────────────────────────────────────────────────────
    filterContainer: {
        paddingVertical: 8,
        gap: 12,
    },
    filterButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 25,
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.15)',
        marginRight: 8,
        ...Platform.select({
            ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.1,
                shadowRadius: 2,
            },
            android: {
                elevation: 2,
            },
        }),
    },
    filterButtonActive: {
        backgroundColor: 'rgba(229, 9, 20, 0.1)',
        borderColor: '#e50914',
        ...Platform.select({
            ios: {
                shadowColor: '#e50914',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.3,
                shadowRadius: 4,
            },
            android: {
                elevation: 4,
            },
        }),
    },
    filterIcon: {
        marginRight: 6,
    },
    filterText: {
        color: '#ccc',
        fontSize: 14,
        fontWeight: '600',
    },
    filterTextActive: {
        borderColor: '#2d7a2d', // Christmas green
        backgroundColor: 'rgba(45, 122, 45, 0.2)',
        color: '#FFD700', // Gold color
    },

    // ── Section title ───────────────────────────────────────────────
    sectionTitle: {
        fontSize: 18,
        color: '#FFD700', // Gold color for Christmas
        fontWeight: '700',
        paddingVertical: 12,
        paddingHorizontal: 10,
    },

    // ── Poster (Movie / Series) ─────────────────────────────────────
    posterWrap: {
        width: Math.min(Dimensions.get('window').width * 0.28, 130),
        height: Math.min(Dimensions.get('window').width * 0.4, 190),
        borderRadius: 12,
        overflow: 'hidden',
        position: 'relative',
        ...Platform.select({
            ios: {
                shadowColor: '#000',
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

    // ── Badge (Series / Movie) ─────────────────────────────────────
    badge: {
        position: 'absolute',
        bottom: 8,
        left: 8,
        backgroundColor: 'rgba(0,0,0,0.7)',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
    },
    badgeText: {
        color: 'white',
        fontSize: 11,
        fontWeight: 'bold',
    },

    // ── Progress bar (từ code 1) ───────────────────────────────────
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

    // ── Category Modal ──────────────────────────────────────────────
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.85)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        backgroundColor: '#1a1a1a',
        borderRadius: 20,
        width: '85%',
        maxHeight: '70%',
        padding: 24,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
        ...Platform.select({
            ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 10 },
                shadowOpacity: 0.5,
                shadowRadius: 20,
            },
            android: {
                elevation: 10,
            },
        }),
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#333',
    },
    modalTitle: {
        color: '#fff',
        fontSize: 22,
        fontWeight: 'bold',
    },
    categoryList: {
        maxHeight: 350,
    },
    categoryItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 18,
        marginVertical: 6,
        borderRadius: 12,
        backgroundColor: '#2a2a2a',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
    },
    categoryItemActive: {
        backgroundColor: '#1a3a1a', // Dark green
        borderWidth: 1,
        borderColor: '#2d7a2d', // Christmas green
    },
    categoryText: {
        color: '#ccc',
        fontSize: 16,
        fontWeight: '500',
    },
    categoryTextActive: {
        color: '#FFD700', // Gold
        fontWeight: 'bold',
    },

    // ── Empty State ──────────────────────────────────────────────────
    emptyState: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 60,
        paddingHorizontal: 40,
    },
    emptyIcon: {
        marginBottom: 20,
        opacity: 0.6,
    },
    emptyTitle: {
        color: '#ccc',
        fontSize: 20,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 8,
    },
    emptySubtitle: {
        color: '#888',
        fontSize: 14,
        textAlign: 'center',
        lineHeight: 20,
        opacity: 0.8,
    },

    // ── Loading ──────────────────────────────────────────────────────
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 60,
    },
    loadingText: {
        color: '#ccc',
        fontSize: 16,
        marginTop: 16,
    },
});
