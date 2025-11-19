import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface SubtitleOverlayProps {
    text: string;
    isFullscreen?: boolean;
}

/**
 * Subtitle overlay component that displays subtitle text over video
 */
export default function SubtitleOverlay({ text, isFullscreen }: SubtitleOverlayProps) {
    if (!text) return null;

    return (
        <View
            style={[
                styles.container,
                isFullscreen && styles.fullscreenContainer,
            ]}
            pointerEvents="none"
        >
            <View style={styles.textContainer}>
                <Text 
                    style={[styles.text, isFullscreen && styles.fullscreenText]}
                    numberOfLines={2}
                    ellipsizeMode="clip"
                    adjustsFontSizeToFit
                    minimumFontScale={0.8}
                >
                    {text}
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: 10, // Near bottom of inline video
        left: 0,
        right: 0,
        alignItems: 'center',
        paddingHorizontal: 20,
        zIndex: 4,
    },
    fullscreenContainer: {
        bottom: 100, // More space in fullscreen
    },
    textContainer: {
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 4,
        maxWidth: '90%',
    },
    text: {
        color: 'white',
        fontSize: 16,
        textAlign: 'center',
        lineHeight: 24,
        fontWeight: '600',
    },
    fullscreenText: {
        fontSize: 20,
        lineHeight: 30,
        fontWeight: '600',
    },
});
