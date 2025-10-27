import { useAuthStore } from '@/store/useAuthStore';
import { router } from 'expo-router';
import React from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

export default function MyNetflix() {
    const { logout } = useAuthStore();

    const handleLogout = async () => {
        await logout();
        router.push('/screens/auth/FormSignIn');
        Alert.alert('Logged Out', 'You have been successfully logged out.');
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>My Netflix!</Text>
            <Pressable style={styles.logoutButton} onPress={handleLogout}>
                <Text style={styles.logoutText}>Logout</Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'black',
    },
    title: {
        color: 'white',
        fontSize: 24,
        marginBottom: 30,
    },
    logoutButton: {
        backgroundColor: '#e50914',
        paddingVertical: 12,
        paddingHorizontal: 30,
        borderRadius: 5,
    },
    logoutText: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
    },
});
