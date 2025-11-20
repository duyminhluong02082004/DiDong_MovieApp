import { Entypo } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, Modal, View, FlatList } from 'react-native';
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
            <Pressable
                style={styles.anchorContainer}
                onPress={() => setIsVisible(true)}
            >
                <Text style={styles.selectedSeasonText}>{selectedSeason}</Text>
                <Entypo name="chevron-thin-down" size={15} color="#b7b7b7" />
            </Pressable>

            <Modal
                visible={isVisible}
                transparent
                animationType="fade"
                onRequestClose={() => setIsVisible(false)}
            >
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
        backgroundColor: '#282828',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 3,
        gap: 5,
        marginTop: 10,
        alignSelf: 'flex-start',
    },
    selectedSeasonText: {
        color: '#b7b7b7',
        fontWeight: '500',
    },
    backdrop: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.7)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    dropdown: {
        backgroundColor: '#282828',
        borderRadius: 10,
        minWidth: 200,
        maxHeight: 400,
    },
    item: {
        padding: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#444',
    },
    itemSelected: {
        backgroundColor: '#404040',
    },
    itemPressed: {
        backgroundColor: '#505050',
    },
    itemText: {
        color: '#b7b7b7',
        fontSize: 14,
        fontWeight: '500',
    },
    itemTextSelected: {
        color: '#fff',
        fontWeight: '600',
    },
});
