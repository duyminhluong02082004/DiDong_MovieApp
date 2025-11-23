import { useAuthStore } from '@/store/useAuthStore';
import { useLanguageStore } from '@/store/useLanguageStore';
import { useMediaStore } from '@/store/useMediaStore';
import { useNotificationStore } from '@/store/useNotificationStore';
import { IMedia } from '@/types/backend';
import { getAllGenres, getGenreTranslation } from '@/utils/categoryMapper';
import { translations } from '@/utils/translations';
import { Ionicons } from '@expo/vector-icons';
import Feather from '@expo/vector-icons/Feather';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    Image,
    Modal,
    Platform,
    Pressable,
    RefreshControl,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import ChristmasDecoration from '../components/ChristmasDecoration';
import ChristmasSnowfall from '../components/ChristmasSnowfall';
import ContinueWatchingList from '../components/ContinueWatchingList';
import NotificationModal from '../components/NotificationModal';
import SectionMediaList from '../components/SectionMediaList';

export default function HomeScreen() {
    const { medias, getAllMedia, isLoading } = useMediaStore();
    const { user, checkAuth } = useAuthStore();
    const { language } = useLanguageStore();
    const { notifications } = useNotificationStore();
    const t = translations[language];
    const genresList = getAllGenres(language);

    const [filterText, setFilterText] = useState<string>('All');
    const [selectedGenre, setSelectedGenre] = useState<string>('');
    const [showGenreModal, setShowGenreModal] = useState(false);
    const [showSearchModal, setShowSearchModal] = useState(false);
    const [showNotificationModal, setShowNotificationModal] = useState(false);
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [searchResults, setSearchResults] = useState<IMedia[]>([]);
    const [searchSuggestions, setSearchSuggestions] = useState<IMedia[]>([]);
    const [searchHistory, setSearchHistory] = useState<string[]>([]);
    const [hasSearched, setHasSearched] = useState<boolean>(false);

    const [page, setPage] = useState<number>(1);
    const [limit, setLimit] = useState<number>(1000);
    const [mediaSections, setMediaSections] = useState<any[]>([]);

    // Pull to refresh
    const [refreshing, setRefreshing] = useState(false);
    const [historyRefreshTrigger, setHistoryRefreshTrigger] = useState(0);

    useEffect(() => {
        checkAuth();
        loadSearchHistory();
    }, []);

    useEffect(() => {
        loadSearchHistory();
    }, [user]);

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

    // Load search history from AsyncStorage
    const loadSearchHistory = async () => {
        try {
            if (!user?.id) {
                setSearchHistory([]);
                return;
            }
            const history = await AsyncStorage.getItem(`@search_history_${user.id}`);
            if (history) {
                setSearchHistory(JSON.parse(history));
            } else {
                setSearchHistory([]);
            }
        } catch (error) {
            console.error('Error loading search history:', error);
            setSearchHistory([]);
        }
    };

    // Save search to history
    const saveSearchToHistory = async (query: string) => {
        try {
            if (!user?.id) return;

            const trimmedQuery = query.trim();
            if (trimmedQuery === '') return;

            // Remove duplicates and add to front
            const newHistory = [trimmedQuery, ...searchHistory.filter((item) => item !== trimmedQuery)].slice(0, 10); // Keep max 10 items
            setSearchHistory(newHistory);
            await AsyncStorage.setItem(`@search_history_${user.id}`, JSON.stringify(newHistory));
        } catch (error) {
            console.error('Error saving search history:', error);
        }
    };

    // Clear search history
    const clearSearchHistory = async () => {
        try {
            if (!user?.id) return;

            setSearchHistory([]);
            await AsyncStorage.removeItem(`@search_history_${user.id}`);
        } catch (error) {
            console.error('Error clearing search history:', error);
        }
    };

    // Remove single history item
    const removeHistoryItem = async (query: string) => {
        try {
            if (!user?.id) return;

            const newHistory = searchHistory.filter((item) => item !== query);
            setSearchHistory(newHistory);
            await AsyncStorage.setItem(`@search_history_${user.id}`, JSON.stringify(newHistory));
        } catch (error) {
            console.error('Error removing history item:', error);
        }
    };

    const handleSearch = async (query: string) => {
        if (query.trim() === '') {
            setSearchResults([]);
            setHasSearched(false);
            return;
        }

        await getAllMedia(1, 1000);
        const filtered = medias.filter((media) => media.title.toLowerCase().includes(query.toLowerCase()));
        setSearchResults(filtered);
        setHasSearched(true);

        await saveSearchToHistory(query);
    };

    // Handle text input change (no search yet)
    const handleSearchInputChange = (text: string) => {
        setSearchQuery(text);
        if (text.trim() === '') {
            setHasSearched(false);
            setSearchSuggestions([]);
        } else {
            // Show suggestions as user types
            const suggestions = medias
                .filter((media) => media.title.toLowerCase().includes(text.toLowerCase()))
                .slice(0, 5); // Limit to 5 suggestions
            setSearchSuggestions(suggestions);
        }
    };

    // Execute search when user presses search button
    const executeSearch = () => {
        if (searchQuery.trim() !== '') {
            handleSearch(searchQuery);
        }
    };

    // Handle pressing Enter key
    const handleSearchSubmit = () => {
        executeSearch();
    };

    // Clear search input and results
    const clearSearch = () => {
        setSearchQuery('');
        setSearchResults([]);
        setSearchSuggestions([]);
        setHasSearched(false);
    };

    // Handle clicking on history item
    const handleHistoryItemClick = (query: string) => {
        setSearchQuery(query);
        setSearchSuggestions([]);
        handleSearch(query);
    };

    // Handle clicking on suggestion
    const handleSuggestionClick = (media: IMedia) => {
        setSearchQuery(media.title);
        setSearchSuggestions([]);
        handleSearch(media.title);
    };

    const openSearchModal = () => {
        setShowSearchModal(true);
        setSearchQuery('');
        setSearchResults([]);
        setSearchSuggestions([]);
        setHasSearched(false);
        loadSearchHistory();
    };

    const closeSearchModal = () => {
        setShowSearchModal(false);
        setSearchQuery('');
        setSearchResults([]);
        setSearchSuggestions([]);
        setHasSearched(false);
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
            <ChristmasDecoration
                onBellPress={() => setShowNotificationModal(true)}
                bellBadgeCount={notifications.length}
            />

            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <View style={styles.titleContainer}>
                        <MaterialCommunityIcons name="pine-tree" size={20} color="#2d7a2d" style={{ marginRight: 6 }} />
                        <Text style={styles.title}>
                            {user?.username || (language === 'vi' ? 'Chào mừng trở lại' : 'Welcome back')}
                        </Text>
                        <MaterialCommunityIcons name="snowflake" size={16} color="#87CEEB" style={{ marginLeft: 6 }} />
                    </View>
                    <Pressable onPress={openSearchModal} style={styles.searchButton}>
                        <Feather name="search" size={22} color="white" />
                    </Pressable>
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
                            <View style={styles.modalTitleRow}>
                                <MaterialCommunityIcons
                                    name="pine-tree"
                                    size={24}
                                    color="#2d7a2d"
                                    style={{ marginRight: 10 }}
                                />
                                <Text style={styles.modalTitle}>{t.genres}</Text>
                                <MaterialCommunityIcons
                                    name="gift"
                                    size={22}
                                    color="#c41e3a"
                                    style={{ marginLeft: 10 }}
                                />
                            </View>
                            <Pressable onPress={() => setShowGenreModal(false)} style={styles.closeButton}>
                                <Ionicons name="close" size={24} color="#FFD700" />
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
                                    {selectedGenre === genre.key && (
                                        <MaterialCommunityIcons
                                            name="star"
                                            size={18}
                                            color="#FFD700"
                                            style={{ marginRight: 8 }}
                                        />
                                    )}
                                    <Text
                                        style={[
                                            styles.categoryText,
                                            selectedGenre === genre.key && styles.categoryTextActive,
                                        ]}
                                    >
                                        {genre.label}
                                    </Text>
                                    {selectedGenre === genre.key && (
                                        <Ionicons name="checkmark-circle" size={20} color="#FFD700" />
                                    )}
                                </Pressable>
                            ))}
                        </ScrollView>
                    </View>
                </Pressable>
            </Modal>

            {/* Search Modal */}
            <Modal visible={showSearchModal} transparent={true} animationType="slide" onRequestClose={closeSearchModal}>
                <View style={styles.searchModalOverlay}>
                    <View style={styles.searchModalContent}>
                        <View style={styles.searchHeader}>
                            <View style={styles.searchInputContainer}>
                                <TextInput
                                    style={styles.searchInput}
                                    placeholder={t.searchDescription}
                                    placeholderTextColor="#888"
                                    value={searchQuery}
                                    onChangeText={handleSearchInputChange}
                                    onSubmitEditing={handleSearchSubmit}
                                    returnKeyType="search"
                                    autoFocus
                                />
                                {searchQuery.length > 0 && (
                                    <Pressable onPress={clearSearch} style={styles.clearButton}>
                                        <Ionicons name="close-circle" size={20} color="#888" />
                                    </Pressable>
                                )}
                                <Pressable onPress={executeSearch} style={styles.searchButtonIcon}>
                                    <Ionicons name="search" size={22} color="#e50914" />
                                </Pressable>
                            </View>
                            <Pressable onPress={closeSearchModal} style={styles.cancelButton}>
                                <Text style={styles.cancelText}>{t.cancel}</Text>
                            </Pressable>
                        </View>

                        <ScrollView style={styles.searchResultsContainer}>
                            {!hasSearched ? (
                                <View style={styles.searchHistoryContainer}>
                                    {/* Show suggestions when typing */}
                                    {searchQuery.trim() !== '' && searchSuggestions.length > 0 && (
                                        <View style={styles.suggestionsContainer}>
                                            <Text style={styles.suggestionsTitle}>Suggestions</Text>
                                            {searchSuggestions.map((media) => (
                                                <Pressable
                                                    key={media._id}
                                                    style={styles.suggestionItem}
                                                    onPress={() => handleSuggestionClick(media)}
                                                >
                                                    <Image
                                                        source={{ uri: media.thumbnail }}
                                                        style={styles.suggestionImage}
                                                        resizeMode="cover"
                                                    />
                                                    <View style={styles.suggestionTextContainer}>
                                                        <Text style={styles.suggestionTitle} numberOfLines={1}>
                                                            {media.title}
                                                        </Text>
                                                        <View style={styles.suggestionMetaRow}>
                                                            <View style={styles.suggestionTypeBadge}>
                                                                <MaterialCommunityIcons
                                                                    name={
                                                                        media.type === 'TV_SERIES'
                                                                            ? 'television'
                                                                            : 'movie'
                                                                    }
                                                                    size={14}
                                                                    color={
                                                                        media.type === 'TV_SERIES'
                                                                            ? '#87CEEB'
                                                                            : '#FFD700'
                                                                    }
                                                                />
                                                                <Text style={styles.suggestionTypeText}>
                                                                    {media.type === 'TV_SERIES' ? 'TV Series' : 'Movie'}
                                                                </Text>
                                                            </View>
                                                            {media.releaseDate && (
                                                                <Text style={styles.suggestionYear}>
                                                                    {media.releaseDate.slice(0, 4)}
                                                                </Text>
                                                            )}
                                                        </View>
                                                    </View>
                                                    <Ionicons name="arrow-forward" size={18} color="#666" />
                                                </Pressable>
                                            ))}
                                        </View>
                                    )}

                                    {/* Show search history when not typing or no suggestions */}
                                    {searchQuery.trim() === '' && user && searchHistory.length > 0 && (
                                        <>
                                            <View style={styles.historyHeader}>
                                                <Text style={styles.historyTitle}>{t.recentSearches}</Text>
                                                <Pressable onPress={clearSearchHistory}>
                                                    <Text style={styles.clearHistoryText}>{t.clearAll}</Text>
                                                </Pressable>
                                            </View>
                                            {searchHistory.map((item, index) => (
                                                <Pressable
                                                    key={index}
                                                    style={styles.historyItem}
                                                    onPress={() => handleHistoryItemClick(item)}
                                                >
                                                    <Ionicons name="time-outline" size={20} color="#888" />
                                                    <Text style={styles.historyItemText}>{item}</Text>
                                                    <Pressable
                                                        onPress={() => removeHistoryItem(item)}
                                                        style={styles.removeHistoryButton}
                                                    >
                                                        <Ionicons name="close" size={18} color="#666" />
                                                    </Pressable>
                                                </Pressable>
                                            ))}
                                        </>
                                    )}

                                    {/* Empty state when no history and not typing */}
                                    {searchQuery.trim() === '' && searchHistory.length === 0 && (
                                        <View style={styles.searchEmptyState}>
                                            <Ionicons name="search" size={64} color="#444" />
                                            <Text style={styles.searchEmptyTitle}>
                                                {user
                                                    ? 'Search for movies and series'
                                                    : 'Please login to see search history'}
                                            </Text>
                                            <Text style={styles.searchEmptySubtitle}>
                                                {user
                                                    ? "Enter a title to find what you're looking for"
                                                    : 'You can still search without logging in'}
                                            </Text>
                                        </View>
                                    )}
                                </View>
                            ) : hasSearched && searchResults.length === 0 ? (
                                <View style={styles.searchEmptyState}>
                                    <Ionicons name="sad-outline" size={64} color="#444" />
                                    <Text style={styles.searchEmptyTitle}>No results found</Text>
                                    <Text style={styles.searchEmptySubtitle}>
                                        Try searching with different keywords
                                    </Text>
                                </View>
                            ) : hasSearched && searchResults.length > 0 ? (
                                <View style={styles.searchResultsList}>
                                    <Text style={styles.searchResultsCount}>
                                        {searchResults.length} result{searchResults.length !== 1 ? 's' : ''} found
                                    </Text>
                                    <SectionMediaList filterText="Search Results" mediaSections={searchResults} />
                                </View>
                            ) : null}
                        </ScrollView>
                    </View>
                </View>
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

            {/* Notification Modal */}
            <NotificationModal visible={showNotificationModal} onClose={() => setShowNotificationModal(false)} />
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
        alignItems: 'center',
        justifyContent: 'center',
        ...Platform.select({
            ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.2,
                shadowRadius: 2,
            },
            android: {
                elevation: 3,
            },
        }),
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
        backgroundColor: 'rgba(0, 0, 0, 0.92)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        borderRadius: 24,
        width: '90%',
        maxHeight: '75%',
        padding: 28,
        borderWidth: 2,
        borderColor: 'rgba(45, 122, 45, 0.6)',
        ...Platform.select({
            ios: {
                shadowColor: '#2d7a2d',
                shadowOffset: { width: 0, height: 12 },
                shadowOpacity: 0.6,
                shadowRadius: 24,
            },
            android: {
                elevation: 15,
            },
        }),
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
        paddingBottom: 20,
        borderBottomWidth: 2,
        borderBottomColor: 'rgba(255, 215, 0, 0.4)',
    },
    modalTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    modalTitle: {
        color: '#FFD700',
        fontSize: 24,
        fontWeight: '900',
        letterSpacing: 0.8,
        textShadowColor: 'rgba(255, 215, 0, 0.6)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 4,
    },
    closeButton: {
        padding: 8,
        borderRadius: 20,
        backgroundColor: 'rgba(196, 30, 58, 0.2)',
        borderWidth: 1,
        borderColor: 'rgba(255, 215, 0, 0.3)',
    },
    categoryList: {
        maxHeight: 350,
    },
    categoryItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 16,
        paddingHorizontal: 20,
        marginVertical: 8,
        borderRadius: 16,
        backgroundColor: 'rgba(45, 122, 45, 0.08)',
        borderWidth: 1.5,
        borderColor: 'rgba(45, 122, 45, 0.3)',
        ...Platform.select({
            ios: {
                shadowColor: '#2d7a2d',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.2,
                shadowRadius: 4,
            },
            android: {
                elevation: 3,
            },
        }),
    },
    categoryItemActive: {
        backgroundColor: 'rgba(45, 122, 45, 0.25)',
        borderWidth: 2,
        borderColor: '#FFD700',
        ...Platform.select({
            ios: {
                shadowColor: '#FFD700',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.5,
                shadowRadius: 8,
            },
            android: {
                elevation: 8,
            },
        }),
    },
    categoryText: {
        flex: 1,
        color: 'rgba(255, 255, 255, 0.85)',
        fontSize: 17,
        fontWeight: '600',
        letterSpacing: 0.3,
    },
    categoryTextActive: {
        color: '#FFD700',
        fontWeight: '900',
        letterSpacing: 0.5,
        textShadowColor: 'rgba(255, 215, 0, 0.5)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 3,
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

    // ── Search Modal ────────────────────────────────────────────────
    searchModalOverlay: {
        flex: 1,
        backgroundColor: '#0a0a0f',
    },
    searchModalContent: {
        flex: 1,
        paddingTop: Platform.OS === 'ios' ? 50 : 20,
        backgroundColor: 'rgba(15, 25, 15, 0.3)',
    },
    searchHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 16,
        gap: 12,
        backgroundColor: 'rgba(15, 25, 15, 0.98)',
        borderBottomWidth: 2,
        borderBottomColor: 'rgba(45, 122, 45, 0.4)',
        ...Platform.select({
            ios: {
                shadowColor: '#2d7a2d',
                shadowOffset: { width: 0, height: 3 },
                shadowOpacity: 0.3,
                shadowRadius: 6,
            },
            android: {
                elevation: 6,
            },
        }),
    },
    searchInputContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(45, 122, 45, 0.12)',
        borderRadius: 28,
        paddingHorizontal: 18,
        paddingVertical: 12,
        gap: 10,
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
    searchIcon: {
        marginRight: 4,
    },
    searchInput: {
        flex: 1,
        color: '#fff',
        fontSize: 16,
        paddingVertical: 0,
    },
    clearButton: {
        padding: 4,
    },
    searchButtonIcon: {
        padding: 4,
        marginLeft: 4,
    },
    cancelButton: {
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 18,
        backgroundColor: 'rgba(196, 30, 58, 0.15)',
        borderWidth: 1,
        borderColor: 'rgba(196, 30, 58, 0.3)',
    },
    cancelText: {
        color: '#FFD700',
        fontSize: 16,
        fontWeight: '800',
        letterSpacing: 0.5,
        textShadowColor: 'rgba(255, 215, 0, 0.4)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 2,
    },
    searchResultsContainer: {
        flex: 1,
    },
    searchEmptyState: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 80,
        paddingHorizontal: 40,
    },
    searchEmptyTitle: {
        color: '#ccc',
        fontSize: 20,
        fontWeight: 'bold',
        textAlign: 'center',
        marginTop: 20,
        marginBottom: 8,
    },
    searchEmptySubtitle: {
        color: '#888',
        fontSize: 14,
        textAlign: 'center',
        lineHeight: 20,
    },
    searchResultsList: {
        padding: 16,
    },
    searchResultsCount: {
        color: '#ccc',
        fontSize: 14,
        marginBottom: 12,
        paddingHorizontal: 4,
    },

    // ── Search History ──────────────────────────────────────────────
    searchHistoryContainer: {
        padding: 20,
        backgroundColor: 'rgba(45, 122, 45, 0.03)',
    },
    suggestionsContainer: {
        marginBottom: 24,
        paddingBottom: 20,
        borderBottomWidth: 2,
        borderBottomColor: 'rgba(135, 206, 235, 0.2)',
    },
    suggestionsTitle: {
        color: '#87CEEB',
        fontSize: 18,
        fontWeight: '900',
        letterSpacing: 0.5,
        marginBottom: 16,
        textShadowColor: 'rgba(135, 206, 235, 0.4)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 3,
    },
    suggestionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 12,
        marginBottom: 10,
        backgroundColor: 'rgba(135, 206, 235, 0.08)',
        borderRadius: 14,
        gap: 12,
        borderWidth: 1,
        borderColor: 'rgba(135, 206, 235, 0.2)',
        ...Platform.select({
            ios: {
                shadowColor: '#87CEEB',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.2,
                shadowRadius: 4,
            },
            android: {
                elevation: 3,
            },
        }),
    },
    suggestionImage: {
        width: 60,
        height: 80,
        borderRadius: 8,
        backgroundColor: '#222',
    },
    suggestionTextContainer: {
        flex: 1,
    },
    suggestionTitle: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 6,
    },
    suggestionMetaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    suggestionTypeBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 8,
        paddingVertical: 4,
        backgroundColor: 'rgba(45, 122, 45, 0.15)',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: 'rgba(45, 122, 45, 0.3)',
    },
    suggestionTypeText: {
        color: '#ccc',
        fontSize: 12,
        fontWeight: '600',
    },
    suggestionYear: {
        color: '#FFD700',
        fontSize: 12,
        fontWeight: '700',
    },
    historyHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
        paddingBottom: 16,
        borderBottomWidth: 2,
        borderBottomColor: 'rgba(45, 122, 45, 0.3)',
    },
    historyTitle: {
        color: '#FFD700',
        fontSize: 20,
        fontWeight: '900',
        letterSpacing: 0.5,
        textShadowColor: 'rgba(255, 215, 0, 0.4)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 3,
    },
    clearHistoryText: {
        color: '#c41e3a',
        fontSize: 14,
        fontWeight: '800',
        textShadowColor: 'rgba(196, 30, 58, 0.4)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 2,
    },
    historyItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
        paddingHorizontal: 16,
        marginBottom: 10,
        backgroundColor: 'rgba(45, 122, 45, 0.1)',
        borderRadius: 16,
        gap: 12,
        borderWidth: 1,
        borderColor: 'rgba(45, 122, 45, 0.3)',
        ...Platform.select({
            ios: {
                shadowColor: '#2d7a2d',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.2,
                shadowRadius: 4,
            },
            android: {
                elevation: 3,
            },
        }),
    },
    historyItemText: {
        flex: 1,
        color: 'rgba(255, 255, 255, 0.9)',
        fontSize: 16,
        fontWeight: '600',
    },
    removeHistoryButton: {
        padding: 4,
    },
});
