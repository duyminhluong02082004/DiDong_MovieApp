import { useLanguageStore } from '@/store/useLanguageStore';
import { getGenreTranslation } from '@/utils/categoryMapper';
import { getSectionTitle } from '@/utils/sectionTitleMapper';
import { translations } from '@/utils/translations';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import MediaListItem from './MediaListItem';

interface SectionMediaListProps {
    filterText: string;
    mediaSections: any[];
    selectedGenre?: string;
}

const MAX_ITEMS = 5;

const normalize = (arr: any[]) =>
    arr.map((it) => ({
        id: String(it?._id ?? ''),
        image: String(it?.thumbnail ?? ''),
        type: it?.type === 'TV_SERIES' ? 'TV_SERIES' : 'MOVIE',
        genres: it?.genres || [],
        title: String(it?.title ?? ''),
    }));

const SectionMediaList: React.FC<SectionMediaListProps> = ({ filterText, mediaSections, selectedGenre }) => {
    const { language } = useLanguageStore();
    const t = translations[language];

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

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.titleRow}>
                    <MaterialCommunityIcons name="star" size={18} color="#FFD700" style={{ marginRight: 8 }} />
                    <Text style={styles.sectionTitle}>{getSectionTitleText()}</Text>
                    <MaterialCommunityIcons name="star" size={18} color="#FFD700" style={{ marginLeft: 8 }} />
                </View>
                <Pressable
                    style={styles.viewAllButton}
                    onPress={() =>
                        router.push({
                            pathname: '/mediaDetails/seeAll',
                            params: { filterText, selectedGenre, mediaSections: JSON.stringify(mediaSections) },
                        })
                    }
                >
                    <Text style={styles.viewAllText}>{t.seeAll}</Text>
                </Pressable>
            </View>
            <FlatList
                horizontal
                data={normalize(mediaSections).slice(0, MAX_ITEMS)}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => <MediaListItem mediaItem={item} />}
                contentContainerStyle={styles.flatListContent}
                showsHorizontalScrollIndicator={false}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginBottom: 16,
        backgroundColor: 'rgba(196, 30, 58, 0.03)',
        paddingVertical: 12,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: 'rgba(196, 30, 58, 0.2)',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        marginBottom: 12,
    },
    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    sectionTitle: {
        fontSize: 18,
        color: '#FFD700',
        fontWeight: '800',
        letterSpacing: 0.5,
        textShadowColor: 'rgba(255, 215, 0, 0.5)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 3,
    },
    flatListContent: {
        paddingHorizontal: 10,
        gap: 10,
    },
    viewAllButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 215, 0, 0.15)',
        paddingHorizontal: 14,
        paddingVertical: 7,
        borderRadius: 18,
        gap: 4,
        borderWidth: 1,
        borderColor: 'rgba(255, 215, 0, 0.4)',
        shadowColor: '#FFD700',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.4,
        shadowRadius: 4,
        elevation: 4,
    },
    viewAllText: {
        color: '#FFD700',
        fontSize: 13,
        fontWeight: '800',
        textShadowColor: 'rgba(255, 215, 0, 0.5)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 3,
    },
});

export default SectionMediaList;
