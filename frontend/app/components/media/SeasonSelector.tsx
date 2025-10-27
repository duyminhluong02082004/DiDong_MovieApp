import { Entypo } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Menu } from 'react-native-paper';
import { Season } from '../types';

type SeasonSelectorProps = {
    seasons: Season[];
    selectedSeason: string;
    setSelectedSeason: (newSeason: string) => void;
};

export default function SeasonSelector(props: SeasonSelectorProps) {
    const { selectedSeason, seasons, setSelectedSeason } = props;

    const [isMenuVisible, setIsMenuVisible] = useState(false);
    // NEW: giữ lựa chọn tạm cho tới khi menu đóng hẳn
    const [pendingSeason, setPendingSeason] = useState<string | null>(null);
    // NEW: trạng thái đang áp dụng để khoá click spam
    const [applying, setApplying] = useState(false);

    const onPick = (newSeason: string) => {
        if (applying || pendingSeason) return; // chặn double-tap nhanh
        setPendingSeason(newSeason);
        setIsMenuVisible(false); // đóng menu trước (để animation mượt)
    };

    // Khi menu đóng hoàn toàn mới apply update nặng cho parent
    useEffect(() => {
        if (!isMenuVisible && pendingSeason) {
            setApplying(true);
            // để Portal/animation kịp kết thúc frame cuối
            requestAnimationFrame(() => {
                setSelectedSeason(pendingSeason);
                setPendingSeason(null);
                // đợi thêm 1 frame nữa rồi mở khoá
                requestAnimationFrame(() => setApplying(false));
            });
        }
    }, [isMenuVisible, pendingSeason, setSelectedSeason]);

    return (
        <Menu
            visible={isMenuVisible}
            onDismiss={() => setIsMenuVisible(false)}
            contentStyle={styles.menuContent}
            anchorPosition="bottom"
            anchor={
                <Pressable style={styles.anchorContainer} onPress={() => !applying && setIsMenuVisible(true)}>
                    <Text style={styles.selectedSeasonText}>{selectedSeason}</Text>
                    <Entypo name="chevron-thin-down" size={15} color="#b7b7b7" />
                </Pressable>
            }
        >
            {seasons?.map((season) => (
                <Menu.Item
                    key={season.seasonName}
                    title={season.seasonName}
                    titleStyle={styles.menuTitle}
                    style={{ height: 40, opacity: applying ? 0.5 : 1 }}
                    disabled={applying}
                    onPress={() => onPick(season.seasonName)}
                />
            ))}
        </Menu>
    );
}

const styles = StyleSheet.create({
    menuContent: {
        backgroundColor: '#282828',
        marginTop: 5,
        borderRadius: 10,
    },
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
    menuTitle: {
        color: 'white',
        fontWeight: '500',
        fontSize: 14,
    },
});
