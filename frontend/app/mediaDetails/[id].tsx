import * as mediaLikeAPI from '@/api/mediaLike.api';
import { useAuthStore } from '@/store/useAuthStore';
import { useLanguageStore } from '@/store/useLanguageStore';
import { IEpisode } from '@/types/backend';
import { getMediaTranslation } from '@/utils/mediaTranslationHelpers';
import { translations } from '@/utils/translations';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, FlatList, InteractionManager, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ChristmasSnowfall from '../components/ChristmasSnowfall';
import CommentSection from '../components/CommentSection';
import EpisodeListItem from '../components/EpisodeListItem';
import InlineVideoControls from '../components/media/InlineVideoControls';
import MediaHeader from '../components/media/MediaHeader';
import MediaInfo from '../components/media/MediaInfo';
import SeasonSelector from '../components/media/SeasonSelector';
import SubtitleOverlay from '../components/media/SubtitleOverlay';

// NEW: tiến trình xem
import { progressKeyForEpisode, progressKeyForMovie, usePlaybackStore } from '@/store/usePlaybackStore';

// NEW: Subtitle support
import { useMediaStore } from '@/store/useMediaStore';
import { fetchAndParseSRT, getCurrentSubtitle, SubtitleCue } from '@/utils/srtParser';

export default function MediaDetails() {
    const { id } = useLocalSearchParams();
    const { user, token } = useAuthStore();
    const { language } = useLanguageStore();
    const { currentMedia, getMediaById } = useMediaStore();
    const t = translations[language];

    // ====== Subtitle State ======
    const [subtitleCues, setSubtitleCues] = useState<SubtitleCue[]>([]);
    const [currentSubtitle, setCurrentSubtitle] = useState<string>('');
    const [subtitlesEnabled, setSubtitlesEnabled] = useState<boolean>(true);
    const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
    const [currentSubtitleUrl, setCurrentSubtitleUrl] = useState<string | undefined>(undefined);

    // ====== Like State ======
    const [isLiked, setIsLiked] = useState(false);
    const [likeCount, setLikeCount] = useState(0);

    // ====== Season & Episodes ======
    const [selectedSeason, setSelectedSeason] = useState<string>(() => {
        // ưu tiên season đầu tiên nếu có, fallback "Season 1"
        return seasons?.[0]?.seasonName ?? 'Season 1';
    });

    // Trailer hiển thị phủ trên media chính lúc đầu
    const [showTrailer, setShowTrailer] = useState<boolean>(true);

    // Video refs
    const videoViewRef = useRef<VideoView | null>(null);

    // Episode đầu của season đang chọn -> lưu trong ref để không làm callback tái tạo mỗi lần đổi season
    const firstEpRef = useRef<{ id?: string; url?: string }>({});

    // Ref để track xem đã resume chưa (tránh seek nhiều lần)
    const hasResumedRef = useRef<string>('');

    // Get translated content
    const mediaTranslation = getMediaTranslation(
        currentMedia?.title || '',
        currentMedia?.description || '',
        language
    );
    const title = mediaTranslation.title;
    const description = mediaTranslation.description;

    const { category, type, releaseYear, ageRestriction, genres, thumbnail, trailer, episode, seasons } =
        currentMedia || {};

    // ====== Lấy mediaItem theo id ======
    // const mediaItem = useMemo(() => mediaDetailedList.find((media) => media.id === id), [id]);
    useEffect(() => {
        const fetchData = async () => {
            await getMediaById(id as string);
        };
        if (id) {
            fetchData();
        }
    }, [id, getMediaById]);

    // Reset resume flag khi chuyển sang media khác
    useEffect(() => {
        hasResumedRef.current = '';
        currentPlayerUrlRef.current = ''; // ✅ Reset URL tracking
        // Reset các state về mặc định
        setShowTrailer(true);
        setCurrentEpisodeId(undefined);
        setCurrentSubtitleUrl(undefined);
        setIsFullscreen(false);
    }, [id]);

    // Load subtitles if available (for MOVIE or current episode)
    useEffect(() => {
        const subtitleToLoad = currentSubtitleUrl || episode?.subtitle;
        if (subtitleToLoad) {
            const loadSubtitles = async () => {
                const cues = await fetchAndParseSRT(subtitleToLoad);
                setSubtitleCues(cues);
            };
            loadSubtitles();
        } else {
            setSubtitleCues([]);
        }
    }, [currentSubtitleUrl, episode?.subtitle]);

    // ====== Fetch Like Status ======
    useEffect(() => {
        const fetchLikeStatus = async () => {
            if (user && token && id) {
                try {
                    const response = await mediaLikeAPI.getMediaLikeStatus(id as string, token);
                    // Response structure: { data: { data: { isLiked, likeCount }, message }, ... }
                    const result = response.data?.data || response.data || response;
                    setIsLiked(result.isLiked);
                    setLikeCount(result.likeCount);
                } catch (error) {
                    console.error('Error fetching like status:', error);
                    // Reset về default nếu lỗi
                    setIsLiked(false);
                    setLikeCount(0);
                }
            } else {
                // Reset về default nếu không có user
                setIsLiked(false);
                setLikeCount(0);
            }
        };
        fetchLikeStatus();
    }, [id, user, token]);

    // Tính danh sách tập theo season đã chọn
    const seasonEpisodes: IEpisode[] = useMemo(() => {
        if (type !== 'TV_SERIES') return [];
        const found = seasons?.find((s) => s.seasonName === selectedSeason);
        return found?.episodes ?? [];
    }, [type, seasons, selectedSeason]);

    useEffect(() => {
        if (type === 'TV_SERIES') {
            const ep = seasonEpisodes?.[0] ?? seasons?.[0]?.episodes?.[0];
            firstEpRef.current = { id: ep?._id, url: ep?.videoUrl };
        } else {
            firstEpRef.current = {};
        }
    }, [type, seasonEpisodes, seasons]);

    // Nguồn video cho media hiện tại - tính toán mỗi khi currentMedia thay đổi
    const currentVideoSource = useMemo(() => {
        if (!currentMedia) return undefined;
        
        if (type === 'MOVIE') {
            return episode?.videoUrl;
        } else if (type === 'TV_SERIES') {
            return seasons?.[0]?.episodes?.[0]?.videoUrl;
        }
        return undefined;
    }, [currentMedia, type, episode?.videoUrl, seasons]);

    // ====== Players ======
    const trailerPlayer = useVideoPlayer(trailer || '', (player) => {
        player.currentTime = 10;
        player.play(); // Trailer auto-play (không lưu tiến trình)
    });

    // Player chính - sử dụng source tính toán
    const mediaPlayer = useVideoPlayer(currentVideoSource || '', (player) => {
        player.showNowPlayingNotification = true;
    });

    // Track URL hiện tại ngay khi source thay đổi
    useEffect(() => {
        if (currentVideoSource) {
            currentPlayerUrlRef.current = currentVideoSource;
            console.log('🎬 Player URL updated to:', currentVideoSource);
        }
    }, [currentVideoSource]);

    // Reset player khi chuyển sang media khác (CHỈ khi id thay đổi)
    const prevIdRef = useRef<string | string[] | undefined>(undefined);
    useEffect(() => {
        // Skip lần đầu mount
        if (prevIdRef.current === undefined) {
            prevIdRef.current = id;
            return;
        }

        // Chỉ chạy khi id thực sự thay đổi
        if (prevIdRef.current !== id) {
            console.log('🔄 Switching media from', prevIdRef.current, 'to', id);
            prevIdRef.current = id;

            // Đợi currentMedia được fetch xong
            const checkAndReplace = setInterval(() => {
                if (currentMedia && currentMedia._id === id) {
                    clearInterval(checkAndReplace);
                    
                    // Tính source mới
                    const newSource = type === 'MOVIE' ? episode?.videoUrl : seasons?.[0]?.episodes?.[0]?.videoUrl;

                    if (newSource) {
                        console.log('📹 New source:', newSource);
                        
                        // Reset state trước khi replace
                        setShowTrailer(true); // Reset về trailer
                        setCurrentEpisodeId(undefined); // Reset episode ID
                        setCurrentSubtitleUrl(undefined); // Reset subtitle
                        hasResumedRef.current = ''; // Reset resume flag
                        currentPlayerUrlRef.current = newSource; // ✅ Track URL mới

                        // Reset và replace source
                        const replaceSource = async () => {
                            try {
                                mediaPlayer.pause();
                                mediaPlayer.currentTime = 0;
                                await mediaPlayer.replaceAsync(newSource);
                                console.log('✅ Replaced media source for new media:', newSource);
                            } catch (err) {
                                console.error('❌ Error replacing media source:', err);
                            }
                        };

                        replaceSource();
                    }
                }
            }, 100);

            // Timeout sau 5 giây nếu không load được
            setTimeout(() => clearInterval(checkAndReplace), 5000);
        }
    }, [id, currentMedia, type, episode?.videoUrl, seasons, mediaPlayer]);

    // ====== Handle Toggle Like ======
    const handleToggleLike = async () => {
        console.log('Toggle like clicked, user:', user, 'token:', token ? 'exists' : 'missing');

        if (!user || !token) {
            Alert.alert(t.loginToLike);
            return;
        }

        try {
            console.log('Calling toggleMediaLike API for mediaId:', id);
            const response = await mediaLikeAPI.toggleMediaLike(id as string, token);
            console.log('Toggle response:', response);

            // Response structure: { data: { data: { isLiked, likeCount }, message }, ... }
            const result = response.data?.data || response.data || response;
            console.log('Parsed result:', result);

            setIsLiked(result.isLiked);
            setLikeCount(result.likeCount);
            console.log('Updated state - isLiked:', result.isLiked, 'likeCount:', result.likeCount);
        } catch (error) {
            console.error('Error toggling like:', error);
            Alert.alert('Error', 'Failed to toggle like');
        }
    };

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
    const getLastWatchedEpisode = usePlaybackStore((s) => s.getLastWatchedEpisode);

    // Episode hiện tại (với series)
    const [currentEpisodeId, setCurrentEpisodeId] = useState<string | undefined>(undefined);

    // Track URL hiện tại của player để kiểm tra
    const currentPlayerUrlRef = useRef<string>('');

    // ====== Khôi phục tiến trình (resume) cho media chính, không áp dụng cho trailer ======
    useEffect(() => {
        // Tạo unique key để track media hiện tại
        const mediaKey = `${currentMedia?._id}-${type}-${currentEpisodeId || 'main'}`;

        // Nếu đã resume cho media này rồi, skip
        if (hasResumedRef.current === mediaKey) return;

        let timeoutId: ReturnType<typeof setTimeout>;
        let intervalId: ReturnType<typeof setInterval>;

        try {
            if (type === 'MOVIE') {
                const key = progressKeyForMovie(currentMedia?._id || '');
                const saved = getProgress(key);
                const expectedUrl = episode?.videoUrl;
                
                if (saved && saved.duration > 0 && saved.position > 0 && saved.position < saved.duration - 5 && expectedUrl) {
                    // Đợi cho player load xong duration VÀ đúng URL
                    let attempts = 0;
                    intervalId = setInterval(() => {
                        attempts++;
                        const playerDuration = mediaPlayer.duration ?? 0;
                        const currentUrl = currentPlayerUrlRef.current;
                        
                        // Timeout sau 50 lần thử (5 giây)
                        if (attempts > 50) {
                            clearInterval(intervalId);
                            hasResumedRef.current = mediaKey;
                            console.log('⏭️ Skip resume - timeout');
                            return;
                        }
                        
                        // Chỉ resume khi:
                        // 1. Player đã có duration
                        // 2. Duration gần đúng với saved duration (cho phép sai lệch 5%)
                        // 3. URL của player khớp với expected URL
                        // 4. Vẫn đang là media này
                        if (playerDuration > 0 && currentUrl === expectedUrl) {
                            const durationDiff = Math.abs(playerDuration - saved.duration) / saved.duration;
                            const currentKey = `${currentMedia?._id}-${type}-${currentEpisodeId || 'main'}`;
                            
                            if (durationDiff < 0.05 && hasResumedRef.current !== currentKey) {
                                clearInterval(intervalId);
                                timeoutId = setTimeout(() => {
                                    mediaPlayer.currentTime = saved.position;
                                    hasResumedRef.current = currentKey;
                                    console.log('✅ Resumed MOVIE at', saved.position, 'seconds for', expectedUrl);
                                }, 100);
                            }
                        }
                    }, 100);
                } else {
                    hasResumedRef.current = mediaKey;
                }
            }

            // TV_SERIES
            if (type === 'TV_SERIES') {
                const baseEpisodeId = currentEpisodeId ?? seasons?.[0]?.episodes?.[0]?._id;
                if (!baseEpisodeId) {
                    hasResumedRef.current = mediaKey;
                    return;
                }
                
                const key = progressKeyForEpisode(currentMedia?._id || '', baseEpisodeId);
                const saved = getProgress(key);
                const expectedUrl = currentEpisodeId 
                    ? seasonEpisodes.find(ep => ep._id === currentEpisodeId)?.videoUrl
                    : seasons?.[0]?.episodes?.[0]?.videoUrl;
                
                if (saved && saved.duration > 0 && saved.position > 0 && saved.position < saved.duration - 5 && expectedUrl) {
                    // Đợi cho player load xong duration VÀ đúng URL
                    let attempts = 0;
                    intervalId = setInterval(() => {
                        attempts++;
                        const playerDuration = mediaPlayer.duration ?? 0;
                        const currentUrl = currentPlayerUrlRef.current;
                        
                        if (attempts > 50) {
                            clearInterval(intervalId);
                            hasResumedRef.current = mediaKey;
                            console.log('⏭️ Skip resume - timeout');
                            return;
                        }
                        
                        if (playerDuration > 0 && currentUrl === expectedUrl) {
                            const durationDiff = Math.abs(playerDuration - saved.duration) / saved.duration;
                            const currentKey = `${currentMedia?._id}-${type}-${currentEpisodeId || 'main'}`;
                            
                            if (durationDiff < 0.05 && hasResumedRef.current !== currentKey) {
                                clearInterval(intervalId);
                                timeoutId = setTimeout(() => {
                                    mediaPlayer.currentTime = saved.position;
                                    hasResumedRef.current = currentKey;
                                    console.log('✅ Resumed TV_SERIES episode at', saved.position, 'seconds for', expectedUrl);
                                }, 100);
                            }
                        }
                    }, 100);
                } else {
                    hasResumedRef.current = mediaKey;
                }
            }
        } catch {}

        return () => {
            if (timeoutId) clearTimeout(timeoutId);
            if (intervalId) clearInterval(intervalId);
        };
        // ❗ Không phụ thuộc mediaPlayer để tránh loop
    }, [currentMedia?._id, type, currentEpisodeId, episode?.videoUrl, getProgress, seasons, seasonEpisodes, mediaPlayer]);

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
                    const key = progressKeyForMovie(currentMedia?._id || '');
                    const percent = cur / dur;

                    // gần xong -> xoá tiến trình
                    if (percent >= 0.98) {
                        removeProgress(key);
                        return;
                    }

                    saveProgress(
                        key,
                        {
                            position: cur,
                            duration: dur,
                            mediaType: 'MOVIE',
                            updatedAt: Date.now(),
                        },
                        currentMedia?._id, // Truyền mediaId để update watch history
                    );
                } else if (type === 'TV_SERIES') {
                    const epId = currentEpisodeId ?? seasons?.[0]?.episodes?.[0]?.id;
                    if (!epId) return;
                    const key = progressKeyForEpisode(currentMedia?._id || '', epId);
                    const percent = cur / dur;

                    if (percent >= 0.98) {
                        removeProgress(key);
                        return;
                    }

                    saveProgress(
                        key,
                        {
                            position: cur,
                            duration: dur,
                            mediaType: 'TV_SERIES',
                            episodeId: epId,
                            updatedAt: Date.now(),
                        },
                        currentMedia?._id, // Truyền mediaId để update watch history
                    );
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
    }, [currentMedia?._id, type, currentEpisodeId, removeProgress, saveProgress, mediaPlayer]);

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
                hasResumedRef.current = ''; // Reset resume flag trước khi switch
                currentPlayerUrlRef.current = video; // ✅ Track URL mới
                try {
                    await mediaPlayer.replaceAsync(video);
                } finally {
                    setIsSwitching(false);
                }
            } else if (type === 'TV_SERIES') {
                // ✅ Ấn nút "Play" cho series: tìm tập đã xem gần nhất, nếu không có thì play tập đầu
                const lastWatchedEpisodeId = getLastWatchedEpisode(currentMedia?._id || '');
                let episodeToPlay = seasonEpisodes?.[0] ?? seasons?.[0]?.episodes?.[0];
                
                // Tìm episode đã xem trong tất cả seasons
                if (lastWatchedEpisodeId) {
                    for (const season of seasons || []) {
                        const foundEpisode = season.episodes?.find(ep => ep._id === lastWatchedEpisodeId);
                        if (foundEpisode) {
                            episodeToPlay = foundEpisode;
                            // Cập nhật selected season để UI hiển thị đúng
                            if (season.seasonName !== selectedSeason) {
                                setSelectedSeason(season.seasonName);
                            }
                            break;
                        }
                    }
                }
                
                if (episodeToPlay) {
                    setIsSwitching(true);
                    setCurrentEpisodeId(episodeToPlay._id);
                    setCurrentSubtitleUrl(episodeToPlay.subtitle);
                    hasResumedRef.current = ''; // Reset resume flag trước khi switch
                    currentPlayerUrlRef.current = episodeToPlay.videoUrl; // ✅ Track URL mới
                    try {
                        await mediaPlayer.replaceAsync(episodeToPlay.videoUrl);
                    } finally {
                        setIsSwitching(false);
                    }
                }
            } else {
                // MOVIE: reset subtitle URL về undefined để dùng subtitle từ mediaItem
                setCurrentSubtitleUrl(undefined);
                if (episode?.videoUrl) {
                    currentPlayerUrlRef.current = episode.videoUrl; // ✅ Track URL
                }
            }

            // 3) Fullscreen + play media chính
            setIsFullscreen(true);
            mediaPlayer.play();
        },
        [trailerPlayer, mediaPlayer, type, isSwitching, seasonEpisodes, seasons, episode?.videoUrl, getLastWatchedEpisode, currentMedia?._id, selectedSeason],
    );

    // ==== FlatList ref + scroll về đầu khi đổi season (không remount list) ====
    const listRef = useRef<FlatList<IEpisode>>(null);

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
        ({ item }: { item: IEpisode }) =>
            user && (
                <EpisodeListItem
                    episode={item}
                    onPlayMediaPressed={onPlayMediaPressed}
                    isEpisodeLoading={isSwitching}
                />
            ),
        [onPlayMediaPressed, isSwitching, user],
    );

    // Header ổn định - tách Comment section ra để không re-render khi đổi season
    const headerContent = useMemo(
        () => (
            <>
                <MediaInfo
                    title={title || ''}
                    releaseYear={releaseYear || 18}
                    ageRestriction={ageRestriction || ''}
                    description={description || ''}
                    duration={Number(currentMedia?.episode?.duration) || 0}
                    type={type || ''}
                    nrOfSeasons={seasons?.length}
                    onPlayMediaPressed={onPlayMediaPressed}
                />

                {/* Like Button - Christmas Style */}
                <Pressable onPress={handleToggleLike} style={styles.likeButton}>
                    <View style={styles.likeIconContainer}>
                        <MaterialCommunityIcons
                            name="snowflake"
                            size={14}
                            color="#87CEEB"
                            style={styles.snowflakeIcon}
                        />
                        <Ionicons
                            name={isLiked ? 'heart' : 'heart-outline'}
                            size={26}
                            color={isLiked ? '#c41e3a' : '#FFD700'}
                        />
                    </View>
                    <Text style={[styles.likeText, isLiked && styles.likedText]}>
                        {likeCount} {likeCount === 1 ? t.like : t.likes}
                    </Text>
                    <MaterialCommunityIcons name="star" size={16} color="#FFD700" />
                </Pressable>

                {type === 'TV_SERIES' && !!seasons && user && (
                    <SeasonSelector
                        seasons={seasons}
                        selectedSeason={selectedSeason}
                        setSelectedSeason={handleSeasonChange}
                    />
                )}
            </>
        ),
        [
            title,
            releaseYear,
            ageRestriction,
            currentMedia?.episode?.duration,
            description,
            type,
            seasons,
            selectedSeason,
            onPlayMediaPressed,
            handleSeasonChange,
            user,
            isLiked,
            likeCount,
            handleToggleLike,
            t.like,
            t.likes,
        ],
    );

    // Comment section riêng biệt để không bị re-render khi đổi season
    const commentSection = useMemo(() => (id ? <CommentSection mediaId={id as string} /> : null), [id]);

    // Header ổn định
    const listHeader = useMemo(() => <View style={{ padding: 10, gap: 5 }}>{headerContent}</View>, [headerContent]);

    // Footer với comment section
    const listFooter = useMemo(() => commentSection, [commentSection]);

    if (!currentMedia) {
        return <Text style={{ color: 'white' }}>Media Item Was Not Found!</Text>;
    }

    if (!currentVideoSource) {
        return <Text style={{ color: 'white' }}>Video Source Was Not Found!</Text>;
    }

    return (
        <SafeAreaView style={styles.safeArea}>
            <ChristmasSnowfall />

            {/* Single VideoView - luôn mounted, chỉ thay đổi size */}
            <View
                pointerEvents="box-none"
                style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: isFullscreen ? 0 : undefined,
                    height: isFullscreen ? '105%' : 226,
                    zIndex: isFullscreen ? 9999 : showTrailer ? 0 : 2,
                    backgroundColor: 'black',
                }}
            >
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
                            onToggleSubtitles={
                                currentMedia?.episode?.subtitle || currentSubtitleUrl
                                    ? () => setSubtitlesEnabled(!subtitlesEnabled)
                                    : undefined
                            }
                            showTrailer={showTrailer}
                            isFullscreen={isFullscreen}
                        />
                        {subtitlesEnabled && currentSubtitle && (
                            <SubtitleOverlay text={currentSubtitle} isFullscreen={isFullscreen} />
                        )}
                    </View>
                )}
            </View>

            <MediaHeader thumbnail={thumbnail || ''} trailerPlayer={trailerPlayer} showTrailer={showTrailer} />

            <FlatList
                ref={listRef}
                data={seasonEpisodes}
                extraData={selectedSeason}
                keyExtractor={(item) => item._id}
                renderItem={renderItem}
                ListHeaderComponent={listHeader}
                ListFooterComponent={listFooter}
                initialNumToRender={6}
                maxToRenderPerBatch={10}
                windowSize={7}
                updateCellsBatchingPeriod={16}
                removeClippedSubviews={true}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#0a0f0a',
    },
    container: {
        flex: 1,
        backgroundColor: 'linear-gradient(135deg, #0f0f23 0%, #1a1a2e 100%)',
    },
    flatListContent: {
        paddingBottom: 20,
    },
    likeButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginTop: 12,
        marginBottom: 8,
        paddingVertical: 12,
        paddingHorizontal: 20,
        backgroundColor: 'rgba(20, 50, 30, 0.8)',
        borderRadius: 28,
        alignSelf: 'flex-start',
        borderWidth: 2,
        borderColor: 'rgba(45, 122, 45, 0.6)',
        ...Platform.select({
            ios: {
                shadowColor: '#2d7a2d',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.5,
                shadowRadius: 10,
            },
            android: {
                elevation: 8,
            },
        }),
    },
    likeIconContainer: {
        position: 'relative',
        justifyContent: 'center',
        alignItems: 'center',
    },
    snowflakeIcon: {
        position: 'absolute',
        top: -10,
        right: -10,
    },
    likeText: {
        color: '#FFD700',
        fontSize: 17,
        fontWeight: '800',
        letterSpacing: 0.5,
        textShadowColor: 'rgba(255, 215, 0, 0.6)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 4,
    },
    likedText: {
        color: '#c41e3a',
        textShadowColor: 'rgba(196, 30, 58, 0.6)',
    },
});
