import { VideoPlayer, VideoView } from "expo-video";
import { ImageBackground, Text, View, StyleSheet, ActivityIndicator } from "react-native";
import { AntDesign } from '@expo/vector-icons';
import { router } from "expo-router";
import { useEffect, useState } from "react";

type MediaHeaderProps = {
  thumbnail: string;
  trailerPlayer: VideoPlayer;
  mediaPlayer: VideoPlayer;
  videoViewRef: React.RefObject<VideoView | null>;
  showTrailer: boolean;                 // NEW
  onExitFullscreen?: () => void;        // NEW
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

      {/* Trailer chỉ hiển thị khi showTrailer = true */}
      {showTrailer && (
        <>
          {isTrailerLoading && (
            <ImageBackground source={{ uri: thumbnail }} style={[StyleSheet.absoluteFill, styles.imageBackground]}>
              <ActivityIndicator size="large" color="white" />
            </ImageBackground>
          )}
          <VideoView
            style={StyleSheet.absoluteFill}
            player={trailerPlayer}
            onFirstFrameRender={() => setIsTrailerLoading(false)}
          />
        </>
      )}

      {/* Media phát inline, luôn chiếm vị trí header */}
      <VideoView
        ref={videoViewRef}
        style={StyleSheet.absoluteFill}
        player={mediaPlayer}
        onFullscreenExit={() => {
          // Giữ media tiếp tục phát inline
          mediaPlayer.play();
          // Ẩn & pause trailer
          onExitFullscreen?.();
          trailerPlayer.pause();
        }}
      />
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
    zIndex: 1,
    alignSelf: 'flex-end',
    padding: 10,
  },
});
