import { useAuthStore } from '@/store/useAuthStore';
import { router } from 'expo-router';
import React, { useEffect } from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';

export default function Profile() {
    const { logout, user, checkAuth } = useAuthStore();

    useEffect(() => {
        checkAuth(); // Cập nhật lại dữ liệu người dùng khi màn hình được load
    }, []);

    const handleLogout = async () => {
        await logout();
        router.replace('/(tabs)');
        Alert.alert('Logged Out', 'You have been successfully logged out.');
    };

    const handleLogin = () => {
        router.replace('/screens/auth/Login');
    };

    const handleEditProfile = () => {
        router.push('/screens/profile/Edit');
    };

    const avatarUri =
        user?.profileImage || `https://api.dicebear.com/7.x/avataaars/png?seed=${user?.username || 'Guest'}`;

    return (
        <View style={styles.container}>
            {user ? (
                <>
                    <View style={styles.avatarContainer}>
                        <Image source={{ uri: avatarUri }} style={styles.avatar} />
                    </View>

                    <Text style={styles.username}>{user.username}</Text>
                    <Text style={styles.email}>{user.email}</Text>

                    <View style={styles.buttonContainer}>
                        <Pressable style={styles.editButton} onPress={handleEditProfile}>
                            <Text style={styles.buttonText}>Edit Profile</Text>
                        </Pressable>

                        <Pressable style={styles.logoutButton} onPress={handleLogout}>
                            <Text style={styles.buttonText}>Logout</Text>
                        </Pressable>
                    </View>
                </>
            ) : (
                <>
                    <Text style={styles.title}>You are not logged in</Text>
                    <Pressable style={styles.loginButton} onPress={handleLogin}>
                        <Text style={styles.buttonText}>Login</Text>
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
        backgroundColor: '#000',
        paddingHorizontal: 20,
    },
    avatarContainer: {
        borderWidth: 3,
        borderColor: '#e50914',
        borderRadius: 80,
        padding: 4,
        marginBottom: 20,
    },
    avatar: {
        width: 120,
        height: 120,
        borderRadius: 60,
    },
    username: {
        color: '#fff',
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 6,
    },
    email: {
        color: '#aaa',
        fontSize: 16,
        marginBottom: 25,
    },
    title: {
        color: 'white',
        fontSize: 22,
        marginBottom: 20,
    },
    buttonContainer: {
        flexDirection: 'row',
        gap: 12,
    },
    editButton: {
        backgroundColor: '#444',
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 6,
    },
    logoutButton: {
        backgroundColor: '#e50914',
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 6,
    },
    loginButton: {
        backgroundColor: '#e50914',
        paddingVertical: 12,
        paddingHorizontal: 30,
        borderRadius: 6,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});
