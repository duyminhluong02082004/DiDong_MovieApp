import mediaList from '@/assets/data/mediaList.json';
import MediaListItem from '@/app/components/MediaListItem';
import MovieSeriesList from '@/app/components/MovieSeriesList';
import TVSeriesList from '@/app/components/TVSeriesList';
import ContinueWatchingList from '@/app/components/ContinueWatchingList';
import { useAuthStore } from '@/store/useAuthStore';
import { useLanguageStore } from '@/store/useLanguageStore';
import { translations } from '@/utils/translations';
import { getSectionTitle } from '@/utils/sectionTitleMapper';
import Feather from '@expo/vector-icons/Feather';
import { useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';

// Chuẩn hóa dữ liệu media item
const normalize = (arr: any[]) =>
  arr.map((it) => ({
    id: String(it?.id ?? ''),
    image: String(it?.image ?? ''),
    type: it?.type === 'TV_SERIES' ? 'TV_SERIES' : 'MOVIE',
  }));

export default function HomeScreen() {
  const { user } = useAuthStore();
  const { language } = useLanguageStore();
  const t = translations[language];
  const [filterText, setFilterText] = useState<string>('All');

  const handleFilterPress = (text: string) => {
    setFilterText(text);
  };

  return (
    <View style={{ flex: 1 }}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.title}>{user?.username || 'Welcome back'}</Text>
          <Feather name="search" size={22} color="white" />
        </View>
        <Text style={styles.subtitle}>{t.discoverSubtitle}</Text>

        {/* Filter buttons */}
        <View style={styles.filterContainer}>
          {[
            { key: 'All', label: t.all },
            { key: 'TV Shows', label: t.tvShows },
            { key: 'Movies', label: t.movies },
            { key: 'Categories', label: t.categories }
          ].map(({ key, label }) => (
            <Text
              key={key}
              style={[styles.filterText, filterText === key && styles.filterTextActive]}
              onPress={() => handleFilterPress(key)}
            >
              {label}
            </Text>
          ))}
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Your Next Watch - Chỉ hiển thị phim đang xem */}
        <ContinueWatchingList />

        {/* Các list đặc biệt */}
        <View style={{ marginBottom: 10 }}>
          <MovieSeriesList />
          <TVSeriesList />
        </View>

        {/* Danh sách media theo section */}
        {mediaList.map((section) => (
          <View key={section.id} style={{ marginBottom: 16 }}>
            <Text style={styles.sectionTitle}>{getSectionTitle(section.title, language)}</Text>
            <FlatList
              horizontal
              data={normalize(section.data)}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => <MediaListItem mediaItem={item} />}
              contentContainerStyle={{ paddingHorizontal: 10, gap: 10 }}
              showsHorizontalScrollIndicator={false}
            />
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  // ── Header ───────────────────────────────────────────────────────
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 6,
    backgroundColor: '#000',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    color: 'white',
    fontSize: 22,
    fontWeight: '800',
  },
  subtitle: {
    color: 'lightgrey',
    fontSize: 12,
  },

  // ── Filter ───────────────────────────────────────────────────────
  filterContainer: {
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'space-around',
    marginTop: 8,
  },
  filterText: {
    color: 'lightgrey',
    fontSize: 13,
    borderWidth: 1,
    borderColor: 'lightgrey',
    borderRadius: 20,
    fontWeight: '600',
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  filterTextActive: {
    borderColor: 'red',
    color: 'red',
  },

  // ── Section title ───────────────────────────────────────────────
  sectionTitle: {
    fontSize: 18,
    color: 'white',
    fontWeight: '700',
    paddingVertical: 12,
    paddingHorizontal: 10,
  },

  // ── Poster (Movie / Series) ─────────────────────────────────────
  posterWrap: {
    width: 130,
    height: 190,
    borderRadius: 10,
    overflow: 'hidden',
    position: 'relative',          // để badge & progress bar absolute
  },
  poster: {
    width: '100%',
    height: '100%',
  },

  // ── Badge (Series / Movie) ─────────────────────────────────────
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

  // ── Progress bar (từ code 1) ───────────────────────────────────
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