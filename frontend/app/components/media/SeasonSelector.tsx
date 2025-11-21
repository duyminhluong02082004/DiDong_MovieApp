import { Entypo, MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Season } from '../types';

type SeasonSelectorProps = {
    seasons: Season[];
    selectedSeason: string;
    setSelectedSeason: (newSeason: string) => void;
};

export default function SeasonSelector(props: SeasonSelectorProps) {
    const { selectedSeason, seasons, setSelectedSeason } = props;
    const [isVisible, setIsVisible] = useState(false);

    const handleSelect = (seasonName: string) => {
        setIsVisible(false);
        // Delay nhẹ để animation đóng modal trước
        setTimeout(() => setSelectedSeason(seasonName), 100);
    };

    return (
        <View>
            <Pressable style={styles.anchorContainer} onPress={() => setIsVisible(true)}>
                <MaterialCommunityIcons name="pine-tree" size={14} color="#2d7a2d" />
                <Text style={styles.selectedSeasonText}>{selectedSeason}</Text>
                <Entypo name="chevron-thin-down" size={15} color="#FFD700" />
            </Pressable>

            <Modal visible={isVisible} transparent animationType="fade" onRequestClose={() => setIsVisible(false)}>
                <Pressable style={styles.backdrop} onPress={() => setIsVisible(false)}>
                    <View style={styles.dropdown}>
                        <FlatList
                            data={seasons}
                            keyExtractor={(item) => item.seasonName}
                            renderItem={({ item }) => (
                                <Pressable
                                    onPress={() => handleSelect(item.seasonName)}
                                    style={({ pressed }) => [
                                        styles.item,
                                        item.seasonName === selectedSeason && styles.itemSelected,
                                        pressed && styles.itemPressed,
                                    ]}
                                >
                                    <Text
                                        style={[
                                            styles.itemText,
                                            item.seasonName === selectedSeason && styles.itemTextSelected,
                                        ]}
                                    >
                                        {item.seasonName}
                                    </Text>
                                </Pressable>
                            )}
                        />
                    </View>
                </Pressable>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    anchorContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(20, 50, 30, 0.8)',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
        gap: 8,
        marginTop: 10,
        alignSelf: 'flex-start',
        borderWidth: 2,
        borderColor: 'rgba(45, 122, 45, 0.6)',
    },
    selectedSeasonText: {
        color: '#FFD700',
        fontWeight: '700',
        fontSize: 15,
    },
    backdrop: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.85)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    dropdown: {
        backgroundColor: 'rgba(20, 50, 30, 0.95)',
        borderRadius: 12,
        minWidth: 220,
        maxHeight: 400,
        borderWidth: 2,
        borderColor: 'rgba(45, 122, 45, 0.6)',
    },
    item: {
        padding: 15,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(45, 122, 45, 0.3)',
    },
    itemSelected: {
        backgroundColor: 'rgba(45, 122, 45, 0.4)',
    },
    itemPressed: {
        backgroundColor: 'rgba(45, 122, 45, 0.2)',
    },
    itemText: {
        color: '#c9d1c9',
        fontSize: 14,
        fontWeight: '500',
    },
    itemTextSelected: {
        color: '#FFD700',
        fontWeight: '700',
    },
});
