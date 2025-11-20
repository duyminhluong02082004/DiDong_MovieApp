import React from 'react';
import { View, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const ChristmasDecoration = () => {
    return (
        <View style={styles.container} pointerEvents="none">
            {/* Top Left Corner */}
            <View style={styles.topLeft}>
                <MaterialCommunityIcons name="tree" size={24} color="#2d7a2d" />
                <MaterialCommunityIcons name="snowflake" size={16} color="#87CEEB" style={styles.snowflakeIcon} />
            </View>

            {/* Top Right Corner */}
            <View style={styles.topRight}>
                <MaterialCommunityIcons name="bell" size={20} color="#FFD700" />
                <MaterialCommunityIcons name="gift" size={18} color="#c41e3a" style={styles.giftIcon} />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        ...StyleSheet.absoluteFillObject,
        zIndex: 1000,
    },
    topLeft: {
        position: 'absolute',
        top: 10,
        left: 40,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        opacity: 0.6,
    },
    topRight: {
        position: 'absolute',
        top: 10,
        right: 40,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        opacity: 0.6,
    },
    snowflakeIcon: {
        marginLeft: -5,
    },
    giftIcon: {
        marginLeft: 3,
    },
});

export default ChristmasDecoration;
