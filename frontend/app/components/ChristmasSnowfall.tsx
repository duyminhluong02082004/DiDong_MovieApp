import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, Animated, Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

interface Snowflake {
    id: number;
    x: Animated.Value;
    y: Animated.Value;
    opacity: number; // Static opacity - không animated để giảm tính toán
    size: number;
    speed: number;
}

const ChristmasSnowfall = () => {
    const snowflakes = useRef<Snowflake[]>([]);
    const animationsRef = useRef<any[]>([]);
    const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);
    const hasInitialized = useRef(false);

    // Khởi tạo snowflakes ngay khi component được tạo
    if (snowflakes.current.length === 0) {
        snowflakes.current = Array.from({ length: 10 }, (_, i) => ({
            id: i,
            x: new Animated.Value(Math.random() * width),
            y: new Animated.Value(-20 - Math.random() * height),
            opacity: Math.random() * 0.5 + 0.3, // Static opacity (0.3-0.8)
            size: Math.random() * 3 + 2,
            speed: Math.random() * 3000 + 4000,
        }));
    }

    useEffect(() => {
        if (hasInitialized.current) return;
        hasInitialized.current = true;

        const flakes = snowflakes.current;

        // Animate mỗi bông tuyết
        flakes.forEach((flake, index) => {
            const animate = () => {
                const startX = Math.random() * width;
                flake.y.setValue(-20);
                flake.x.setValue(startX);

                // Giảm animations - chỉ dùng parallel với 2 timings đơn giản
                const animation = Animated.parallel([
                    Animated.timing(flake.y, {
                        toValue: height + 20,
                        duration: flake.speed,
                        useNativeDriver: true,
                    }),
                    // Bỏ sequence, chỉ dùng 1 timing cho x để giảm tính toán
                    Animated.timing(flake.x, {
                        toValue: startX + (Math.random() * 80 - 40),
                        duration: flake.speed,
                        useNativeDriver: true,
                    }),
                ]);

                animation.start(({ finished }) => {
                    if (finished) {
                        animate(); // Loop
                    }
                });

                return animation;
            };

            // Stagger start để tuyết không rơi cùng lúc
            const timeout = setTimeout(() => {
                const anim = animate();
                animationsRef.current.push(anim);
            }, index * 300);
            
            timeoutsRef.current.push(timeout);
        });

        return () => {
            hasInitialized.current = false;
            // Clear timeouts
            timeoutsRef.current.forEach((timeout) => clearTimeout(timeout));
            timeoutsRef.current = [];
            // Stop tất cả animations khi unmount
            animationsRef.current.forEach((anim) => {
                if (anim && anim.stop) {
                    anim.stop();
                }
            });
            animationsRef.current = [];
            flakes.forEach((flake) => {
                flake.y.stopAnimation();
                flake.x.stopAnimation();
            });
        };
    }, []);

    return (
        <View style={styles.container} pointerEvents="none">
            {snowflakes.current.map((flake) => (
                <Animated.View
                    key={flake.id}
                    style={[
                        styles.snowflake,
                        {
                            width: flake.size,
                            height: flake.size,
                            opacity: flake.opacity, // Static opacity
                            transform: [
                                { translateX: flake.x },
                                { translateY: flake.y },
                            ],
                        },
                    ]}
                />
            ))}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        ...StyleSheet.absoluteFillObject,
        zIndex: 1,
    },
    snowflake: {
        position: 'absolute',
        backgroundColor: '#fff',
        borderRadius: 50,
        // Shadow đã bỏ hoàn toàn để giảm GPU 60-70%
    },
});

export default ChristmasSnowfall;
