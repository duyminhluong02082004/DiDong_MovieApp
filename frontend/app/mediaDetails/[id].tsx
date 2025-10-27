import { useLocalSearchParams } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, InteractionManager, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import mediaDetailedList from '../../assets/data/mediaDetailedList.json';
import EpisodeListItem from '../components/EpisodeListItem';
import MediaHeader from '../components/media/MediaHeader';
import MediaInfo from '../components/media/MediaInfo';
import SeasonSelector from '../components/media/SeasonSelector';
import { Episode } from '../components/types';

// NEW: tiến trình xem
import { progressKeyForEpisode, progressKeyForMovie, usePlaybackStore } from '@/store/usePlaybackStore';

const EST_ITEM_HEIGHT = 140; // ước lượng chiều cao mỗi item để tối ưu getItemLayout

export default function MediaDetails() {
    const { id } = useLocalSearchParams();

    // ====== Lấy mediaItem theo id ======
    const mediaItem = useMemo(() => mediaDetailedList.find((media) => media.id === id), [id]);

    if (!mediaItem) {
        return <Text style={{ color: 'white' }}>Media Item Was Not Found!</Text>;
    }

    const { title, releaseYear, ageRestriction, duration, description, type, seasons, trailer, videoUrl, thumbnail } =
        mediaItem;

    // ====== Season & Episodes ======
    const [selectedSeason, setSelectedSeason] = useState<string>(() => {
        // ưu tiên season đầu tiên nếu có, fallback "Season 1"
        return seasons?.[0]?.seasonName ?? 'Season 1';
    });

    // Tính danh sách tập theo season đã chọn
    const seasonEpisodes: Episode[] = useMemo(() => {
        if (type !== 'TV_SERIES') return [];
        const found = seasons?.find((s) => s.seasonName === selectedSeason);
        return found?.episodes ?? [];
    }, [type, seasons, selectedSeason]);

    // Trailer hiển thị phủ trên media chính lúc đầu
    const [showTrailer, setShowTrailer] = useState<boolean>(true);

    // Video refs
    const videoViewRef = useRef<VideoView | null>(null);

    // Episode đầu của season đang chọn -> lưu trong ref để không làm callback tái tạo mỗi lần đổi season
    const firstEpRef = useRef<{ id?: string; url?: string }>({});

    useEffect(() => {
        if (type === 'TV_SERIES') {
            const ep = seasonEpisodes?.[0] ?? seasons?.[0]?.episodes?.[0];
            firstEpRef.current = { id: ep?.id, url: ep?.videoUrl };
        } else {
            firstEpRef.current = {};
        }
    }, [type, seasonEpisodes, seasons]);

    // Nguồn video KHỞI TẠO CHO MEDIA CHÍNH (ổn định 1 lần)
    const initialPlayerSourceRef = useRef<string | undefined>(undefined);
    if (initialPlayerSourceRef.current === undefined) {
        if (type === 'MOVIE') {
            initialPlayerSourceRef.current = videoUrl;
        } else if (type === 'TV_SERIES') {
            const firstSeasonFirstEpisode = seasons?.[0]?.episodes?.[0]?.videoUrl ?? firstEpRef.current.url;
            initialPlayerSourceRef.current = firstSeasonFirstEpisode;
        }
    }

    if (!initialPlayerSourceRef.current) {
        return <Text style={{ color: 'white' }}>Video Source Was Not Found!</Text>;
    }

    // ====== Players ======
    const trailerPlayer = useVideoPlayer(trailer, (player) => {
        player.currentTime = 10;
        player.play(); // Trailer auto-play (không lưu tiến trình)
    });

    // Player chính được khởi tạo MỘT LẦN với source ổn định
    const mediaPlayer = useVideoPlayer(initialPlayerSourceRef.current, (player) => {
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
        try {
            if (type === 'MOVIE') {
                const key = progressKeyForMovie(mediaItem.id);
                const saved = getProgress(key);
                if (saved && saved.duration > 0 && saved.position > 0 && saved.position < saved.duration - 5) {
                    mediaPlayer.currentTime = saved.position;
                }
                return;
            }

            // TV_SERIES
            if (type === 'TV_SERIES') {
                const baseEpisodeId = currentEpisodeId ?? seasons?.[0]?.episodes?.[0]?.id;
                if (!baseEpisodeId) return;
                const key = progressKeyForEpisode(mediaItem.id, baseEpisodeId);
                const saved = getProgress(key);
                if (saved && saved.duration > 0 && saved.position > 0 && saved.position < saved.duration - 5) {
                    mediaPlayer.currentTime = saved.position;
                }
            }
        } catch {}
        // ❗ Không phụ thuộc seasons để tránh seek khi chỉ đổi season
    }, [mediaItem.id, type, currentEpisodeId, getProgress, mediaPlayer]);

    // ====== Định kỳ lưu tiến trình media chính (2s/lần). Không đụng trailer ======
    const progressTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

    useEffect(() => {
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
                        mediaType: 'MOVIE',
                        updatedAt: Date.now(),
                    });
                } else if (type === 'TV_SERIES') {
                    const epId = currentEpisodeId ?? seasons?.[0]?.episodes?.[0]?.id;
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
        // ❗ Không phụ thuộc seasons để tránh reset timer khi chỉ đổi season
    }, [mediaItem.id, type, currentEpisodeId, removeProgress, saveProgress, mediaPlayer]);

    // ====== Play hành vi: ẩn trailer, thay source khi cần, rồi fullscreen + play ======
    const [isSwitching, setIsSwitching] = useState(false);

