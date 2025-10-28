import { Link } from 'expo-router';
import { Image, Pressable, View } from 'react-native';
import { usePlaybackStore } from '@/store/usePlaybackStore'; // NEW
import { MediaListData } from '../components/types';
import { useAuthStore } from '@/store/useAuthStore';

type MediaListItemProps = {
    mediaItem: MediaListData;
};

export default function MediaListItem({ mediaItem }: MediaListItemProps) {
    const percent = usePlaybackStore(
        (s) => s.getPercentForMedia(mediaItem.id, mediaItem.type as any), // type: 'MOVIE' | 'TV_SERIES' trong json của bạn
    );
    const { user } = useAuthStore();

    return (
        <Link
            href={{
                pathname: '/mediaDetails/[id]',
                params: { id: mediaItem.id },
            }}
            asChild
        >
            <Pressable>
                <View style={{ width: 110, marginHorizontal: 5 }}>
                    <Image
                        source={{ uri: mediaItem.image }}
                        style={{
                            width: '100%',
                            aspectRatio: 3 / 4,
                            borderRadius: 5,
                        }}
                    />
                    {/* Progress bar */}
                    {percent > 0 && user && (
                        <View
                            style={{
                                height: 4,
                                backgroundColor: '#2f2f2f',
                                borderRadius: 3,
                                marginTop: 6,
                                overflow: 'hidden',
                            }}
                        >
                            <View
                                style={{
                                    height: '100%',
                                    width: `${percent}%`,
                                    backgroundColor: '#E50914', // Netflix-ish
                                }}
                            />
                        </View>
                    )}
                </View>
            </Pressable>
        </Link>
    );
}
