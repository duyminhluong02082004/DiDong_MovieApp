import { useAuthStore } from '@/store/useAuthStore';
import { useLanguageStore } from '@/store/useLanguageStore';
import { translations } from '@/utils/translations';
import { FontAwesome, MaterialCommunityIcons } from '@expo/vector-icons';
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
                <MaterialCommunityIcons name="snowflake" size={16} color="#87CEEB" />
                <FontAwesome name={user ? 'play' : 'sign-in'} size={20} color="white" />
                <Text style={{ fontWeight: '700', color: 'white', fontSize: 16 }}>{user ? t.play : t.login}</Text>
                <MaterialCommunityIcons name="star" size={16} color="#FFD700" />
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    title: {
        color: '#FFD700',
        fontSize: 26,
        fontWeight: '900',
        letterSpacing: 0.8,
        marginBottom: 8,
        textShadowColor: 'rgba(255, 215, 0, 0.5)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 4,
    },
    headerContainer: {
        flexDirection: 'row',
        gap: 12,
        alignItems: 'center',
        marginBottom: 12,
    },
    metaInfoText: {
        color: '#2d7a2d',
        fontSize: 14,
        fontWeight: '700',
    },
    age: {
        color: 'white',
        fontSize: 12,
        paddingVertical: 4,
        paddingHorizontal: 8,
        backgroundColor: '#c41e3a',
        borderRadius: 4,
        fontWeight: 'bold',
        borderWidth: 1,
        borderColor: '#FFD700',
    },
    description: {
        color: '#e5e5e5',
        fontSize: 16,
        lineHeight: 24,
        marginBottom: 20,
    },
    playButton: {
        backgroundColor: '#2d7a2d',
        borderRadius: 12,
        paddingVertical: 14,
        paddingHorizontal: 28,
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 10,
        marginVertical: 10,
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'rgba(255, 215, 0, 0.6)',
        ...Platform.select({
            ios: {
                shadowColor: '#2d7a2d',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.6,
                shadowRadius: 10,
            },
            android: {
                elevation: 8,
            },
        }),
    },
    playButtonDisabled: {
        backgroundColor: '#555',
        borderColor: '#666',
    },
});
