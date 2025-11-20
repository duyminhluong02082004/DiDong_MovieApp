import { useAuthStore } from '@/store/useAuthStore';
import { useLanguageStore } from '@/store/useLanguageStore';
import { translations } from '@/utils/translations';
import { FontAwesome } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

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

            <Text style={styles.description}>{description}</Text>

            <Pressable
                style={[styles.playButton, !user && styles.playButtonDisabled]}
                onPress={() => {
                    if (user) {
                        onPlayMediaPressed();
                    } else {
                        router.replace('/Screens/auth/Login');
                    }
                }}
            >
                <FontAwesome name={user ? 'play' : 'sign-in'} size={20} color="white" />
                <Text style={{ fontWeight: '600', color: 'white' }}>{user ? t.play : t.login}</Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    title: {
        color: 'white',
        fontSize: 24,
        fontWeight: 'bold',
        letterSpacing: 0.5,
        marginBottom: 8,
    },
    headerContainer: {
        flexDirection: 'row',
        gap: 12,
        alignItems: 'center',
        marginBottom: 12,
    },
    metaInfoText: {
        color: '#ccc',
        fontSize: 14,
        fontWeight: '500',
    },
    age: {
        color: 'white',
        fontSize: 12,
        paddingVertical: 4,
        paddingHorizontal: 8,
        backgroundColor: '#E50914',
        borderRadius: 4,
        fontWeight: 'bold',
    },
    description: {
        color: '#ddd',
        fontSize: 16,
        lineHeight: 24,
        marginBottom: 20,
    },
    playButton: {
        backgroundColor: '#E50914',
        borderRadius: 8,
        paddingVertical: 12,
        paddingHorizontal: 24,
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 8,
        marginVertical: 10,
        alignItems: 'center',
        ...Platform.select({
            ios: {
                shadowColor: '#E50914',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
            },
            android: {
                elevation: 6,
            },
        }),
    },
    playButtonDisabled: {
        backgroundColor: '#666',
    },
});
