import { useLanguageStore } from '@/store/useLanguageStore';
import { getGenreTranslation } from '@/utils/categoryMapper';
import { getSectionTitle } from '@/utils/sectionTitleMapper';
import { translations } from '@/utils/translations';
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
                <Text style={styles.sectionTitle}>{getSectionTitleText()}</Text>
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
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 10,
        marginBottom: 8,
    },
    sectionTitle: {
        fontSize: 20,
        color: 'white',
        fontWeight: 'bold',
        paddingVertical: 16,
    },
    flatListContent: {
        paddingHorizontal: 10,
        gap: 10,
    },
    viewAllButton: {
        paddingVertical: 8,
    },
    viewAllText: {
        color: '#e50914',
        fontSize: 14,
        fontWeight: '600',
    },
});

export default SectionMediaList;
