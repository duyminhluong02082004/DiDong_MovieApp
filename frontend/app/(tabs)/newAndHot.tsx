// app/(tabs)/news-and-hot.tsx
import React, { useCallback } from 'react';
import { FlatList, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import upcomingList from '@/assets/data/upcomingList.json';
import { useLanguageStore } from '@/store/useLanguageStore';
import { translations } from '@/utils/translations';
import { getSectionTitle } from '@/utils/sectionTitleMapper';
import ChristmasSnowfall from '@/app/components/ChristmasSnowfall';
import { MaterialCommunityIcons } from '@expo/vector-icons';

// Kiểu item kỳ vọng cho FlatList
type UpcomingItem = { id: string; image: string; type: 'MOVIE' | 'TV_SERIES' };

// Chuẩn hoá mảng để đảm bảo 'type' là union hợp lệ
const normalize = (arr: any[]): UpcomingItem[] =>
  arr.map((it) => ({
    id: String(it?.id ?? ''),
    image: String(it?.image ?? ''),
    type: it?.type === 'TV_SERIES' ? 'TV_SERIES' : 'MOVIE',
  }));

export default function NewsAndHotScreen() {
  const router = useRouter();
  const { language } = useLanguageStore();
  const t = translations[language];

  const renderCard = useCallback(
    ({ item }: { item: UpcomingItem }) => (
      <Pressable
        onPress={() => router.push(`/upcoming/${item.id}`)}
        style={styles.posterWrap}
        android_ripple={{ color: 'rgba(255,255,255,0.15)' }}
        accessibilityRole="button"
        accessibilityLabel={`${t.viewDetails} ${item.type === 'TV_SERIES' ? 'series' : 'movie'}`}
      >
        <Image source={{ uri: item.image }} style={styles.poster} resizeMode="cover" />
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{item.type === 'TV_SERIES' ? 'Series' : 'Movie'}</Text>
        </View>
      </Pressable>
    ),
    [router]
  );

  return (
    <View style={{ flex: 1 }}>
      {/* Christmas Effects */}
      <ChristmasSnowfall />
      
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <MaterialCommunityIcons name="gift" size={24} color="#c41e3a" style={{ marginRight: 8 }} />
          <Text style={styles.title}>New & Hot</Text>
          <MaterialCommunityIcons name="star" size={20} color="#FFD700" style={{ marginLeft: 8 }} />
        </View>
        <Text style={styles.subtitle}>{t.upcomingSubtitle}</Text>
      </View>

      <ScrollView>
        {upcomingList.map((section) => (
          <View key={section.id} style={{ marginBottom: 10 }}>
            <Text style={styles.sectionTitle}>{getSectionTitle(section.title, language)}</Text>
            <FlatList
              horizontal
              data={normalize(section.data)}               // ← SỬA: chuẩn hoá dữ liệu trước khi truyền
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
  header: { 
    paddingHorizontal: 16, 
    paddingVertical: 12, 
    gap: 4,
    alignItems: 'center',
  },
  titleContainer: {
    flexDirection: 'row',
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
  sectionTitle: {
    fontSize: 18, 
    color: '#FFD700', // Gold color for Christmas
    fontWeight: '700',
    paddingVertical: 12, 
    paddingHorizontal: 10,
  },
  posterWrap: { 
    width: 130, 
    height: 190, 
    borderRadius: 10, 
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(45, 122, 45, 0.3)', // Subtle green border
  },
  poster: { width: '100%', height: '100%' },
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
});
