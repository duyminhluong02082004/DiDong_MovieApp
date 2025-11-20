import ContinueWatchingList from '@/app/components/ContinueWatchingList';
import MediaListItem from '@/app/components/MediaListItem';
import ChristmasSnowfall from '@/app/components/ChristmasSnowfall';
import ChristmasDecoration from '@/app/components/ChristmasDecoration';
import mediaList from '@/assets/data/mediaList.json';
import { useAuthStore } from '@/store/useAuthStore';
import { useLanguageStore } from '@/store/useLanguageStore';
import { getAllCategories, getCategoryTranslation } from '@/utils/categoryMapper';
import { getSectionTitle } from '@/utils/sectionTitleMapper';
import { translations } from '@/utils/translations';
import { Ionicons } from '@expo/vector-icons';
import Feather from '@expo/vector-icons/Feather';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

const normalize = (arr: any[]) =>
    arr.map((it) => ({
        id: String(it?.id ?? ''),
        image: String(it?.image ?? ''),
        type: it?.type === 'TV_SERIES' ? 'TV_SERIES' : 'MOVIE',
        categories: it?.categories || [],
    }));

export default function HomeScreen() {
    const { user } = useAuthStore();
    const { language } = useLanguageStore();
    const t = translations[language];
    const [filterText, setFilterText] = useState<string>('All');
    const [selectedCategory, setSelectedCategory] = useState<string>('');
    const [showCategoryModal, setShowCategoryModal] = useState(false);

    const categoriesList = getAllCategories(language);

    const handleFilterPress = (text: string) => {
        if (text === 'Categories') {
            setShowCategoryModal(true);
        } else {
            setFilterText(text);
            setSelectedCategory('');
        }
    };

    const handleCategorySelect = (category: string) => {
        setSelectedCategory(category);
        setFilterText('Categories');
        setShowCategoryModal(false);
    };

    const filteredMediaList = useMemo(() => {
        // Nếu đang lọc theo category, gộp tất cả phim từ các section
        if (filterText === 'Categories' && selectedCategory) {
            const allFilteredData = mediaList.flatMap((section) =>
                section.data.filter((item) => item.categories?.includes(selectedCategory)),
            );

            if (allFilteredData.length === 0) return [];

            return [
                {
                    id: 'filtered-category',
                    title: selectedCategory,
                    data: allFilteredData,
                },
            ];
        }

        // Nếu lọc theo Movies, gộp tất cả movies
        if (filterText === 'Movies') {
            const allMovies = mediaList.flatMap((section) => section.data.filter((item) => item.type === 'MOVIE'));

            if (allMovies.length === 0) return [];

            return [
                {
                    id: 'filtered-movies',
                    title: 'Movies',
                    data: allMovies,
                },
            ];
        }

        // Nếu lọc theo TV Shows, gộp tất cả TV series
        if (filterText === 'TV Shows') {
            const allTVShows = mediaList.flatMap((section) => section.data.filter((item) => item.type === 'TV_SERIES'));

            if (allTVShows.length === 0) return [];

            return [
                {
                    id: 'filtered-tvshows',
                    title: 'TV Shows',
                    data: allTVShows,
                },
            ];
        }

        // All - Hiển thị theo cấu trúc mediaList gốc
        return mediaList;
    }, [filterText, selectedCategory]);

    return (
        <View style={{ flex: 1 }}>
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
                <View style={styles.filterContainer}>
                    {[
                        { key: 'All', label: t.all },
                        { key: 'TV Shows', label: t.tvShows },
                        { key: 'Movies', label: t.movies },
                        {
                            key: 'Categories',
                            label: selectedCategory ? getCategoryTranslation(selectedCategory, language) : t.categories,
                        },
                    ].map(({ key, label }) => (
                        <Text
                            key={key}
                            style={[styles.filterText, filterText === key && styles.filterTextActive]}
                            onPress={() => handleFilterPress(key)}
                        >
                            {label}
                        </Text>
                    ))}
                </View>
            </View>

            {/* Category Selection Modal */}
            <Modal
                visible={showCategoryModal}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setShowCategoryModal(false)}
            >
                <Pressable style={styles.modalOverlay} onPress={() => setShowCategoryModal(false)}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>{t.categories}</Text>
                            <Pressable onPress={() => setShowCategoryModal(false)}>
                                <Ionicons name="close" size={24} color="#fff" />
                            </Pressable>
                        </View>
                        <ScrollView style={styles.categoryList}>
                            {categoriesList.map((category) => (
                                <Pressable
                                    key={category.key}
                                    style={[
                                        styles.categoryItem,
                                        selectedCategory === category.key && styles.categoryItemActive,
                                    ]}
                                    onPress={() => handleCategorySelect(category.key)}
                                >
                                    <Text
                                        style={[
                                            styles.categoryText,
                                            selectedCategory === category.key && styles.categoryTextActive,
                                        ]}
                                    >
                                        {category.label}
                                    </Text>
                                    {selectedCategory === category.key && (
                                        <Ionicons name="checkmark" size={20} color="#e50914" />
                                    )}
                                </Pressable>
                            ))}
                        </ScrollView>
                    </View>
                </Pressable>
            </Modal>

            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Your Next Watch - Chỉ hiển thị phim đang xem khi không lọc */}
                {filterText === 'All' && <ContinueWatchingList />}

                {/* Danh sách media theo section */}
                {filteredMediaList.map((section) => (
                    <View key={section.id} style={{ marginBottom: 16 }}>
                        <Text style={styles.sectionTitle}>
                            {filterText === 'All'
                                ? getSectionTitle(section.title, language)
                                : filterText === 'Categories' && selectedCategory
                                ? getCategoryTranslation(section.title, language)
                                : filterText === 'Movies'
                                ? t.moviesSectionTitle
                                : t.tvSeriesSectionTitle}
                        </Text>
                        <FlatList
                            horizontal
                            data={normalize(section.data)}
                            keyExtractor={(item) => item.id}
                            renderItem={({ item }) => <MediaListItem mediaItem={item} />}
                            contentContainerStyle={{ paddingHorizontal: 10, gap: 10 }}
                            showsHorizontalScrollIndicator={false}
                        />
                    </View>
                ))}

                {/* Hiển thị thông báo khi không có kết quả */}
                {filteredMediaList.length === 0 && (
                    <View style={{ padding: 20, alignItems: 'center' }}>
                        <Text style={{ color: '#aaa', fontSize: 16 }}>{t.noMoviesFound}</Text>
                    </View>
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    // ── Header ───────────────────────────────────────────────────────
    header: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        gap: 6,
        backgroundColor: '#000',
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    titleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    title: {
        color: 'white',
        fontSize: 22,
        fontWeight: '800',
    },
    subtitle: {
        color: 'lightgrey',
        fontSize: 12,
    },

    // ── Filter ───────────────────────────────────────────────────────
    filterContainer: {
        flexDirection: 'row',
        gap: 10,
        justifyContent: 'space-around',
        marginTop: 8,
    },
    filterText: {
        color: 'lightgrey',
        fontSize: 13,
        borderWidth: 1,
        borderColor: 'lightgrey',
        borderRadius: 20,
        fontWeight: '600',
        paddingVertical: 6,
        paddingHorizontal: 14,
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
        width: 130,
        height: 190,
        borderRadius: 10,
        overflow: 'hidden',
        position: 'relative', // để badge & progress bar absolute
    },
    poster: {
        width: '100%',
        height: '100%',
    },

    // ── Badge (Series / Movie) ─────────────────────────────────────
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
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        backgroundColor: '#1a1a1a',
        borderRadius: 12,
        width: '80%',
        maxHeight: '60%',
        padding: 20,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#333',
    },
    modalTitle: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
    },
    categoryList: {
        maxHeight: 300,
    },
    categoryItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        marginVertical: 4,
        borderRadius: 8,
        backgroundColor: '#2a2a2a',
    },
    categoryItemActive: {
        backgroundColor: '#1a3a1a', // Dark green
        borderWidth: 1,
        borderColor: '#2d7a2d', // Christmas green
    },
    categoryText: {
        color: '#ccc',
        fontSize: 16,
    },
    categoryTextActive: {
        color: '#FFD700', // Gold
        fontWeight: 'bold',
    },
});
