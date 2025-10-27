import { Entypo } from '@expo/vector-icons';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Menu } from 'react-native-paper';
import { Season } from '@/types/backend';

type SeasonSelectorProps = {
    seasons: Season[];
    selectedSeason: string;
    setSelectedSeason: React.Dispatch<React.SetStateAction<string>>;
    isMenuVisible: boolean;
    setIsMenuVisible: React.Dispatch<React.SetStateAction<boolean>>;
};

export default function SeasonSelector(props: SeasonSelectorProps) {
    const { selectedSeason, seasons, setSelectedSeason, isMenuVisible, setIsMenuVisible } = props;

    const onHandleSeasonChange = (newSeason: string) => {
        setSelectedSeason(newSeason);
        setIsMenuVisible(false);
    };

    return (
        <Menu
            visible={isMenuVisible}
            onDismiss={() => setIsMenuVisible(false)}
            contentStyle={styles.menuContent}
            anchorPosition="bottom"
            anchor={
                <View>
                    <TouchableOpacity style={styles.anchorContainer} onPress={() => setIsMenuVisible(true)}>
                        <Text style={styles.selectedSeasonText}>{selectedSeason}</Text>
                        <Entypo name="chevron-thin-down" size={15} color="#b7b7b7" />
                    </TouchableOpacity>
                </View>
            }
        >
            {seasons?.map((season) => (
                <Menu.Item
                    key={season.seasonName}
                    title={season.seasonName}
                    titleStyle={styles.menuTitle}
                    style={{ height: 40 }}
                    onPress={() => onHandleSeasonChange(season.seasonName)}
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
