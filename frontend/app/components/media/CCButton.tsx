import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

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
        borderRadius: 8,
        paddingHorizontal: 8,
        paddingVertical: 4,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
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
    ccBoxActive: {
        borderColor: 'white',
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        ...Platform.select({
            ios: {
                shadowColor: '#fff',
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.3,
                shadowRadius: 3,
            },
            android: {
                elevation: 3,
            },
        }),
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
