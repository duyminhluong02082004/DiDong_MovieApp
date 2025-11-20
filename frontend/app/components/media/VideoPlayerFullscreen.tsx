import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import * as ScreenOrientation from 'expo-screen-orientation';
import { VideoPlayer, VideoView } from 'expo-video';
import React, { useEffect, useRef, useState } from 'react';
import { Modal, Platform, Pressable, StatusBar, StyleSheet, View } from 'react-native';
import CCButton from './CCButton';
import SubtitleOverlay from './SubtitleOverlay';

interface VideoPlayerFullscreenProps {
    visible: boolean;
    player: VideoPlayer;
    onClose: () => void;
    subtitleText?: string;
    subtitlesEnabled?: boolean;
    onToggleSubtitles?: () => void;
    renderVideoView?: boolean;
}

export default function VideoPlayerFullscreen({
    visible,
    player,
    onClose,
    subtitleText = '',
    subtitlesEnabled = false,
    onToggleSubtitles,
    renderVideoView = true,
}: VideoPlayerFullscreenProps) {
    const [showControls, setShowControls] = useState(true);
    const [isPlaying, setIsPlaying] = useState(true);
    const controlsTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Lock to landscape when modal opens
    useEffect(() => {
        if (visible) {
            // Don't force landscape, let user choose orientation
            ScreenOrientation.unlockAsync();
            StatusBar.setHidden(true);

            return () => {
                ScreenOrientation.unlockAsync();
                StatusBar.setHidden(false);
            };
        }
    }, [visible]);

    // Track playing state - reduce frequency to reduce lag
    useEffect(() => {
        if (!visible) return;

        const checkStatus = () => {
            setIsPlaying(player.playing);
        };

        const interval = setInterval(checkStatus, 500); // Changed from 200ms to 500ms
        return () => clearInterval(interval);
    }, [visible, player]);

    // Auto-hide controls after 3 seconds
    useEffect(() => {
        if (showControls && isPlaying) {
            if (controlsTimeoutRef.current) {
                clearTimeout(controlsTimeoutRef.current);
            }

            controlsTimeoutRef.current = setTimeout(() => {
                setShowControls(false);
            }, 3000);
        }

        return () => {
            if (controlsTimeoutRef.current) {
                clearTimeout(controlsTimeoutRef.current);
            }
        };
    }, [showControls, isPlaying]);

    const toggleControls = () => {
        setShowControls(!showControls);
    };

    const togglePlayPause = () => {
        if (player.playing) {
            player.pause();
        } else {
            player.play();
        }
        setIsPlaying(!player.playing);
    };

    const handleClose = () => {
        // Don't pause player, just close modal and let inline view take over
        onClose();
    };

    if (!visible) return null;

    return (
        <Modal
            visible={visible}
            animationType="fade"
            onRequestClose={handleClose}
            supportedOrientations={['portrait', 'landscape']}
            statusBarTranslucent
            transparent={false}
        >
            <View style={styles.container}>
                {/* CHỈ render VideoView nếu renderVideoView=true */}
                {renderVideoView && (
                    <VideoView
                        style={StyleSheet.absoluteFill}
                        player={player}
                        nativeControls={false}
                        contentFit="contain"
                        requiresLinearPlayback={false}
                    />
                )}

                {/* Interactive overlay - for controls */}
                <Pressable style={StyleSheet.absoluteFill} onPress={toggleControls}>
                    {/* Subtitle Overlay */}
                    {subtitlesEnabled && subtitleText && <SubtitleOverlay text={subtitleText} isFullscreen={true} />}

                    {/* Controls Overlay */}
                    {showControls && (
                        <View style={styles.controlsOverlay}>
                            {/* Top Controls */}
                            <View style={styles.topControls}>
                                <Pressable onPress={handleClose} style={styles.closeButton}>
                                    <Ionicons name="arrow-back" size={28} color="white" />
                                </Pressable>

                                {onToggleSubtitles && (
                                    <CCButton enabled={subtitlesEnabled} onToggle={onToggleSubtitles} />
                                )}
                            </View>

                            {/* Center Play/Pause Button */}
                            <View style={styles.centerControls}>
                                <Pressable onPress={togglePlayPause} style={styles.playPauseButton}>
                                    <MaterialIcons name={isPlaying ? 'pause' : 'play-arrow'} size={64} color="white" />
                                </Pressable>
                            </View>

                            {/* Bottom Controls */}
                            <View style={styles.bottomControls}>{/* Add progress bar, time, etc if needed */}</View>
                        </View>
                    )}
                </Pressable>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'black',
    },
    controlsOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
        justifyContent: 'space-between',
    },
    topControls: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: Platform.OS === 'ios' ? 50 : 30,
    },
    closeButton: {
        padding: 12,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        borderRadius: 25,
        ...Platform.select({
            ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.3,
                shadowRadius: 4,
            },
            android: {
                elevation: 5,
            },
        }),
    },
    centerControls: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    playPauseButton: {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        borderRadius: 50,
        padding: 20,
        ...Platform.select({
            ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.4,
                shadowRadius: 8,
            },
            android: {
                elevation: 8,
            },
        }),
    },
    bottomControls: {
        paddingHorizontal: 20,
        paddingBottom: 30,
    },
});
