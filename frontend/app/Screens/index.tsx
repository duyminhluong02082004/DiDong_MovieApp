import { router } from 'expo-router';
import React, { useEffect } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAuthStore } from '@/store/useAuthStore';

export default function LoginScreen() {
    const { user, checkAuth } = useAuthStore();

    useEffect(() => {
        const checkLogin = async () => {
            await checkAuth();
            if (user) {
                router.push('/(tabs)');
            }
        };
        checkLogin();
    }, []);

    console.log('Current user in LoginScreen:', user);

    return (
        <View style={styles.pageContainer}>
            <View style={styles.header}>
                <Image style={styles.headerImage} />
                <View style={styles.headerOptions}>
                    <Text style={styles.headerText}>Help</Text>
                    <Text style={styles.headerText}>Privacy</Text>
                </View>
            </View>

            <View style={styles.loginMessageContainer}>
                <Image style={styles.loginMessageImage} source={require('../../assets/images/Logo.jpg')} />
                <Text style={styles.loginHeading}>Watch on any device</Text>
                <Text style={styles.loginMessageText}>
                    Stream on your phone, tablet, laptop, and TV without paying more.
                </Text>
            </View>

            <Pressable style={styles.loginButton} onPress={() => router.push('/Screens/FormSignIn')}>
                <Text style={styles.loginButtonText}>Login</Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    pageContainer: {
        flex: 1,
        backgroundColor: 'black',
        padding: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    headerImage: {
        width: 100,
        height: 50,
        resizeMode: 'contain',
    },
    headerOptions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: 100,
    },
    headerText: {
        color: 'white',
    },
    loginMessageContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        flex: 1,
    },
    loginMessageImage: {
        width: 300,
        height: 300,
        resizeMode: 'contain',
    },
    loginMessageText: {
        color: 'white',
        fontSize: 18,
        textAlign: 'center',
        width: 300,
    },
    loginButton: {
        backgroundColor: '#D23027',
        height: 50,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loginHeading: {
        color: 'white',
        fontSize: 30,
        fontWeight: 'bold',
        textAlign: 'center',
        marginVertical: 20,
        width: 300,
    },
    loginButtonText: {
        color: 'white',
        fontSize: 20,
        fontWeight: 'bold',
    },
});
