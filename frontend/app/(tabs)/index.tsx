import mediaList from '@/assets/data/mediaList.json';
import MediaListItem from '@/app/components/MediaListItem';
import MovieSeriesList from '@/app/components/MovieSeriesList';
import TVSeriesList from '@/app/components/TVSeriesList';
import { useAuthStore } from '@/store/useAuthStore';
import Feather from '@expo/vector-icons/Feather';
import { useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, View } from 'react-native';

export default function HomeScreen() {
    const { user } = useAuthStore();
    const [filterText, setFilterText] = useState<string>('All');

    const handleFilterPress = (text: string) => {
        setFilterText(text);
    };

    return (
        <>
            <View style={styles.headerContainer}>
                <View style={styles.headerTitleContainer}>
                    <Text style={styles.headerTitle}>{user?.username}</Text>
                    <Feather name="search" size={22} color="white" />
                </View>
                <View style={styles.filterContainer}>
                    <Text
                        style={[styles.filterText, filterText === 'All' && styles.filterTextActive]}
                        onPress={() => handleFilterPress('All')}
                    >
                        All
                    </Text>
                    <Text
                        style={[styles.filterText, filterText === 'TV Shows' && styles.filterTextActive]}
                        onPress={() => handleFilterPress('TV Shows')}
                    >
                        TV Shows
                    </Text>
                    <Text
                        style={[styles.filterText, filterText === 'Movies' && styles.filterTextActive]}
                        onPress={() => handleFilterPress('Movies')}
                    >
                        Movies
                    </Text>
                    <Text
                        style={[styles.filterText, filterText === 'Categories' && styles.filterTextActive]}
                        onPress={() => handleFilterPress('Categories')}
                    >
                        Categories
                    </Text>
                </View>
            </View>
            <ScrollView>
                <View>
                    <MovieSeriesList />
                    <TVSeriesList />
                </View>
                {mediaList.map((section) => (
                    <View key={section.id}>
                        <Text style={styles.sectionTitle}>{section.title}</Text>
                        <FlatList
                            horizontal
                            data={section.data}
                            renderItem={({ item: horizontalListItem }) => (
                                <MediaListItem mediaItem={horizontalListItem} />
                            )}
                        />
                    </View>
                ))}
            </ScrollView>
        </>
    );
}

const styles = StyleSheet.create({
    sectionTitle: {
        fontSize: 18,
        color: 'white',
        fontWeight: '700',
        paddingVertical: 12,
        paddingHorizontal: 10,
    },
    headerContainer: {
        marginHorizontal: 16,
        marginTop: 10,
        gap: 12,
    },
    headerTitleContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    headerTitle: {
        color: 'white',
        fontSize: 22,
        fontWeight: '700',
    },
    filterContainer: {
        flexDirection: 'row',
        gap: 10,
        justifyContent: 'space-around',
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
        borderColor: 'red',
        color: 'red',
    },
});
