import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { VideoPlayer } from 'expo-video';
import React, { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import CCButton from './CCButton';
import FullscreenButton from './FullscreenButton';
import Slider from '@react-native-community/slider';

interface InlineVideoControlsProps {
    player: VideoPlayer;
    onFullscreen: () => void;
    subtitlesEnabled?: boolean;
    onToggleSubtitles?: () => void;
    showTrailer?: boolean;
    isFullscreen?: boolean;
}

export default function InlineVideoControls({
    player,
    onFullscreen,
    subtitlesEnabled = false,
    onToggleSubtitles,
    showTrailer = false,
    isFullscreen = false,
}: InlineVideoControlsProps) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [showControls, setShowControls] = useState(true);
    const [progressBarWidth, setProgressBarWidth] = useState(0);
    const [volume, setVolume] = useState(1);
    const [showVolumeSlider, setShowVolumeSlider] = useState(false);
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

    const handleVolumeChange = (value: number) => {
        setVolume(value);
        player.volume = value;
        setShowControls(true);
    };

    const toggleMute = () => {
        if (volume > 0) {
            player.volume = 0;
            setVolume(0);
        } else {
            player.volume = 1;
            setVolume(1);
        }
        setShowControls(true);
    };

    const getVolumeIcon = () => {
        if (volume === 0) return 'volume-mute';
        if (volume < 0.5) return 'volume-low';
        return 'volume-high';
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
                    {/* Center Controls */}
                    <View style={styles.centerControls}>
                        <Pressable onPress={seekBackward} style={styles.seekButton}>
                            <Ionicons name="play-back" size={32} color="white" />
                            <Text style={styles.seekText}>10s</Text>
                        </Pressable>

                        <Pressable onPress={togglePlayPause} style={styles.playPauseButton}>
                            <MaterialIcons name={isPlaying ? 'pause' : 'play-arrow'} size={48} color="white" />
                        </Pressable>

                        <Pressable onPress={seekForward} style={styles.seekButton}>
                            <Ionicons name="play-forward" size={32} color="white" />
                            <Text style={styles.seekText}>10s</Text>
                        </Pressable>
                    </View>

                    {/* Bottom Controls - Fixed at bottom */}
                    <View style={styles.bottomControlsFixed}>
                        {/* Progress Bar */}
                        <Pressable style={styles.progressContainer} onPress={handleProgressBarPress}>
                            <View style={styles.progressBackground} onLayout={handleProgressBarLayout}>
                                <View style={[styles.progressBar, { width: `${progressPercent}%` }]} />
                            </View>
                        </Pressable>

                        {/* Time and Controls */}
                        <View style={styles.bottomRow}>
                            <Text style={styles.timeText}>
                                {formatTime(currentTime)} / {formatTime(duration)}
                            </Text>

                            <View style={styles.rightControls}>
                                {/* Volume Control */}
                                <View style={styles.volumeContainer}>
                                    <Pressable
                                        onPress={toggleMute}
                                        onLongPress={() => setShowVolumeSlider(!showVolumeSlider)}
                                        style={styles.volumeButton}
                                    >
                                        <Ionicons name={getVolumeIcon()} size={24} color="white" />
                                    </Pressable>
                                    
                                    {showVolumeSlider && (
                                        <View style={styles.volumeSliderContainer}>
                                            <Slider
                                                style={styles.volumeSlider}
                                                minimumValue={0}
                                                maximumValue={1}
                                                value={volume}
                                                onValueChange={handleVolumeChange}
                                                minimumTrackTintColor="#e50914"
                                                maximumTrackTintColor="rgba(255, 255, 255, 0.3)"
                                                thumbTintColor="#fff"
                                            />
                                            <Text style={styles.volumeText}>{Math.round(volume * 100)}%</Text>
                                        </View>
                                    )}
                                </View>

                                {onToggleSubtitles && (
                                    <CCButton enabled={subtitlesEnabled} onToggle={onToggleSubtitles} />
                                )}
                                <FullscreenButton isFullscreen={isFullscreen} onToggle={onFullscreen} />
                            </View>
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
        justifyContent: 'center',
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
        ...Platform.select({
            ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.2,
                shadowRadius: 2,
            },
            android: {
                elevation: 2,
            },
        }),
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
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        borderRadius: 40,
        padding: 12,
        ...Platform.select({
            ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.3,
                shadowRadius: 4,
            },
            android: {
                elevation: 4,
            },
        }),
    },
    seekText: {
        color: 'white',
        fontSize: 10,
        fontWeight: 'bold',
        marginTop: 2,
    },
    playPauseButton: {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        borderRadius: 50,
        padding: 16,
        ...Platform.select({
            ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 3 },
                shadowOpacity: 0.4,
                shadowRadius: 6,
            },
            android: {
                elevation: 6,
            },
        }),
    },
    bottomControlsFixed: {
        position: 'absolute',
        bottom: 12,
        left: 12,
        right: 12,
        gap: 8,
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
    rightControls: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    volumeContainer: {
        position: 'relative',
        flexDirection: 'row',
        alignItems: 'center',
    },
    volumeButton: {
        padding: 4,
    },
    volumeSliderContainer: {
        position: 'absolute',
        bottom: 35,
        right: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        borderRadius: 8,
        padding: 8,
        minWidth: 120,
        alignItems: 'center',
    },
    volumeSlider: {
        width: 100,
        height: 30,
    },
    volumeText: {
        color: 'white',
        fontSize: 11,
        fontWeight: '600',
        marginTop: 4,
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
