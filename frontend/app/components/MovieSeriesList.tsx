import { useMediaStore } from '@/store/useMediaStore';
import { Link } from 'expo-router';
import { useEffect } from 'react';
import { FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function MovieSeriesList() {
    const { movieSeries, getMovieSeries } = useMediaStore();

    useEffect(() => {
        getMovieSeries(1, 6);
    }, []);

    return (
        <View>
            <Text style={styles.sectionTitle}>Movies</Text>
            <FlatList
                horizontal
                data={movieSeries}
                renderItem={({ item: mediaItem }) => (
                    <Link
                        href={{
                            pathname: '/Screens/media/[id]',
                            params: { id: mediaItem._id.toString() },
                        }}
                        asChild
                    >
                        <TouchableOpacity>
                            <Image source={{ uri: mediaItem.thumbnail }} style={styles.mediaImage} />
                        </TouchableOpacity>
                    </Link>
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    movieListContainer: {
        paddingBottom: 10,
    },
    mediaImage: {
        width: 120,
        aspectRatio: 3 / 4,
        borderRadius: 8,
        marginHorizontal: 6,
        backgroundColor: '#222',
    },
    sectionTitle: {
        fontSize: 18,
        color: 'white',
        fontWeight: '700',
        paddingVertical: 12,
        paddingHorizontal: 10,
    },
});
