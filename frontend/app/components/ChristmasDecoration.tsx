import React from 'react';
import { View, StyleSheet, Platform, Pressable, Text } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface ChristmasDecorationProps {
    onBellPress?: () => void;
    bellBadgeCount?: number;
}

const ChristmasDecoration: React.FC<ChristmasDecorationProps> = ({ onBellPress, bellBadgeCount = 0 }) => {
    return (
        <View style={styles.container} pointerEvents="box-none">
            {/* Top Right Corner - Bell có thể click */}
            <View style={styles.topRight}>
                <Pressable 
                    onPress={onBellPress}
                    style={styles.bellContainer}
                    pointerEvents={onBellPress ? 'auto' : 'none'}
                >
                    <MaterialCommunityIcons 
                        name={bellBadgeCount > 0 ? "bell-ring" : "bell"} 
                        size={28} 
                        color="#FFD700" 
                    />
                    {bellBadgeCount > 0 && (
                        <View style={styles.badge}>
                            <Text style={styles.badgeText}>
                                {bellBadgeCount > 99 ? '99+' : bellBadgeCount}
                            </Text>
                        </View>
                    )}
                </Pressable>
                <MaterialCommunityIcons name="gift" size={22} color="#c41e3a" style={styles.giftIcon} />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        ...StyleSheet.absoluteFillObject,
        zIndex: 1000,
    },
    topRight: {
        position: 'absolute',
        top: Platform.OS === 'ios' ? 31 : 27,
        right: 55,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        opacity: 0.8,
    },
    giftIcon: {
        marginLeft: 3,
    },
    bellContainer: {
        position: 'relative',
    },
    badge: {
        position: 'absolute',
        top: -5,
        right: -5,
        minWidth: 16,
        height: 16,
        borderRadius: 8,
        backgroundColor: '#c41e3a',
        borderWidth: 1.5,
        borderColor: '#FFD700',
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 4,
    },
    badgeText: {
        color: '#fff',
        fontSize: 10,
        fontWeight: 'bold',
    },
    badgeSnowflake: {
        opacity: 0.6,
    },
});

export default ChristmasDecoration;
