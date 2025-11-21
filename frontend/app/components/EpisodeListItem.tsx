import { useLanguageStore } from '@/store/useLanguageStore';
import { IEpisode } from '@/types/backend';
import { getEpisodeTranslation } from '@/utils/mediaTranslationHelpers';
import { FontAwesome, MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React, { memo } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

type EpisodeListItemProps = {
    episode: IEpisode;
    onPlayMediaPressed: (video?: string, episodeId?: string, episodeSubtitle?: string) => Promise<void>;
    isEpisodeLoading: boolean;
};

function EpisodeListItemBase({ episode, onPlayMediaPressed, isEpisodeLoading }: EpisodeListItemProps) {
    const { _id, thumbnail, description, title, number, duration, videoUrl, subtitle } = episode;
    const { language } = useLanguageStore();

    // Get translated episode content
    const episodeTranslation = getEpisodeTranslation(_id, language);
    const translatedTitle = episodeTranslation.title || title;
    const translatedDescription = episodeTranslation.description || description;

    return (
        <Pressable style={styles.container} onPress={() => onPlayMediaPressed(videoUrl, _id, subtitle)}>
            <View style={styles.episodeContainer}>
                <MaterialCommunityIcons name="pine-tree" size={16} color="#2d7a2d" style={styles.decorIcon} />
                <View style={styles.thumbWrapper}>
                    <Image
                        source={{ uri: thumbnail }}
                        style={styles.image}
                        contentFit="cover"
                        transition={100}
                        cachePolicy="disk" // ⭐ cache cứng để tránh giật khi đổi season
                        allowDownscaling
                        recyclingKey={_id}
                        placeholder={{ blurhash: 'LKO2?U%2Tw=w]~RBVZRi};ofM{of' }}
                    />
                    <View style={styles.playOverlay}>
                        {isEpisodeLoading ? (
                            <ActivityIndicator size="small" />
                        ) : (
                            <FontAwesome name="play" size={12} style={{ marginLeft: 2 }} />
                        )}
                    </View>
                </View>

                <View style={{ gap: 2, flex: 1 }}>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                        <Text style={styles.episodeText}>{number}. </Text>
                        <Text style={styles.episodeText}>{translatedTitle}</Text>
                    </View>
                    <Text style={styles.duration}>{duration}m</Text>
                </View>
            </View>
            {/* Giới hạn số dòng để chiều cao gần như cố định hơn (giúp list mượt) */}
            <Text style={styles.description} numberOfLines={3}>
                {translatedDescription}
            </Text>
        </Pressable>
    );
}

export default memo(EpisodeListItemBase, (prev, next) => {
    // Chỉ re-render nếu loading flag đổi hoặc episode id đổi
    return prev.isEpisodeLoading === next.isEpisodeLoading && prev.episode._id === next.episode._id;
});

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: 15,
        marginBottom: 15,
        gap: 5,
        backgroundColor: 'rgba(20, 50, 30, 0.3)',
        borderRadius: 12,
        padding: 12,
        borderWidth: 1.5,
        borderColor: 'rgba(45, 122, 45, 0.3)',
    },
    episodeContainer: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    decorIcon: {
        position: 'absolute',
        left: -5,
        top: 0,
    },
    thumbWrapper: {
        width: 100,
        aspectRatio: 3 / 2,
        borderWidth: 2,
        borderColor: 'rgba(255, 215, 0, 0.4)',
        borderRadius: 6,
        overflow: 'hidden',
    },
    image: { width: '100%', height: '100%', borderRadius: 4 },
    playOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
    },
    episodeText: {
        color: '#FFD700',
        fontWeight: '800',
        textShadowColor: 'rgba(255, 215, 0, 0.4)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 2,
    },
    duration: {
        color: '#2d7a2d',
        fontSize: 12,
        fontWeight: '700',
    },
    description: {
        color: '#c9d1c9',
        fontWeight: '500',
        lineHeight: 18,
    },
});
