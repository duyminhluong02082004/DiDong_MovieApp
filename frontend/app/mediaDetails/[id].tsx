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
import InlineVideoControls from '../components/media/InlineVideoControls';
import SubtitleOverlay from '../components/media/SubtitleOverlay';
import { Episode } from '../components/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useLanguageStore } from '@/store/useLanguageStore';
import { getMediaTranslation, getEpisodeTranslation } from '@/utils/mediaTranslationHelpers';

// NEW: tiến trình xem
import { progressKeyForEpisode, progressKeyForMovie, usePlaybackStore } from '@/store/usePlaybackStore';

// NEW: Subtitle support
import { fetchAndParseSRT, getCurrentSubtitle, SubtitleCue } from '@/utils/srtParser';

export default function MediaDetails() {
    const { id } = useLocalSearchParams();
    const { user } = useAuthStore();
    const { language } = useLanguageStore();

    // ====== Lấy mediaItem theo id ======
    const mediaItem = useMemo(() => mediaDetailedList.find((media) => media.id === id), [id]);

    if (!mediaItem) {
        return <Text style={{ color: 'white' }}>Media Item Was Not Found!</Text>;
    }

    // Get translated content
    const mediaTranslation = getMediaTranslation(mediaItem.id, language);
    const title = mediaTranslation.title || mediaItem.title;
    const description = mediaTranslation.description || mediaItem.description;

    const { releaseYear, ageRestriction, duration, type, seasons, trailer, videoUrl, thumbnail, subtitle } =
        mediaItem;

    // ====== Subtitle State ======
    const [subtitleCues, setSubtitleCues] = useState<SubtitleCue[]>([]);
    const [currentSubtitle, setCurrentSubtitle] = useState<string>('');
    const [subtitlesEnabled, setSubtitlesEnabled] = useState<boolean>(true);
    const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
    const [currentSubtitleUrl, setCurrentSubtitleUrl] = useState<string | undefined>(undefined);

    // Load subtitles if available (for MOVIE or current episode)
    useEffect(() => {
        const subtitleToLoad = currentSubtitleUrl || subtitle;
        if (subtitleToLoad) {
            const loadSubtitles = async () => {
                const cues = await fetchAndParseSRT(subtitleToLoad);
                setSubtitleCues(cues);
            };
            loadSubtitles();
        } else {
            setSubtitleCues([]);
        }
    }, [currentSubtitleUrl, subtitle]);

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

    // Update subtitle text based on current playback time (every 100ms for smooth subtitle updates)
    useEffect(() => {
        if (!subtitlesEnabled || subtitleCues.length === 0) {
            setCurrentSubtitle('');
            return;
        }

        const interval = setInterval(() => {
            const currentTime = mediaPlayer.currentTime ?? 0;
            const subtitle = getCurrentSubtitle(subtitleCues, currentTime);
            setCurrentSubtitle(subtitle);
        }, 250); // Changed from 100ms to 250ms to reduce lag

        return () => clearInterval(interval);
    }, [mediaPlayer, subtitleCues, subtitlesEnabled]);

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

    const onPlayMediaPressed = useCallback(
        async (video?: string, episodeId?: string, episodeSubtitle?: string) => {
            if (isSwitching) return; // tránh replaceAsync chồng nhau khi người dùng bấm liên tục

            // 1) Ẩn trailer và pause nó (không lưu trailer)
            setShowTrailer(false);
            trailerPlayer.pause();

            // 2) Nếu chọn tập khác -> thay source + set episode id để tracking
            if (video && episodeId) {
                setIsSwitching(true);
                setCurrentEpisodeId(episodeId);
                setCurrentSubtitleUrl(episodeSubtitle);
                try {
                    await mediaPlayer.replaceAsync(video);
                } finally {
                    setIsSwitching(false);
                }
            } else if (type === 'TV_SERIES') {
                // Ấn nút "Play" khi đang ở series: play tập đầu của season đang chọn (lấy từ ref để không làm callback re-create)
                const firstEp = seasonEpisodes?.[0] ?? seasons?.[0]?.episodes?.[0];
                if (firstEp) {
                    setIsSwitching(true);
                    setCurrentEpisodeId(firstEp.id);
                    setCurrentSubtitleUrl(firstEp.subtitle);
                    try {
                        await mediaPlayer.replaceAsync(firstEp.videoUrl);
                    } finally {
                        setIsSwitching(false);
                    }
                }
            } else {
                // MOVIE: reset subtitle URL về undefined để dùng subtitle từ mediaItem
                setCurrentSubtitleUrl(undefined);
            }

            // 3) Fullscreen + play media chính
            setIsFullscreen(true);
            mediaPlayer.play();
        },
        [trailerPlayer, mediaPlayer, type, isSwitching, seasonEpisodes, seasons],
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
            user && <EpisodeListItem episode={item} onPlayMediaPressed={onPlayMediaPressed} isEpisodeLoading={isSwitching} />
        ),
        [onPlayMediaPressed, isSwitching, user],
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

                {type === 'TV_SERIES' && !!seasons && user &&(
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
            user
        ],
    );

    return (
        <SafeAreaView style={{ flex: 1 }}>
            {/* Single VideoView - luôn mounted, chỉ thay đổi size */}
            <View style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: isFullscreen ? 0 : undefined,
                height: isFullscreen ? '100%' : 226,
                zIndex: isFullscreen ? 9999 : (showTrailer ? 0 : 2),
                backgroundColor: 'black',
            }}>
                {/* VideoView luôn hiển thị khi không phải trailer */}
                {!showTrailer && (
                    <VideoView
                        ref={videoViewRef}
                        style={{ width: '100%', height: '100%' }}
                        player={mediaPlayer}
                        nativeControls={false}
                        contentFit="contain"
                    />
                )}

                {/* Controls và subtitles */}
                {!showTrailer && (
                    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
                        <InlineVideoControls
                            player={mediaPlayer}
                            onFullscreen={() => setIsFullscreen(!isFullscreen)}
                            subtitlesEnabled={subtitlesEnabled}
                            onToggleSubtitles={(subtitle || currentSubtitleUrl) ? () => setSubtitlesEnabled(!subtitlesEnabled) : undefined}
                            showTrailer={showTrailer}
                            isFullscreen={isFullscreen}
                        />
                        {subtitlesEnabled && currentSubtitle && (
                            <SubtitleOverlay text={currentSubtitle} isFullscreen={isFullscreen} />
                        )}
                    </View>
                )}
            </View>

            <MediaHeader
                thumbnail={thumbnail}
                trailerPlayer={trailerPlayer}
                showTrailer={showTrailer}
            />

            <FlatList
                // key={selectedSeason} // ← Nếu thiết bị yếu vẫn đơ, bật dòng này để force remount list mỗi lần đổi season
                ref={listRef}
                data={seasonEpisodes}
                extraData={selectedSeason} // cập nhật list mà KHÔNG remount
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                ListHeaderComponent={listHeader}
                // ====== Tối ưu hiệu năng (an toàn) ======
                initialNumToRender={6}
                maxToRenderPerBatch={10}
                windowSize={7}
                updateCellsBatchingPeriod={16}
                // removeClippedSubviews // ← tạm tháo để tránh white-screen/hard-freeze khi swap nhanh
                // getItemLayout={...}   // ← bỏ vì item không chắc chắn fixed-height
            />
        </SafeAreaView>
    );
}
