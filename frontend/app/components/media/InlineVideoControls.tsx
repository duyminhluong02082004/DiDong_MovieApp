import React, { useEffect, useState, useRef } from 'react';
import { View, StyleSheet, Pressable, Text } from 'react-native';
import { VideoPlayer } from 'expo-video';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import CCButton from './CCButton';
import FullscreenButton from './FullscreenButton';

interface InlineVideoControlsProps {
    player: VideoPlayer;
    onFullscreen: () => void;
    subtitlesEnabled?: boolean;
    onToggleSubtitles?: () => void;
    showTrailer?: boolean;
    isFullscreen?: boolean;
    subtitleOffset?: number;
    onSubtitleOffsetChange?: (delta: number) => void;
}

export default function InlineVideoControls({
    player,
    onFullscreen,
    subtitlesEnabled = false,
    onToggleSubtitles,
    showTrailer = false,
    isFullscreen = false,
    subtitleOffset = 0,
    onSubtitleOffsetChange,
}: InlineVideoControlsProps) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [showControls, setShowControls] = useState(true);
    const [progressBarWidth, setProgressBarWidth] = useState(0);
    const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Update playback state - reduce frequency to reduce lag
    useEffect(() => {
        const interval = setInterval(() => {
            setIsPlaying(player.playing);
            setCurrentTime(player.currentTime ?? 0);
            setDuration(player.duration ?? 0);
        }, 500); // Changed from 200ms to 500ms to reduce lag

        return () => clearInterval(interval);
    }, [player]);

    // Auto-hide controls after 3 seconds
    useEffect(() => {
        if (showControls && isPlaying) {
            if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
            hideTimerRef.current = setTimeout(() => {
                setShowControls(false);
            }, 3000);
        }

        return () => {
            if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
        };
    }, [showControls, isPlaying]);

    const togglePlayPause = () => {
        if (player.playing) {
            player.pause();
        } else {
            player.play();
        }
        setShowControls(true);
    };

    const seekForward = () => {
        player.currentTime = Math.min((player.currentTime ?? 0) + 10, player.duration ?? 0);
        setShowControls(true);
    };

    const seekBackward = () => {
        player.currentTime = Math.max((player.currentTime ?? 0) - 10, 0);
        setShowControls(true);
    };

    const handleProgressBarPress = (event: any) => {
        if (progressBarWidth === 0) return;
        
        const { locationX } = event.nativeEvent;
        const percent = Math.max(0, Math.min(1, locationX / progressBarWidth));
        const newTime = percent * duration;
        
        player.currentTime = newTime;
        setShowControls(true);
    };

    const handleProgressBarLayout = (event: any) => {
        const { width } = event.nativeEvent.layout;
        setProgressBarWidth(width);
    };

    const toggleControls = () => {
        setShowControls(!showControls);
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

    // Don't show controls on trailer
    if (showTrailer) return null;

    return (
        <Pressable style={styles.container} onPress={toggleControls}>
            {showControls && (
                <View style={styles.controlsOverlay}>
                    {/* Top Controls */}
                    <View style={styles.topControls}>
                        {onToggleSubtitles && (
                            <View style={styles.subtitleControls}>
                                <CCButton
                                    enabled={subtitlesEnabled}
                                    onToggle={onToggleSubtitles}
                                />
                                {/* Subtitle Offset Controls */}
                                {subtitlesEnabled && onSubtitleOffsetChange && (
                                    <View style={styles.offsetControls}>
                                        <Pressable 
                                            onPress={() => onSubtitleOffsetChange(-0.5)}
                                            style={styles.offsetButton}
                                        >
                                            <Text style={styles.offsetText}>-0.5s</Text>
                                        </Pressable>
                                        <Text style={styles.offsetValue}>
                                            {subtitleOffset >= 0 ? '+' : ''}{subtitleOffset.toFixed(1)}s
                                        </Text>
                                        <Pressable 
                                            onPress={() => onSubtitleOffsetChange(0.5)}
                                            style={styles.offsetButton}
                                        >
                                            <Text style={styles.offsetText}>+0.5s</Text>
                                        </Pressable>
                                    </View>
                                )}
                            </View>
                        )}
                    </View>

                    {/* Center Controls */}
                    <View style={styles.centerControls}>
                        <Pressable onPress={seekBackward} style={styles.seekButton}>
                            <Ionicons name="play-back" size={32} color="white" />
                            <Text style={styles.seekText}>10s</Text>
                        </Pressable>

                        <Pressable onPress={togglePlayPause} style={styles.playPauseButton}>
                            <MaterialIcons
                                name={isPlaying ? 'pause' : 'play-arrow'}
                                size={48}
                                color="white"
                            />
                        </Pressable>

                        <Pressable onPress={seekForward} style={styles.seekButton}>
                            <Ionicons name="play-forward" size={32} color="white" />
                            <Text style={styles.seekText}>10s</Text>
                        </Pressable>
                    </View>

                    {/* Bottom Controls */}
                    <View style={styles.bottomControls}>
                        {/* Progress Bar */}
                        <Pressable 
                            style={styles.progressContainer}
                            onPress={handleProgressBarPress}
                        >
                            <View 
                                style={styles.progressBackground}
                                onLayout={handleProgressBarLayout}
                            >
                                <View style={[styles.progressBar, { width: `${progressPercent}%` }]} />
                            </View>
                        </Pressable>

                        {/* Time and Fullscreen */}
                        <View style={styles.bottomRow}>
                            <Text style={styles.timeText}>
                                {formatTime(currentTime)} / {formatTime(duration)}
                            </Text>

                            <FullscreenButton
                                isFullscreen={isFullscreen}
                                onToggle={onFullscreen}
                            />
                        </View>
                    </View>
                </View>
            )}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    container: {
        ...StyleSheet.absoluteFillObject,
        zIndex: 5,
    },
    controlsOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
        justifyContent: 'space-between',
        padding: 12,
    },
    topControls: {
        flexDirection: 'row',
        justifyContent: 'flex-start',
    },
    subtitleControls: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    offsetControls: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        borderRadius: 20,
        paddingHorizontal: 8,
        paddingVertical: 4,
        gap: 8,
    },
    offsetButton: {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    offsetText: {
        color: 'white',
        fontSize: 11,
        fontWeight: 'bold',
    },
    offsetValue: {
        color: 'white',
        fontSize: 11,
        fontWeight: 'bold',
        minWidth: 40,
        textAlign: 'center',
    },
    centerControls: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 40,
    },
    seekButton: {
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        borderRadius: 40,
        padding: 12,
    },
    seekText: {
        color: 'white',
        fontSize: 10,
        fontWeight: 'bold',
        marginTop: 2,
    },
    playPauseButton: {
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        borderRadius: 50,
        padding: 16,
    },
    bottomControls: {
        gap: 8,
    },
    progressContainer: {
        height: 20,
        justifyContent: 'center',
        paddingVertical: 8,
    },
    progressBackground: {
        height: 4,
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
        borderRadius: 2,
        overflow: 'hidden',
    },
    progressBar: {
        height: '100%',
        backgroundColor: '#e50914',
    },
    bottomRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    timeText: {
        color: 'white',
        fontSize: 12,
        fontWeight: '600',
    },
    fullscreenButton: {
        padding: 4,
    },
});
