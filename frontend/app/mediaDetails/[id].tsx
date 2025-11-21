import * as mediaLikeAPI from '@/api/mediaLike.api';
import { useAuthStore } from '@/store/useAuthStore';
import { useLanguageStore } from '@/store/useLanguageStore';
import { getMediaTranslation } from '@/utils/mediaTranslationHelpers';
import { translations } from '@/utils/translations';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, FlatList, InteractionManager, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import CommentSection from '../components/CommentSection';
import EpisodeListItem from '../components/EpisodeListItem';
import InlineVideoControls from '../components/media/InlineVideoControls';
import MediaHeader from '../components/media/MediaHeader';
import MediaInfo from '../components/media/MediaInfo';
import SeasonSelector from '../components/media/SeasonSelector';
import SubtitleOverlay from '../components/media/SubtitleOverlay';
import { IEpisode } from '@/types/backend';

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
    
    // Ref để lưu resume timeout để có thể cancel nó
    const resumeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Get translated content
    const mediaTranslation = getMediaTranslation(currentMedia?._id || '', language);
    const title = mediaTranslation.title || currentMedia?.title;
    const description = mediaTranslation.description || currentMedia?.description;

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

    // Reset resume flag và player source khi chuyển sang media khác
    useEffect(() => {
        hasResumedRef.current = '';
        setCurrentEpisodeId(undefined);
        setCurrentSubtitleUrl(undefined);
        setShowTrailer(true); // Reset về trailer khi chuyển media mới
        
        // Cancel pending resume timeout
        if (resumeTimeoutRef.current) {
            clearTimeout(resumeTimeoutRef.current);
            resumeTimeoutRef.current = null;
        }
        
        // Force clear để tính lại source mới
        initialPlayerSourceRef.current = undefined;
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

    // Nguồn video KHỞI TẠO CHO MEDIA CHÍNH (tính lại mỗi khi media thay đổi)
    const initialPlayerSourceRef = useRef<string | undefined>(undefined);
    
    // Tính source mới mỗi khi media hoặc type thay đổi
    useEffect(() => {
        let newSource: string | undefined;
        
        if (type === 'MOVIE') {
            newSource = episode?.videoUrl;
        } else if (type === 'TV_SERIES') {
            newSource = seasons?.[0]?.episodes?.[0]?.videoUrl ?? firstEpRef.current.url;
        }
        
        // Chỉ update ref nếu source thực sự khác
        if (newSource !== initialPlayerSourceRef.current) {
            initialPlayerSourceRef.current = newSource;
        }
    }, [id, type, episode?.videoUrl, seasons]);

    // ====== Players ======
    const trailerPlayer = useVideoPlayer(trailer || '', (player) => {
        player.currentTime = 10;
        player.play(); // Trailer auto-play (không lưu tiến trình)
    });

    // Player chính được khởi tạo MỘT LẦN với source ổn định
    const mediaPlayer = useVideoPlayer(initialPlayerSourceRef.current || '', (player) => {
        player.showNowPlayingNotification = true;
    });

    // Reset player khi chuyển sang media khác (CHỈ khi id thay đổi)
    const prevIdRef = useRef<string | string[] | undefined>(undefined);
    useEffect(() => {
        // Chỉ chạy khi id thực sự thay đổi (bỏ qua lần đầu mount)
        if (prevIdRef.current !== undefined && prevIdRef.current !== id) {
            const newSource = initialPlayerSourceRef.current;
            
            if (newSource) {
                console.log('🔄 Media changed, replacing source from', prevIdRef.current, 'to', id);
                
                const replaceSource = async () => {
                    try {
                        // Clear resume timeout TRƯỚC KHI replace
                        if (resumeTimeoutRef.current) {
                            clearTimeout(resumeTimeoutRef.current);
                            resumeTimeoutRef.current = null;
                        }
                        
                        // Clear progress timer TRƯỚC KHI replace để tránh truy cập player cũ
                        if (progressTimerRef.current) {
                            clearInterval(progressTimerRef.current);
                            progressTimerRef.current = null;
                        }
                        
                        // Pause và reset player
                        mediaPlayer.pause();
                        mediaPlayer.currentTime = 0;
                        
                        // Replace với source mới
                        await mediaPlayer.replaceAsync(newSource);
                        console.log('✅ Replaced media source:', newSource);
                        
                        // Reset hasResumedRef để cho phép resume lại
                        hasResumedRef.current = '';
                    } catch (err) {
                        console.error('❌ Error replacing media source:', err);
                    }
                };
                
                replaceSource();
            }
        }
        
        // Update prevIdRef
        prevIdRef.current = id;
    }, [id, initialPlayerSourceRef.current, mediaPlayer]);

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
            try {
                // Check if player is still valid before accessing
                if (!mediaPlayer) return;
                const currentTime = mediaPlayer.currentTime ?? 0;
                const subtitle = getCurrentSubtitle(subtitleCues, currentTime);
                setCurrentSubtitle(subtitle);
            } catch (err) {
                // Player might be released, silently ignore
                console.log('Subtitle update skipped: player released');
            }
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
        // Tạo unique key để track media hiện tại
        const mediaKey = `${currentMedia?._id}-${type}-${currentEpisodeId || 'main'}`;
        
        // Nếu đã resume cho media này rồi, skip
        if (hasResumedRef.current === mediaKey) return;

        let timeoutId: ReturnType<typeof setTimeout>;

        try {
            if (type === 'MOVIE') {
                const key = progressKeyForMovie(currentMedia?._id || '');
                const saved = getProgress(key);
                if (saved && saved.duration > 0 && saved.position > 0 && saved.position < saved.duration - 5) {
                    // Đợi một chút để player sẵn sàng
                    timeoutId = setTimeout(() => {
                        try {
                            // Double-check vẫn là media này trước khi seek
                            const currentKey = `${currentMedia?._id}-${type}-${currentEpisodeId || 'main'}`;
                            if (hasResumedRef.current !== currentKey && mediaPlayer) {
                                mediaPlayer.currentTime = saved.position;
                                hasResumedRef.current = currentKey;
                            }
                        } catch (err) {
                            console.log('Resume skipped: player released');
                        }
                    }, 300);
                    resumeTimeoutRef.current = timeoutId;
                } else {
                    hasResumedRef.current = mediaKey;
                }
                return () => {
                    if (timeoutId) clearTimeout(timeoutId);
                };
            }

            // TV_SERIES
            if (type === 'TV_SERIES') {
                const baseEpisodeId = currentEpisodeId ?? seasons?.[0]?.episodes?.[0]?.id;
                if (!baseEpisodeId) return;
                const key = progressKeyForEpisode(currentMedia?._id || '', baseEpisodeId);
                const saved = getProgress(key);
                if (saved && saved.duration > 0 && saved.position > 0 && saved.position < saved.duration - 5) {
                    timeoutId = setTimeout(() => {
                        try {
                            // Double-check vẫn là media này trước khi seek
                            const currentKey = `${currentMedia?._id}-${type}-${currentEpisodeId || 'main'}`;
                            if (hasResumedRef.current !== currentKey && mediaPlayer) {
                                mediaPlayer.currentTime = saved.position;
                                hasResumedRef.current = currentKey;
                            }
                        } catch (err) {
                            console.log('Resume skipped: player released');
                        }
                    }, 300);
                    resumeTimeoutRef.current = timeoutId;
                } else {
                    hasResumedRef.current = mediaKey;
                }
            }
        } catch {}

        return () => {
            if (timeoutId) clearTimeout(timeoutId);
        };
        // ❗ Không phụ thuộc mediaPlayer để tránh loop
    }, [currentMedia?._id, type, currentEpisodeId, getProgress, mediaPlayer]);

    // ====== Định kỳ lưu tiến trình media chính (2s/lần). Không đụng trailer ======
    const progressTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

    useEffect(() => {
        if (progressTimerRef.current) {
            clearInterval(progressTimerRef.current);
            progressTimerRef.current = null;
        }

        progressTimerRef.current = setInterval(() => {
            try {
                // Check if player is still valid before accessing
                if (!mediaPlayer) return;
                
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
            } catch (err) {
                // Player might be released, silently ignore
                console.log('Progress save skipped: player released');
            }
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
                try {
                    // Check if player is still valid before replacing
                    if (!mediaPlayer) {
                        console.error('❌ Cannot replace: player is null');
                        setIsSwitching(false);
                        return;
                    }
                    
                    // Clear progress timer before replace to avoid accessing released player
                    if (progressTimerRef.current) {
                        clearInterval(progressTimerRef.current);
                        progressTimerRef.current = null;
                    }
                    
                    await mediaPlayer.replaceAsync(video);
                    console.log('✅ Episode replaced:', episodeId);
                } catch (err) {
                    console.error('❌ Error replacing episode:', err);
                } finally {
                    setIsSwitching(false);
                }
            } else if (type === 'TV_SERIES') {
                // Ấn nút "Play" khi đang ở series: play tập đầu của season đang chọn (lấy từ ref để không làm callback re-create)
                const firstEp = seasonEpisodes?.[0] ?? seasons?.[0]?.episodes?.[0];
                if (firstEp) {
                    setIsSwitching(true);
                    setCurrentEpisodeId(firstEp._id);
                    setCurrentSubtitleUrl(firstEp.subtitle);
                    try {
                        if (!mediaPlayer) {
                            console.error('❌ Cannot replace: player is null');
                            setIsSwitching(false);
                            return;
                        }
                        
                        if (progressTimerRef.current) {
                            clearInterval(progressTimerRef.current);
                            progressTimerRef.current = null;
                        }
                        
                        await mediaPlayer.replaceAsync(firstEp.videoUrl);
                        console.log('✅ First episode replaced:', firstEp._id);
                    } catch (err) {
                        console.error('❌ Error replacing first episode:', err);
                    } finally {
                        setIsSwitching(false);
                    }
                }
            } else {
                // MOVIE: reset subtitle URL về undefined để dùng subtitle từ mediaItem
                setCurrentSubtitleUrl(undefined);
            }

            // 3) Fullscreen + play media chính
            try {
                setIsFullscreen(true);
                if (mediaPlayer) {
                    mediaPlayer.play();
                }
            } catch (err) {
                console.error('❌ Error playing media:', err);
            }
        },
        [trailerPlayer, mediaPlayer, type, isSwitching, seasonEpisodes, seasons],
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

                {/* Like Button */}
                <Pressable onPress={handleToggleLike} style={styles.likeButton}>
                    <Ionicons
                        name={isLiked ? 'heart' : 'heart-outline'}
                        size={28}
                        color={isLiked ? '#E50914' : '#fff'}
                    />
                    <Text style={[styles.likeText, isLiked && styles.likedText]}>
                        {likeCount} {likeCount === 1 ? t.like : t.likes}
                    </Text>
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

    if (!initialPlayerSourceRef.current) {
        return <Text style={{ color: 'white' }}>Video Source Was Not Found!</Text>;
    }

    return (
        <SafeAreaView style={{ flex: 1 }}>
            {/* Single VideoView - luôn mounted, chỉ thay đổi size */}
            <View
                pointerEvents="box-none"
                style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: isFullscreen ? 0 : undefined,
                    height: isFullscreen ? '100%' : 226,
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

            {/* Ẩn content khi fullscreen */}
            {!isFullscreen && (
                <>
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
                </>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#0f0f23',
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
        gap: 8,
        marginTop: 12,
        marginBottom: 8,
        paddingVertical: 10,
        paddingHorizontal: 16,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: 25,
        alignSelf: 'flex-start',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
        ...Platform.select({
            ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.25,
                shadowRadius: 3.84,
            },
            android: {
                elevation: 5,
            },
        }),
    },
    likeText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    likedText: {
        color: '#E50914',
    },
});
