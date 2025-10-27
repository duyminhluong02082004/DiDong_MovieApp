import { AntDesign } from '@expo/vector-icons';
import { router } from 'expo-router';
import { VideoPlayer, VideoView } from 'expo-video';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ImageBackground, StyleSheet, View } from 'react-native';

type MediaHeaderProps = {
    thumbnail: string;
    trailerPlayer: VideoPlayer;
    mediaPlayer: VideoPlayer;
    videoViewRef: React.RefObject<VideoView | null>;
    showTrailer: boolean;
    onExitFullscreen?: () => void;
};

export default function MediaHeader(props: MediaHeaderProps) {
    const [isTrailerLoading, setIsTrailerLoading] = useState(true);
    const { thumbnail, trailerPlayer, mediaPlayer, videoViewRef, showTrailer, onExitFullscreen } = props;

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

            {/* 1) Media phát inline LUÔN ở dưới cùng */}
            <VideoView
                ref={videoViewRef}
                style={[StyleSheet.absoluteFill, { zIndex: 1 }]}
                player={mediaPlayer}
                onFullscreenExit={() => {
                    // Giữ media tiếp tục phát inline
                    mediaPlayer.play();
                    // Ẩn & pause trailer
                    onExitFullscreen?.();
                    trailerPlayer.pause();
                }}
            />

            {/* 2) Trailer chỉ hiển thị khi showTrailer = true, nằm TRÊN media */}
            {showTrailer && (
                <View style={[StyleSheet.absoluteFill, { zIndex: 2 }]}>
                    {isTrailerLoading && (
                        <ImageBackground
                            source={{ uri: thumbnail }}
                            style={[StyleSheet.absoluteFill, styles.imageBackground, { zIndex: 3 }]}
                        >
                            <ActivityIndicator size="large" color="white" />
                        </ImageBackground>
                    )}
                    <VideoView
                        style={StyleSheet.absoluteFill}
                        player={trailerPlayer}
                        onFirstFrameRender={() => setIsTrailerLoading(false)}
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
    },
    imageBackground: {
        justifyContent: 'center',
        opacity: 0.6,
    },
    closeIcon: {
        zIndex: 4, // đảm bảo luôn nổi trên video
        alignSelf: 'flex-end',
        padding: 10,
    },
});
