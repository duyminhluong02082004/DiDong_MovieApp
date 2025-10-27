import { IEpisode } from '@/types/backend';
import { Text, TouchableOpacity } from 'react-native';

export default function EpisodeListItem({ episode }: { episode: IEpisode }) {
    return (
        <TouchableOpacity style={{ paddingVertical: 8 }}>
            <Text style={{ color: 'white', fontWeight: 'bold' }}>{episode.title}</Text>
            <Text style={{ color: '#ccc' }}>{episode.duration}</Text>
        </TouchableOpacity>
    );
}
