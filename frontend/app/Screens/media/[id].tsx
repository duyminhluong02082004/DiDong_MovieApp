import { useEpisodeStore } from '@/store/useEpisodeStore';
import { useMediaStore } from '@/store/useMediaStore';
import { Video } from 'expo-av';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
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

    return (
        <SafeAreaView style={{ flex: 1 }}>
            <MediaHeader
                thumbnail={thumbnail}
                trailerPlayer={trailerPlayer}
                mediaPlayer={mediaPlayer}
                videoViewRef={videoViewRef}
                showTrailer={showTrailer}
                onExitFullscreen={() => setShowTrailer(false)}
            />

            <FlatList
                data={seasonEpisodes}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <EpisodeListItem
                        episode={item}
                        onPlayMediaPressed={onPlayMediaPressed}
                        isEpisodeLoading={episodeLoadingId === item.id || isSwitching}
                    />
                )}
                ListHeaderComponent={
                    <View style={{ padding: 10, gap: 5 }}>
                        <MediaInfo
                            title={title}
                            releaseYear={releaseYear}
                            ageRestriction={ageRestriction}
                            duration={duration}
                            description={description}
                            type={type}
                            nrOfSeasons={seasons?.length}
                            onPlayMediaPressed={onPlayMediaPressed}
                        />

                        {type === 'TV_SERIES' && !!seasons && (
                            <SeasonSelector
                                seasons={seasons}
                                selectedSeason={selectedSeason}
                                setSelectedSeason={setSelectedSeason}
                            />
                        )}
                    </View>
                }
            />
        </SafeAreaView>
    );
}