<<<<<<< HEAD
    const onPlayMediaPressed = useCallback(
        async (video?: string, episodeId?: string) => {
            // 1) Ẩn trailer và pause nó (không lưu trailer)
            setShowTrailer(false);
            trailerPlayer.pause();
=======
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
>>>>>>> 542ba929c8ab94ea68081042b0d66c81d2562614

            // 2) Nếu chọn tập khác -> thay source + set episode id để tracking
            if (video && episodeId) {
                setIsSwitching(true);
                setCurrentEpisodeId(episodeId);
                try {
                    await mediaPlayer.replaceAsync(video);
                } finally {
                    setIsSwitching(false);
                }
            } else if (type === 'TV_SERIES') {
                // Ấn nút "Play" khi đang ở series: play tập đầu của season đang chọn (lấy từ ref để không làm callback re-create)
                const { id: epId, url: epUrl } = firstEpRef.current;
                if (epId && epUrl) {
                    setIsSwitching(true);
                    setCurrentEpisodeId(epId);
                    try {
                        await mediaPlayer.replaceAsync(epUrl);
                    } finally {
                        setIsSwitching(false);
                    }
                }
            }

<<<<<<< HEAD
            // 3) Fullscreen + play media chính
            videoViewRef.current?.enterFullscreen();
            mediaPlayer.play();
        },
        [trailerPlayer, mediaPlayer, type],
    );
=======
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
>>>>>>> 542ba929c8ab94ea68081042b0d66c81d2562614

    // ==== FlatList ref + scroll về đầu khi đổi season (không remount list) ====
    const listRef = useRef<FlatList<Episode>>(null);

<<<<<<< HEAD
    const handleSeasonChange = useCallback((newSeason: string) => {
        // Defer để tránh jank khi Menu đóng
        InteractionManager.runAfterInteractions(() => {
            setSelectedSeason(newSeason);
            // đợi layout xong rồi scroll về đầu
            requestAnimationFrame(() => {
                listRef.current?.scrollToOffset({ offset: 0, animated: false });
            });
        });
    }, []);

    // renderItem ổn định
    const renderItem = useCallback(
        ({ item }: { item: Episode }) => (
            <EpisodeListItem episode={item} onPlayMediaPressed={onPlayMediaPressed} isEpisodeLoading={isSwitching} />
        ),
        [onPlayMediaPressed, isSwitching],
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

                {type === 'TV_SERIES' && !!seasons && (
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
        ],
    );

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
                ref={listRef}
                data={seasonEpisodes}
                extraData={selectedSeason} // cập nhật list mà KHÔNG remount
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                ListHeaderComponent={listHeader}
                // ====== Tối ưu hiệu năng ======
                initialNumToRender={6}
                maxToRenderPerBatch={8}
                windowSize={5}
                updateCellsBatchingPeriod={50}
                removeClippedSubviews
                getItemLayout={(_, index) => ({
                    length: EST_ITEM_HEIGHT,
                    offset: EST_ITEM_HEIGHT * index,
                    index,
                })}
            />
        </SafeAreaView>
    );
=======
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
>>>>>>> 542ba929c8ab94ea68081042b0d66c81d2562614
}
