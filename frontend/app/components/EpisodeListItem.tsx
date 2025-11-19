import { FontAwesome } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React, { memo } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Episode } from '../components/types';
import { useLanguageStore } from '@/store/useLanguageStore';
import { getEpisodeTranslation } from '@/utils/mediaTranslationHelpers';

type EpisodeListItemProps = {
    episode: Episode;
    onPlayMediaPressed: (video?: string, episodeId?: string, episodeSubtitle?: string) => Promise<void>;
    isEpisodeLoading: boolean;
};

function EpisodeListItemBase({ episode, onPlayMediaPressed, isEpisodeLoading }: EpisodeListItemProps) {
    const { id, episodeThumbnail, episodeDescription, episodeTitle, episodeNumber, duration, videoUrl, subtitle } = episode;
    const { language } = useLanguageStore();
    
    // Get translated episode content
    const episodeTranslation = getEpisodeTranslation(id, language);
    const translatedTitle = episodeTranslation.title || episodeTitle;
    const translatedDescription = episodeTranslation.description || episodeDescription;

    return (
        <Pressable style={styles.container} onPress={() => onPlayMediaPressed(videoUrl, id, subtitle)}>
            <View style={styles.episodeContainer}>
                <View style={styles.thumbWrapper}>
                    <Image
                        source={{ uri: episodeThumbnail }}
                        style={styles.image}
                        contentFit="cover"
                        transition={100}
                        cachePolicy="disk" // ⭐ cache cứng để tránh giật khi đổi season
                        allowDownscaling
                        recyclingKey={id}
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
                        <Text style={styles.episodeText}>{episodeNumber}. </Text>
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
    return prev.isEpisodeLoading === next.isEpisodeLoading && prev.episode.id === next.episode.id;
});

const styles = StyleSheet.create({
    container: { paddingHorizontal: 15, marginBottom: 15, gap: 5 },
    episodeContainer: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    thumbWrapper: { width: 100, aspectRatio: 3 / 2 },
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
    episodeText: { color: '#ADADAD', fontWeight: '700' },
    duration: { color: '#999999', fontSize: 12, fontWeight: '500' },
    description: { color: '#ADADAD', fontWeight: '500' },
});
