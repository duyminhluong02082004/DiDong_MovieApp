import { MaterialIcons } from '@expo/vector-icons';
import React from 'react';
import { Platform, Pressable, StyleSheet } from 'react-native';

interface FullscreenButtonProps {
    isFullscreen: boolean;
    onToggle: () => void;
    style?: any;
}

export default function FullscreenButton({ isFullscreen, onToggle, style }: FullscreenButtonProps) {
    return (
        <Pressable onPress={onToggle} style={[styles.button, style]}>
            <MaterialIcons name={isFullscreen ? 'fullscreen-exit' : 'fullscreen'} size={28} color="white" />
        </Pressable>
    );
}

const styles = StyleSheet.create({
    button: {
        padding: 12,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        borderRadius: 20,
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
});
