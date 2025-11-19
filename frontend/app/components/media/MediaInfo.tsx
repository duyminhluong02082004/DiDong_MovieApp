import { useAuthStore } from '@/store/useAuthStore';
import { useLanguageStore } from '@/store/useLanguageStore';
import { translations } from '@/utils/translations';
import { FontAwesome } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type MediaInfoProps = {
    title: string;
    releaseYear: number;
    ageRestriction: string;
    duration?: number;
    description: string;
    type: string;
    nrOfSeasons?: number;
    onPlayMediaPressed: (video?: string, episodeId?: string) => Promise<void>;
};

export default function MediaInfo(props: MediaInfoProps) {
    const { title, releaseYear, ageRestriction, duration, description, type, nrOfSeasons, onPlayMediaPressed } = props;
    const { user } = useAuthStore();
    const { language } = useLanguageStore();
    const t = translations[language];
    const router = useRouter();

    return (
        <View>
            <Text style={styles.title}>{title}</Text>

            <View style={styles.headerContainer}>
                <Text style={styles.metaInfoText}>{releaseYear}</Text>
                <Text style={styles.age}>{ageRestriction}</Text>
                <Text style={styles.metaInfoText}>
                    {type === 'MOVIE' ? `${duration}min` : `${nrOfSeasons} ${t.seasons}`}
                </Text>
            </View>

            <Text style={{ color: 'white' }}>{description}</Text>

            <Pressable
                style={[styles.playButton, { backgroundColor: user ? 'lightgrey' : 'red' }]}
                onPress={() => {
                    if (user) {
                        onPlayMediaPressed();
                    } else {
                        router.replace('/screens/auth/Login');
                    }
                }}
            >
                <FontAwesome name={user ? 'play' : 'sign-in'} size={20} color={user ? 'black' : 'white'} />
                <Text style={[{ fontWeight: '600' }, { color: user ? 'black' : 'white' }]}>
                    {user ? t.play : t.login}
                </Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    title: {
        color: 'white',
        fontSize: 18,
        fontWeight: '600',
        letterSpacing: 0.5,
    },
    headerContainer: {
        flexDirection: 'row',
        gap: 5,
    },
    metaInfoText: {
        color: 'white',
        fontSize: 12,
    },
    age: {
        color: 'white',
        fontSize: 9,
        padding: 2,
        backgroundColor: '#636363',
        borderRadius: 2,
    },
    playButton: {
        backgroundColor: 'lightgrey',
        borderRadius: 3,
        padding: 7,
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 8,
        marginVertical: 10,
        alignItems: 'center',
    },
});
