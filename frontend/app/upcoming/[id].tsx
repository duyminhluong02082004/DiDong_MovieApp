// app/upcoming/[id].tsx
import { useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import upcomingDetailedList from '@/assets/data/upcomingDetailedList.json';
import { useVideoPlayer, VideoView } from 'expo-video';

// dùng đúng các component bạn đã có
import MediaHeader from '@/app/components/media/MediaHeader';
import MediaInfo from '@/app/components/media/MediaInfo';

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

  // Lấy item sắp ra mắt
  const mediaItem = useMemo<UpcomingItem | undefined>(
    () => (upcomingDetailedList as UpcomingItem[]).find((m) => m.id === id),
    [id]
  );

  if (!mediaItem) {
    return <Text style={{ color: 'white', padding: 16 }}>Upcoming item not found.</Text>;
  }

  const {
    title,
    description,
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
  const videoViewRef = useRef<VideoView | null>(null);

  // Với "Upcoming", chỉ có trailer -> tạo 2 player cùng source:
  // - trailerPlayer: hiển thị lớp "trailer" trên cùng (overlay), có thể auto-play
  // - mediaPlayer: player phía dưới (inline), sẽ phát khi bấm "Play" để fullscreen
  const trailerPlayer = useVideoPlayer(trailer, (p) => {
    p.showNowPlayingNotification = false;
    p.currentTime = 0;
    // không autoplay ở đây; sẽ play khi showTrailer = true trong effect bên dưới
  });

  const mediaPlayer = useVideoPlayer(trailer, (p) => {
    p.showNowPlayingNotification = true;
  });

  const [showTrailer, setShowTrailer] = useState(true);

  // Autoplay trailer khi đang hiển thị overlay
  useEffect(() => {
    if (showTrailer) {
      trailerPlayer.play();
    } else {
      trailerPlayer.pause();
    }
  }, [showTrailer, trailerPlayer]);

  // Hành vi nút Play: ẩn trailer overlay -> fullscreen + play (mediaPlayer)
  const onPlayMediaPressed = async () => {
    setShowTrailer(false);   // MediaHeader sẽ pause trailer qua onExitFullscreen
    trailerPlayer.pause();

    // Phát trailer bằng mediaPlayer ở dưới và vào fullscreen
    videoViewRef.current?.enterFullscreen();
    mediaPlayer.play();
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        {/* Header video: dùng MediaHeader của bạn */}
        <MediaHeader
          thumbnail={thumbnail}
          trailerPlayer={trailerPlayer}
          mediaPlayer={mediaPlayer}
          videoViewRef={videoViewRef}
          showTrailer={showTrailer}
          onExitFullscreen={() => setShowTrailer(true)} // khi thoát fullscreen -> đảm bảo trailer ẩn
        />

        {/* Thông tin + Play */}
        <View style={{ paddingHorizontal: 12, paddingTop: 10 }}>
          <MediaInfo
            title={title}
            releaseYear={releaseYear}
            ageRestriction={ageRestriction}
            duration={duration}
            description={description}
            type={type}
            nrOfSeasons={nrOfSeasonsPlanned}
            onPlayMediaPressed={onPlayMediaPressed}
          />

          {/* Thêm thông tin phát hành */}
          {releaseDate && (
            <View style={styles.metaWrap}>
              <Text style={styles.metaLabel}>Ra mắt: </Text>
              <Text style={styles.metaValue}>{releaseDate}</Text>
            </View>
          )}

          <Text style={styles.note}>
            Lưu ý: Mục "Sắp ra mắt" chỉ cho phép xem trailer và mô tả. Không có video full.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  metaWrap: { flexDirection: 'row', gap: 6, marginTop: 8 },
  metaLabel: { color: 'lightgrey' },
  metaValue: { color: 'white', fontWeight: '600' },
  note: { color: 'lightgrey', fontStyle: 'italic', fontSize: 12, marginTop: 10 },
});
