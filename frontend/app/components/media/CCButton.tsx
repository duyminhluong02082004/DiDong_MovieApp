import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface CCButtonProps {
    enabled: boolean;
    onToggle: () => void;
    style?: any;
}

/**
 * Closed Caption (CC) toggle button
 */
export default function CCButton({ enabled, onToggle, style }: CCButtonProps) {
    return (
        <Pressable onPress={onToggle} style={[styles.button, style]}>
            <View style={[styles.ccBox, enabled && styles.ccBoxActive]}>
                <Text style={[styles.ccText, enabled && styles.ccTextActive]}>CC</Text>
            </View>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    button: {
        padding: 8,
    },
    ccBox: {
        borderWidth: 2,
        borderColor: 'rgba(255, 255, 255, 0.6)',
        borderRadius: 4,
        paddingHorizontal: 8,
        paddingVertical: 4,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    ccBoxActive: {
        borderColor: 'white',
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
    },
    ccText: {
        color: 'rgba(255, 255, 255, 0.6)',
        fontSize: 14,
        fontWeight: 'bold',
    },
    ccTextActive: {
        color: 'white',
    },
});
