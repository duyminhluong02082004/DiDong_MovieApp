import { useAuthStore } from '@/store/useAuthStore';
import { usePlaybackStore } from '@/store/usePlaybackStore';
import { Link } from 'expo-router';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

type MediaListItemProps = {
    mediaItem: any;
    showProgress?: boolean;
};

export default function MediaListItem({ mediaItem, showProgress = false }: MediaListItemProps) {
    const percent = usePlaybackStore((s) => s.getPercentForMedia(mediaItem.id, mediaItem.type as any));
    const { user } = useAuthStore();

    return (
        <Link
            href={{
                pathname: '/mediaDetails/[id]',
                params: { id: mediaItem.id },
            }}
            asChild
        >
            <Pressable style={localStyles.posterWrap}>
                <Image source={{ uri: mediaItem.image }} style={localStyles.poster} resizeMode="cover" />

                {/* Badge: Series / Movie */}
                {mediaItem.type && (
                    <View style={localStyles.badge}>
                        <Text style={localStyles.badgeText}>{mediaItem.type === 'TV_SERIES' ? 'Series' : 'Movie'}</Text>
                    </View>
                )}

                {/* Progress bar - Chỉ hiển thị khi showProgress = true */}
                {showProgress && percent > 0 && user && (
                    <View style={localStyles.progressContainer}>
                        <View
                            style={{
                                height: '100%',
                                width: `${percent}%`,
                                backgroundColor: '#E50914',
                            }}
                        />
                    </View>
                )}
            </Pressable>
        </Link>
    );
}

const localStyles = StyleSheet.create({
  posterWrap: {
    width: 130,
    height: 190,
    borderRadius: 10,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 2,
    borderColor: 'rgba(45, 122, 45, 0.3)', // Christmas green border
  },
  poster: {
    width: '100%',
    height: '100%',
  },
  badge: {
    position: 'absolute',
    bottom: 6,
    left: 6,
    backgroundColor: 'rgba(196, 30, 58, 0.9)', // Christmas red
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeText: {
    color: '#FFD700', // Gold text
    fontSize: 10,
    fontWeight: '700',
  },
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
});
