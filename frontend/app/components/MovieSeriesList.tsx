import { useMediaStore } from '@/store/useMediaStore';
import { useLanguageStore } from '@/store/useLanguageStore';
import { translations } from '@/utils/translations';
import { Link } from 'expo-router';
import React, { useEffect, useCallback } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { usePlaybackStore } from '@/store/usePlaybackStore';
import { useAuthStore } from '@/store/useAuthStore';

export default function MovieSeriesList() {
  const { movieSeries, getMovieSeries } = useMediaStore();
  const { user } = useAuthStore();
  const { language } = useLanguageStore();
  const t = translations[language];
  const getPercentForMedia = usePlaybackStore((s) => s.getPercentForMedia);

  useEffect(() => {
    getMovieSeries(1, 6);
  }, [getMovieSeries]);

  const renderCard = useCallback(
    ({ item }: { item: any }) => {
      const percent = getPercentForMedia(item._id.toString(), item.type);

      return (
        <Link
          href={{
            pathname: '/screens/media/[id]',
            params: { id: item._id.toString() },
          }}
          asChild
        >
          <Pressable style={styles.posterWrap}>
            <Image
              source={{ uri: item.thumbnail }}
              style={styles.poster}
              resizeMode="cover"
            />

            {/* Badge: Movie / Series */}
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {item.type === 'TV_SERIES' ? 'Series' : 'Movie'}
              </Text>
            </View>

            {/* Progress bar */}
            {percent > 0 && user && (
              <View style={styles.progressContainer}>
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
    },
    [getPercentForMedia, user]
  );

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>{t.moviesSectionTitle}</Text>
      <FlatList
        horizontal
        data={movieSeries}
        renderItem={renderCard}
        keyExtractor={(item) => item._id.toString()}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 10, gap: 10 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    color: 'white',
    fontWeight: '700',
    paddingVertical: 12,
    paddingHorizontal: 10,
  },
  posterWrap: {
    width: 130,
    height: 190,
    borderRadius: 10,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#222',
  },
  poster: {
    width: '100%',
    height: '100%',
  },
  badge: {
    position: 'absolute',
    bottom: 6,
    left: 6,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeText: {
    color: 'white',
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