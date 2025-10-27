import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

export default function ReviewList({ mediaId }: { mediaId: string }) {
    const [reviews, setReviews] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchReviews = async () => {
            const res = await fetch(`https://api.example.com/movies/${mediaId}/reviews`);
            const data = await res.json();
            setReviews(data);
            setLoading(false);
        };
        fetchReviews();
    }, [mediaId]);

    if (loading) return <ActivityIndicator color="#fff" />;

    return (
        <View style={{ gap: 12 }}>
            {reviews.map((r) => (
                <View key={r.id} style={{ backgroundColor: '#222', padding: 10, borderRadius: 8 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                        <Ionicons name="person-circle-outline" size={20} color="#ccc" />
                        <Text style={{ color: 'white', marginLeft: 6 }}>{r.user}</Text>
                    </View>
                    <Text style={{ color: '#ddd' }}>{r.comment}</Text>
                    <Text style={{ color: 'gold', marginTop: 4 }}>⭐ {r.rating}/5</Text>
                </View>
            ))}
        </View>
    );
}
