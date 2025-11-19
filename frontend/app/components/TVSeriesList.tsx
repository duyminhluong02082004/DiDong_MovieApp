import { useMediaStore } from '@/store/useMediaStore';
import { useLanguageStore } from '@/store/useLanguageStore';
import { translations } from '@/utils/translations';
import { Link } from 'expo-router';
import React, { useEffect } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';

export default function TVSeriesList() {
  const { tvSeries, getTVSeries } = useMediaStore();
  const { language } = useLanguageStore();
  const t = translations[language];

  useEffect(() => {
    getTVSeries(1, 6);
  }, []);

  const renderCard = ({ item: mediaItem }: any) => (
    <Link
      href={{
        pathname: '/screens/media/[id]',
        params: { id: mediaItem._id.toString() },
      }}
      asChild
    >
      <Pressable
        style={styles.posterWrap}
        android_ripple={{ color: 'rgba(255,255,255,0.15)' }}
        accessibilityRole="button"
        accessibilityLabel={`${t.viewDetails} ${mediaItem.title || 'TV series'}`}
      >
        <Image source={{ uri: mediaItem.thumbnail }} style={styles.poster} resizeMode="cover" />
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{t.series}</Text>
        </View>
      </Pressable>
    </Link>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>{t.tvSeriesSectionTitle}</Text>
      <FlatList
        horizontal
        data={tvSeries}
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
    marginBottom: 12,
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
});
