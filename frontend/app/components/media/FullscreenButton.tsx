import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

interface FullscreenButtonProps {
    isFullscreen: boolean;
    onToggle: () => void;
    style?: any;
}

export default function FullscreenButton({ isFullscreen, onToggle, style }: FullscreenButtonProps) {
    return (
        <Pressable onPress={onToggle} style={[styles.button, style]}>
            <MaterialIcons
                name={isFullscreen ? 'fullscreen-exit' : 'fullscreen'}
                size={28}
                color="white"
            />
        </Pressable>
    );
}

const styles = StyleSheet.create({
    button: {
        padding: 8,
    },
});
