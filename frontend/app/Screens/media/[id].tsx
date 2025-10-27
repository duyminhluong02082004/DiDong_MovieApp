import EpisodeListItem from '@/app/components/episode/EpisodeListItem';
import ReviewList from '@/app/components/media/ReviewList';
import { useEpisodeStore } from '@/store/useEpisodeStore';
import { useMediaStore } from '@/store/useMediaStore';
import { Ionicons } from '@expo/vector-icons';
import { ResizeMode, Video } from 'expo-av';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Detail() {
    const { id } = useLocalSearchParams();
    const [selectedSeason, setSelectedSeason] = useState<number>(1);
    const [loading, setLoading] = useState(true);
    const [showTrailer, setShowTrailer] = useState(false);
    const videoRef = useRef<Video>(null);
    const { mediaDetail, getMediaDetail } = useMediaStore();
    const { episodes, getAll } = useEpisodeStore();

    useEffect(() => {
        const fetchMedia = async () => {
            try {
                const res = await getMediaDetail(id as string);
                if (res.success) {
                    if (mediaDetail?.type === 'TV_SERIES' && (mediaDetail?.seasons?.length ?? 0) > 0) {
                        const firstSeasonId = mediaDetail.seasons?.[0]._id;
                        await getAll(1, 6, firstSeasonId);
                    }
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchMedia();
    }, [id]);

    if (loading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'black' }}>
                <ActivityIndicator size="large" color="#fff" />
            </View>
        );
    }

    if (!mediaDetail) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'black' }}>
                <Text style={{ color: 'white' }}>Media not found.</Text>
            </View>
        );
    }

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: 'black' }}>
            <ScrollView>
                <TouchableOpacity onPress={() => setShowTrailer((p) => !p)}>
                    {showTrailer ? (
                        <Video
                            ref={videoRef}
                            source={{ uri: mediaDetail.trailer || '' }}
                            useNativeControls
                            resizeMode={ResizeMode.CONTAIN}
                            style={{ width: '100%', height: 250 }}
                        />
                    ) : (
                        <Image
                            source={{ uri: mediaDetail.thumbnail || '' }}
                            style={{ width: '100%', height: 250 }}
                            resizeMode="cover"
                        />
                    )}
                </TouchableOpacity>

                <View style={{ padding: 16, gap: 8 }}>
                    <Text style={{ color: 'white', fontSize: 22, fontWeight: 'bold' }}>{mediaDetail.title}</Text>
                    <Text style={{ color: '#bbb' }}>
                        {mediaDetail.type} • {mediaDetail.releaseYear} • {mediaDetail.ageRestriction}+
                    </Text>
                    <Text style={{ color: '#bbb' }}>Genres: {mediaDetail.genres?.join(', ')}</Text>
                    <Text style={{ color: '#ccc', marginTop: 8, lineHeight: 20 }}>{mediaDetail.description}</Text>

                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 12 }}>
                        <Ionicons name="heart" color="tomato" size={22} />
                        <Text style={{ color: 'white' }}>{mediaDetail.likes?.length ?? 0} Likes</Text>
                        <Ionicons name="bookmark" color="gold" size={22} />
                        <Text style={{ color: 'white' }}>{mediaDetail.saved?.length ?? 0} Saved</Text>
                    </View>
                </View>

                {mediaDetail.type === 'TV_SERIES' && (
                    <View style={{ paddingHorizontal: 16, marginTop: 12 }}>
                        {/* <SeasonSelector
                            seasons={mediaDetail.seasons}
                            selectedSeason={selectedSeason}
                            onSeasonChange={(season) => {
                                setSelectedSeason(season.number);
                                fetchEpisodes(season.id);
                            }}
                        /> */}
                        <FlatList
                            data={episodes}
                            keyExtractor={(ep) => ep._id.toString()}
                            renderItem={({ item }) => <EpisodeListItem episode={item} />}
                            scrollEnabled={false}
                        />
                    </View>
                )}

                <View style={{ paddingHorizontal: 16, marginTop: 16 }}>
                    <Text style={{ color: 'white', fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>Reviews</Text>
                    <ReviewList mediaId={mediaDetail._id} />
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}
