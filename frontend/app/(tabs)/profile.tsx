import { useAuthStore } from '@/store/useAuthStore';
import { router } from 'expo-router';
import React from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';

export default function MyNetflix() {
    const { logout, user } = useAuthStore();

    const handleLogout = async () => {
        await logout();
        router.push('/Screens/auth/Login');
        Alert.alert('Logged Out', 'You have been successfully logged out.');
    };

    const handleLogin = () => {
        router.push('/screens/auth/Login');
    };

    console.log('User in Profile Screen:', user);

    return (
        <View style={styles.container}>
            {user ? (
                <>
                    <Image
                        source={{
                            uri:
                                user.profileImage || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`,
                        }}
                        style={styles.avatar}
                    />
                    <Text style={styles.username}>{user.username}</Text>
                    <Text style={styles.email}>{user.email}</Text>

                    <Pressable style={styles.logoutButton} onPress={handleLogout}>
                        <Text style={styles.logoutText}>Logout</Text>
                    </Pressable>
                </>
            ) : (
                <>
                    <Text style={styles.title}>You are not logged in</Text>
                    <Pressable style={styles.loginButton} onPress={handleLogin}>
                        <Text style={styles.loginText}>Login</Text>
                    </Pressable>
                </>
            )}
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
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
        marginBottom: 20,
        borderColor: 'white',
        borderWidth: 2,
    },
    username: {
        color: 'white',
        fontSize: 22,
        fontWeight: '600',
        marginBottom: 6,
    },
    email: {
        color: '#aaa',
        fontSize: 16,
        marginBottom: 20,
    },
    title: {
        color: 'white',
        fontSize: 22,
        marginBottom: 20,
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
    loginButton: {
        backgroundColor: '#e50914',
        paddingVertical: 12,
        paddingHorizontal: 30,
        borderRadius: 5,
    },
    loginText: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
    },
});
