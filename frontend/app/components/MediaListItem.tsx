import { useAuthStore } from '@/store/useAuthStore';
import { useLanguageStore } from '@/store/useLanguageStore';
import { usePlaybackStore } from '@/store/usePlaybackStore';
import { getMediaTitle } from '@/utils/mediaTranslationHelpers';
import { translations } from '@/utils/translations';
import { Link } from 'expo-router';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

type MediaListItemProps = {
    mediaItem: any;
    showProgress?: boolean;
};

export default function MediaListItem({ mediaItem, showProgress = false }: MediaListItemProps) {
    const percent = usePlaybackStore((s) => s.getPercentForMedia(mediaItem.id, mediaItem.type as any));
    const { user } = useAuthStore();
    const { language } = useLanguageStore();
    const t = translations[language];

    // Translate title if in Vietnamese
    const displayTitle = getMediaTitle(mediaItem.title, language);
    
    // Translate type badge
    const typeBadge = mediaItem.type === 'TV_SERIES' ? t.series : t.movies;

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

                {/* Title */}
                <View style={localStyles.titleContainer}>
                    <Text style={localStyles.title} numberOfLines={2}>
                        {displayTitle}
                    </Text>
                </View>

                {/* Badge: Series / Movie */}
                {mediaItem.type && (
                    <View style={localStyles.badge}>
                        <Text style={localStyles.badgeText}>{typeBadge}</Text>
                    </View>
                )}

                {/* Progress bar - Chỉ hiển thị khi showProgress = true */}
                {showProgress && percent > 0 && user && (
                    <View style={localStyles.progressContainer}>
                        <View
                            style={{
                                height: '100%',
                                width: `${percent}%`,
                                backgroundColor: '#2d7a2d',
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
        borderRadius: 12,
        overflow: 'hidden',
        position: 'relative',
        backgroundColor: '#1a1a1a',
        borderWidth: 2,
        borderColor: 'rgba(45, 122, 45, 0.6)',
        shadowColor: '#2d7a2d',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.5,
        shadowRadius: 8,
        elevation: 8,
    },
    poster: {
        width: '100%',
        height: '100%',
    },
    titleContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.85)',
        paddingHorizontal: 8,
        paddingVertical: 6,
        borderTopLeftRadius: 10,
        borderTopRightRadius: 10,
    },
    title: {
        color: '#FFD700',
        fontSize: 11,
        fontWeight: '700',
        textAlign: 'center',
        letterSpacing: 0.3,
        textShadowColor: 'rgba(255, 215, 0, 0.6)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 2,
    },
    badge: {
        position: 'absolute',
        bottom: 8,
        left: 8,
        backgroundColor: 'rgba(196, 30, 58, 1)',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 8,
        borderWidth: 1.5,
        borderColor: '#FFD700',
        shadowColor: '#FFD700',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.6,
        shadowRadius: 4,
        elevation: 5,
    },
    badgeText: {
        color: '#FFD700',
        fontSize: 10,
        fontWeight: '900',
        letterSpacing: 0.8,
        textShadowColor: 'rgba(255, 215, 0, 0.8)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 2,
    },
    progressContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 4,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        borderRadius: 3,
        overflow: 'hidden',
    },
});
