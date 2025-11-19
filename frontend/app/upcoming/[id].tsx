// app/upcoming/[id].tsx
import { useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import upcomingDetailedList from '@/assets/data/upcomingDetailedList.json';
import { useVideoPlayer } from 'expo-video';
import { useLanguageStore } from '@/store/useLanguageStore';
import { translations } from '@/utils/translations';
import { getMediaTranslation } from '@/utils/mediaTranslationHelpers';

// dùng đúng các component bạn đã có
import MediaHeader from '@/app/components/media/MediaHeader';

type UpcomingItem = {
  id: string;
  type: 'MOVIE' | 'TV_SERIES';
  title: string;
  description: string;
  releaseDate?: string; // "YYYY-MM-DD"
  ageRestriction?: string;
  duration?: number; // phút
  nrOfSeasonsPlanned?: number;
  thumbnail: string;
  trailer: string;
};

export default function UpcomingDetails() {
  const { id } = useLocalSearchParams();
  const { language } = useLanguageStore();
  const t = translations[language];

  // Lấy item sắp ra mắt
  const mediaItem = useMemo<UpcomingItem | undefined>(
    () => (upcomingDetailedList as UpcomingItem[]).find((m) => m.id === id),
    [id]
  );

  if (!mediaItem) {
    return <Text style={{ color: 'white', padding: 16 }}>Upcoming item not found.</Text>;
  }

  // Get translated content
  const mediaTranslation = getMediaTranslation(mediaItem.id, language);
  const title = mediaTranslation.title || mediaItem.title;
  const description = mediaTranslation.description || mediaItem.description;

  const {
    type,
    releaseDate,
    ageRestriction = '13+',
    duration,
    nrOfSeasonsPlanned,
    thumbnail,
    trailer,
  } = mediaItem;

  // Extract releaseYear cho MediaInfo (vì MediaInfo cần số)
  const releaseYear =
    (releaseDate ? new Date(releaseDate).getFullYear() : undefined) ?? new Date().getFullYear();

  // ===== Video setup =====
  // Với "Upcoming", chỉ có trailer -> tạo player cho trailer
  // Với "Upcoming", chỉ có trailer -> tạo player cho trailer
  const trailerPlayer = useVideoPlayer(trailer, (p) => {
    p.showNowPlayingNotification = false;
    p.currentTime = 0;
  });

  const [showTrailer] = useState(true);

  // Autoplay trailer khi đang hiển thị overlay
  useEffect(() => {
    if (showTrailer) {
      trailerPlayer.play();
    } else {
      trailerPlayer.pause();
    }
  }, [showTrailer, trailerPlayer]);

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        {/* Header video: dùng MediaHeader của bạn */}
        <MediaHeader
          thumbnail={thumbnail}
          trailerPlayer={trailerPlayer}
          showTrailer={showTrailer}
        />

        {/* Thông tin - không có nút Play */}
        <View style={{ paddingHorizontal: 12, paddingTop: 10 }}>
          <Text style={styles.title}>{title}</Text>

          <View style={styles.headerContainer}>
            <Text style={styles.metaInfoText}>{releaseYear}</Text>
            <Text style={styles.age}>{ageRestriction}</Text>
            <Text style={styles.metaInfoText}>
              {type === 'MOVIE' ? `${duration}min` : `${nrOfSeasonsPlanned} seasons`}
            </Text>
          </View>

          <Text style={styles.description}>{description}</Text>

          {/* Thêm thông tin phát hành */}
          {releaseDate && (
            <View style={styles.metaWrap}>
              <Text style={styles.metaLabel}>{t.release}</Text>
              <Text style={styles.metaValue}>{releaseDate}</Text>
            </View>
          )}

          <Text style={styles.note}>
            {t.upcomingNote}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  title: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  headerContainer: {
    flexDirection: 'row',
    gap: 5,
    marginBottom: 10,
  },
  metaInfoText: {
    color: 'white',
    fontSize: 12,
  },
  age: {
    color: 'white',
    fontSize: 9,
    padding: 2,
    backgroundColor: '#636363',
    borderRadius: 2,
  },
  description: {
    color: 'white',
    marginBottom: 10,
  },
  metaWrap: { flexDirection: 'row', gap: 6, marginTop: 8 },
  metaLabel: { color: 'lightgrey' },
  metaValue: { color: 'white', fontWeight: '600' },
  note: { color: 'lightgrey', fontStyle: 'italic', fontSize: 12, marginTop: 10 },
});
