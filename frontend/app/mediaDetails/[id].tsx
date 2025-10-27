import { useLocalSearchParams } from "expo-router";
import { View, Text, FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import mediaDetailedList from "../../assets/data/mediaDetailedList.json";
import MediaInfo from "../../components/MediaDetails/MediaInfo";
import { useVideoPlayer, VideoView } from "expo-video";
import MediaHeader from "../../components/MediaDetails/MediaHeader";
import { useEffect, useMemo, useRef, useState } from "react";
import SeasonSelector from "../../components/MediaDetails/SeasonSelector";
import { Episode } from "../../components/types";
import EpisodeListItem from "../../components/EpisodeListItem";

// NEW: tiến trình xem
import {
  usePlaybackStore,
  progressKeyForMovie,
  progressKeyForEpisode,
} from "../../src/usePlaybackStore";

export default function MediaDetails() {
    const { id } = useLocalSearchParams();
    const [isMenuVisible, setIsMenuVisible] = useState(false);

    // ====== Lấy mediaItem theo id ======
    const mediaItem = useMemo(() => mediaDetailedList.find((media) => media.id === id), [id]);

    if (!mediaItem) {
        return <Text style={{ color: 'white' }}>Media Item Was Not Found!</Text>;
    }

    const { title, releaseYear, ageRestriction, duration, description, type, seasons, trailer, videoUrl, thumbnail } =
        mediaItem;

  // ====== Season & Episodes ======
  const [selectedSeason, setSelectedSeason] = useState<string>("Season 1");

  // Khởi tạo episode list ngay từ lần render đầu để có videoSource sớm (tránh flicker)
  const initialEpisodes: Episode[] =
    type === "TV_SERIES"
      ? seasons?.find((s) => s.seasonName === "Season 1")?.episodes ?? []
      : [];

  const [seasonEpisodes, setSeasonEpisodes] = useState<Episode[]>(
    initialEpisodes
  );
  const [episodeLoadingId, setEpisodeLoadingId] = useState<string | null>(null);

  useEffect(() => {
    if (type !== "TV_SERIES") return;
    const season = seasons?.find(
      (seasonItem) => seasonItem.seasonName === selectedSeason
    );
    setSeasonEpisodes(season?.episodes || []);
  }, [selectedSeason, seasons, type]);

  // ====== Trailer hiển thị phủ trên media chính lúc đầu ======
  const [showTrailer, setShowTrailer] = useState<boolean>(true);

  // ====== Video refs ======
  const videoViewRef = useRef<VideoView | null>(null);

  // Xác định nguồn video cho media chính
  const firstEpisode = useMemo(
    () => (type === "TV_SERIES" ? seasonEpisodes?.[0] : undefined),
    [type, seasonEpisodes]
  );
  const initialSource =
    type === "MOVIE" ? videoUrl : firstEpisode?.videoUrl ?? undefined;

  if (!initialSource) {
    return <Text style={{ color: "white" }}>Video Source Was Not Found!</Text>;
  }

    // ====== Players ======
    const trailerPlayer = useVideoPlayer(trailer, (player) => {
        player.currentTime = 10;
        player.play(); // Trailer auto-play (không lưu tiến trình)
    });

  const mediaPlayer = useVideoPlayer(initialSource, (player) => {
    player.showNowPlayingNotification = true;
  });

    // ====== Store tiến trình ======
    const saveProgress = usePlaybackStore((s) => s.setProgress);
    const getProgress = usePlaybackStore((s) => s.getProgressByKey);
    const removeProgress = usePlaybackStore((s) => s.removeProgress);

    // Episode hiện tại (với series)
    const [currentEpisodeId, setCurrentEpisodeId] = useState<string | undefined>(undefined);

  // ====== Khôi phục tiến trình (resume) cho media chính, không áp dụng cho trailer ======
  useEffect(() => {
    // Movie: resume theo movie:<id>
    if (type === "MOVIE") {
      const key = progressKeyForMovie(mediaItem.id);
      const saved = getProgress(key);
      if (
        saved &&
        saved.duration > 0 &&
        saved.position > 0 &&
        saved.position < saved.duration - 5
      ) {
        try {
          mediaPlayer.currentTime = saved.position;
        } catch {}
      }
      return;
    }

    // TV_SERIES: resume theo tập đang chọn (nếu đã chọn), nếu chưa chọn thì theo tập đầu của season hiện tại
    if (type === "TV_SERIES") {
      const epId = currentEpisodeId ?? firstEpisode?.id;
      if (!epId) return;
      const key = progressKeyForEpisode(mediaItem.id, epId);
      const saved = getProgress(key);
      if (
        saved &&
        saved.duration > 0 &&
        saved.position > 0 &&
        saved.position < saved.duration - 5
      ) {
        try {
          mediaPlayer.currentTime = saved.position;
        } catch {}
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mediaItem.id, type, currentEpisodeId, firstEpisode?.id]);

    // ====== Định kỳ lưu tiến trình media chính (2s/lần). Không đụng trailer ======
    const progressTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    // Clear trước khi set lại
    if (progressTimerRef.current) {
      clearInterval(progressTimerRef.current);
      progressTimerRef.current = null;
    }

        progressTimerRef.current = setInterval(() => {
            try {
                const cur = mediaPlayer.currentTime ?? 0;
                const dur = mediaPlayer.duration ?? 0;
                if (!dur || dur < 1) return; // tránh lưu khi chưa có duration

                if (type === 'MOVIE') {
                    const key = progressKeyForMovie(mediaItem.id);
                    const percent = cur / dur;

                    // gần xong -> xoá tiến trình
                    if (percent >= 0.98) {
                        removeProgress(key);
                        return;
                    }

          saveProgress(key, {
            position: cur,
            duration: dur,
            mediaType: "MOVIE",
            updatedAt: Date.now(),
          });
        } else if (type === "TV_SERIES") {
          const epId = currentEpisodeId ?? firstEpisode?.id;
          if (!epId) return;
          const key = progressKeyForEpisode(mediaItem.id, epId);
          const percent = cur / dur;

                    if (percent >= 0.98) {
                        removeProgress(key);
                        return;
                    }

                    saveProgress(key, {
                        position: cur,
                        duration: dur,
                        mediaType: 'TV_SERIES',
                        episodeId: epId,
                        updatedAt: Date.now(),
                    });
                }
            } catch {}
        }, 2000);

    return () => {
      if (progressTimerRef.current) {
        clearInterval(progressTimerRef.current);
        progressTimerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mediaItem.id, type, currentEpisodeId, firstEpisode?.id]);

  // ====== Play hành vi: ẩn trailer, có thể thay source nếu chọn tập khác, rồi fullscreen + play ======
  const [isSwitching, setIsSwitching] = useState(false);

<<<<<<< HEAD
  const onPlayMediaPressed = useCallback(
    async (video?: string, episodeId?: string) => {
      if (isSwitching) return; // tránh replaceAsync chồng nhau khi người dùng bấm liên tục

      // 1) Ẩn trailer và pause nó (không lưu trailer)
      setShowTrailer(false);
      trailerPlayer.pause();
=======
  const onPlayMediaPressed = async (video?: string, episodeId?: string) => {
    // 1) Ẩn trailer và pause nó (không lưu trailer)
    setShowTrailer(false);
    trailerPlayer.pause();
>>>>>>> eb1e7615281e5d9852a764841df111e8853605a8

    // 2) Nếu chọn tập khác -> thay source + set episode id để tracking
    if (video && episodeId) {
      setEpisodeLoadingId(episodeId);
      setIsSwitching(true);
      setCurrentEpisodeId(episodeId);
      await mediaPlayer.replaceAsync(video);
      setIsSwitching(false);
      setEpisodeLoadingId(null);
    } else if (type === "TV_SERIES" && firstEpisode?.id) {
      // Ấn nút "Play" khi đang ở series: play tập đầu của season hiện tại
      setCurrentEpisodeId(firstEpisode.id);
    }

<<<<<<< HEAD
      // 3) Fullscreen + play media chính
      videoViewRef.current?.enterFullscreen();
      mediaPlayer.play();
    },
    [trailerPlayer, mediaPlayer, type, isSwitching]
  );

  // ==== FlatList ref + scroll về đầu khi đổi season (không remount list) ====
  const listRef = useRef<FlatList<Episode>>(null);

  const handleSeasonChange = useCallback((newSeason: string) => {
    // Đợi RN xử lý xong toàn bộ tương tác/animation (Portal của Menu) rồi mới set state nặng
    InteractionManager.runAfterInteractions(() => {
      setSelectedSeason(newSeason);
      // Sau khi state áp dụng, đợi layout ổn định rồi scroll về đầu
      requestAnimationFrame(() => {
        listRef.current?.scrollToOffset({ offset: 0, animated: false });
      });
    });
  }, []);

  // renderItem ổn định
  const renderItem = useCallback(
    ({ item }: { item: Episode }) => (
      <EpisodeListItem
        episode={item}
        onPlayMediaPressed={onPlayMediaPressed}
        isEpisodeLoading={isSwitching}
      />
    ),
    [onPlayMediaPressed, isSwitching]
  );

  // Header ổn định
  const listHeader = useMemo(
    () => (
      <View style={{ padding: 10, gap: 5 }}>
        <MediaInfo
          title={title}
          releaseYear={releaseYear}
          ageRestriction={ageRestriction}
          duration={duration}
          description={description}
          type={type}
          nrOfSeasons={seasons?.length}
          onPlayMediaPressed={onPlayMediaPressed}
        />

        {type === "TV_SERIES" && !!seasons && (
          <SeasonSelector
            seasons={seasons}
            selectedSeason={selectedSeason}
            setSelectedSeason={handleSeasonChange}
          />
        )}
      </View>
    ),
    [
      title,
      releaseYear,
      ageRestriction,
      duration,
      description,
      type,
      seasons,
      selectedSeason,
      onPlayMediaPressed,
      handleSeasonChange,
    ]
  );
=======
    // 3) Fullscreen + play media chính
    videoViewRef.current?.enterFullscreen();
    mediaPlayer.play();
  };
>>>>>>> eb1e7615281e5d9852a764841df111e8853605a8

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <MediaHeader
        thumbnail={thumbnail}
        trailerPlayer={trailerPlayer}
        mediaPlayer={mediaPlayer}
        videoViewRef={videoViewRef}
        showTrailer={showTrailer}
        onExitFullscreen={() => setShowTrailer(false)}
      />

      <FlatList
        data={seasonEpisodes}
        keyExtractor={(item) => item.id}
<<<<<<< HEAD
        renderItem={renderItem}
        ListHeaderComponent={listHeader}
        // ====== Tối ưu hiệu năng (an toàn) ======
        initialNumToRender={6}
        maxToRenderPerBatch={10}
        windowSize={7}
        
=======
        renderItem={({ item }) => (
          <EpisodeListItem
            episode={item}
            onPlayMediaPressed={onPlayMediaPressed}
            isEpisodeLoading={episodeLoadingId === item.id || isSwitching}
          />
        )}
        ListHeaderComponent={
          <View style={{ padding: 10, gap: 5 }}>
            <MediaInfo
              title={title}
              releaseYear={releaseYear}
              ageRestriction={ageRestriction}
              duration={duration}
              description={description}
              type={type}
              nrOfSeasons={seasons?.length}
              onPlayMediaPressed={onPlayMediaPressed}
            />

            {type === "TV_SERIES" && !!seasons && (
              <SeasonSelector
                seasons={seasons}
                selectedSeason={selectedSeason}
                setSelectedSeason={setSelectedSeason}
              />
            )}
          </View>
        }
>>>>>>> eb1e7615281e5d9852a764841df111e8853605a8
      />
    </SafeAreaView>
  );
}
