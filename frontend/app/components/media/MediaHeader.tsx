import { AntDesign, MaterialCommunityIcons } from '@expo/vector-icons';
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
            <View style={styles.christmasDecor}>
                <MaterialCommunityIcons name="snowflake" size={20} color="#87CEEB" style={styles.decorLeft} />
                <MaterialCommunityIcons name="pine-tree" size={24} color="#2d7a2d" style={styles.decorCenter} />
                <MaterialCommunityIcons name="star" size={18} color="#FFD700" style={styles.decorRight} />
            </View>

            <AntDesign
                name="close-circle"
                size={20}
                color="#FFD700"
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
        borderBottomWidth: 2,
        borderBottomColor: 'rgba(45, 122, 45, 0.4)',
    },
    christmasDecor: {
        position: 'absolute',
        top: Platform.OS === 'ios' ? 50 : 30,
        left: 20,
        flexDirection: 'row',
        gap: 15,
        zIndex: 7,
    },
    decorLeft: {
        transform: [{ rotate: '15deg' }],
    },
    decorCenter: {
        marginTop: -5,
    },
    decorRight: {
        transform: [{ rotate: '-15deg' }],
    },
    imageBackground: {
        justifyContent: 'center',
        opacity: 0.6,
    },
    closeIcon: {
        zIndex: 6,
        alignSelf: 'flex-end',
        padding: 10,
        marginTop: Platform.OS === 'ios' ? 40 : 20,
        marginRight: 10,
        backgroundColor: 'rgba(20, 50, 30, 0.9)',
        borderRadius: 20,
        borderWidth: 2,
        borderColor: 'rgba(255, 215, 0, 0.6)',
    },
});
