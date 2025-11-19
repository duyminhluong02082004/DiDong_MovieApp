import { useMediaStore } from '@/store/useMediaStore';
import { useLanguageStore } from '@/store/useLanguageStore';
import { translations } from '@/utils/translations';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

export default function ReviewList({ mediaId }: { mediaId: string }) {
    const { reviews, getReviewsByMediaId } = useMediaStore();
    const { language } = useLanguageStore();
    const t = translations[language];
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchReviews = async () => {
            const res = await getReviewsByMediaId(mediaId);
            if (res.success) {
                setLoading(false);
            }
        };
        fetchReviews();
    }, [mediaId]);

    if (loading) return <ActivityIndicator color="#fff" />;

    if (!reviews || reviews.length === 0) {
        return (
            <View style={{ alignItems: 'center', marginTop: 10 }}>
                <Ionicons name="chatbubble-outline" size={30} color="#888" />
                <Text style={{ color: '#aaa', marginTop: 6, fontStyle: 'italic' }}>{t.noReviews}</Text>
            </View>
        );
    }

    return (
        <View style={{ gap: 12 }}>
            {reviews &&
                reviews.length > 0 &&
                reviews.map((r) => (
                    <View key={r._id} style={{ backgroundColor: '#222', padding: 10, borderRadius: 8 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                            <Ionicons name="person-circle-outline" size={20} color="#ccc" />
                            <Text style={{ color: 'white', marginLeft: 6 }}>{r.user.username}</Text>
                        </View>
                        <Text style={{ color: '#ddd' }}>{r.comment}</Text>
                        <Text style={{ color: 'gold', marginTop: 4 }}>⭐ {r.rating}/5</Text>
                    </View>
                ))}
        </View>
    );
}
