import { AntDesign } from '@expo/vector-icons';
import { router } from 'expo-router';
import { VideoPlayer, VideoView } from 'expo-video';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ImageBackground, Platform, StyleSheet, View } from 'react-native';

type MediaHeaderProps = {
    thumbnail: string;
    trailerPlayer: VideoPlayer;
    showTrailer: boolean;
};

export default function MediaHeader(props: MediaHeaderProps) {
    const [isTrailerLoading, setIsTrailerLoading] = useState(true);
    const { thumbnail, trailerPlayer, showTrailer } = props;

    // Nếu ẩn trailer, chắc chắn pause trailer
    useEffect(() => {
        if (!showTrailer) {
            trailerPlayer.pause();
            setIsTrailerLoading(false);
        }
    }, [showTrailer, trailerPlayer]);

    return (
        <View style={styles.container}>
            <AntDesign
                name="close-circle"
                size={24}
                color="#3b3b3b"
                style={styles.closeIcon}
                onPress={() => router.back()}
            />

            {/* Trailer Layer - hiện khi showTrailer=true, z-index cao nhất */}
            {showTrailer && (
                <View style={[StyleSheet.absoluteFill, { zIndex: 3, backgroundColor: 'black' }]}>
                    {isTrailerLoading && (
                        <ImageBackground
                            source={{ uri: thumbnail }}
                            style={[StyleSheet.absoluteFill, styles.imageBackground, { zIndex: 4 }]}
                        >
                            <ActivityIndicator size="large" color="white" />
                        </ImageBackground>
                    )}
                    <VideoView
                        style={StyleSheet.absoluteFill}
                        player={trailerPlayer}
                        onFirstFrameRender={() => setIsTrailerLoading(false)}
                        nativeControls={false}
                        contentFit="contain"
                    />
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        height: 226,
        width: '100%',
        position: 'relative',
    },
    imageBackground: {
        justifyContent: 'center',
        opacity: 0.6,
    },
    closeIcon: {
        zIndex: 6,
        alignSelf: 'flex-end',
        padding: 16,
        marginTop: Platform.OS === 'ios' ? 40 : 20,
        marginRight: 10,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        borderRadius: 20,
    },
});
