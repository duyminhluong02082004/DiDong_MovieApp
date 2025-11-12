// app/(tabs)/home.tsx
import React, { useCallback, useState } from 'react';
import { FlatList, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/store/useAuthStore';
import Feather from '@expo/vector-icons/Feather';
import mediaList from '@/assets/data/mediaList.json';
import MovieSeriesList from '@/app/components/MovieSeriesList';
import TVSeriesList from '@/app/components/TVSeriesList';

// Chuẩn hoá item có type
const normalize = (arr: any[]) =>
  arr.map((it) => ({
    id: String(it?.id ?? ''),
    image: String(it?.image ?? ''),
    type: it?.type === 'TV_SERIES' ? 'TV_SERIES' : 'MOVIE',
  }));

export default function HomeScreen() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [filterText, setFilterText] = useState<string>('All');

  const handleFilterPress = (text: string) => setFilterText(text);

  const renderCard = useCallback(
    ({ item }: { item: any }) => (
      <Pressable
        onPress={() => router.push(`/mediaDetails/${item.id}`)}
        style={styles.posterWrap}
        android_ripple={{ color: 'rgba(255,255,255,0.15)' }}
      >
        <Image source={{ uri: item.image }} style={styles.poster} resizeMode="cover" />
        {item.type && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{item.type === 'TV_SERIES' ? 'Series' : 'Movie'}</Text>
          </View>
        )}
      </Pressable>
    ),
    [router]
  );

  return (
    <View style={{ flex: 1 }}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.title}>{user?.username || 'Welcome back'}</Text>
          <Feather name="search" size={22} color="white" />
        </View>
        <Text style={styles.subtitle}>Khám phá phim, series và danh mục yêu thích</Text>

        {/* Filter buttons */}
        <View style={styles.filterContainer}>
          {['All', 'TV Shows', 'Movies', 'Categories'].map((label) => (
            <Text
              key={label}
              style={[styles.filterText, filterText === label && styles.filterTextActive]}
              onPress={() => handleFilterPress(label)}
            >
              {label}
            </Text>
          ))}
        </View>
      </View>

      <ScrollView>
        {/* Các list đặc biệt */}
        <View style={{ marginBottom: 10 }}>
          <MovieSeriesList />
          <TVSeriesList />
        </View>

        {/* Danh sách media */}
        {mediaList.map((section) => (
          <View key={section.id} style={{ marginBottom: 10 }}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <FlatList
              horizontal
              data={normalize(section.data)}
              keyExtractor={(it) => it.id}
              contentContainerStyle={{ paddingHorizontal: 10, gap: 10 }}
              renderItem={renderCard}
              showsHorizontalScrollIndicator={false}
            />
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 16, paddingVertical: 12, gap: 6 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { color: 'white', fontSize: 22, fontWeight: '800' },
  subtitle: { color: 'lightgrey', fontSize: 12 },
  sectionTitle: {
    fontSize: 18,
    color: 'white',
    fontWeight: '700',
    paddingVertical: 12,
    paddingHorizontal: 10,
  },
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
  filterTextActive: { borderColor: 'red', color: 'red' },
  posterWrap: { width: 130, height: 190, borderRadius: 10, overflow: 'hidden' },
  poster: { width: '100%', height: '100%' },
  badge: {
    position: 'absolute',
    bottom: 6,
    left: 6,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeText: { color: 'white', fontSize: 10, fontWeight: '700' },
});
