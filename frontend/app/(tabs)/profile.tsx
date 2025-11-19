import { useAuthStore } from '@/store/useAuthStore';
import { useLanguageStore } from '@/store/useLanguageStore';
import { translations } from '@/utils/translations';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect } from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';

export default function Profile() {
    const { logout, user, checkAuth } = useAuthStore();
    const { language, setLanguage } = useLanguageStore();
    const t = translations[language];

    useEffect(() => {
        checkAuth(); // Cập nhật lại dữ liệu người dùng khi màn hình được load
    }, []);

    const handleLogout = async () => {
        await logout();
        router.replace('/(tabs)');
        Alert.alert(t.loggedOut, t.loggedOutMessage);
    };

    const handleLogin = () => {
        router.replace('/screens/auth/Login');
    };

    const handleEditProfile = () => {
        router.push('/screens/profile/Edit');
    };

    const toggleLanguage = () => {
        setLanguage(language === 'en' ? 'vi' : 'en');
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

                    {/* Language Toggle */}
                    <Pressable style={styles.languageToggle} onPress={toggleLanguage}>
                        <View style={styles.languageOption}>
                            <Text style={[styles.languageText, language === 'en' && styles.activeLanguage]}>EN</Text>
                        </View>
                        <Ionicons name="swap-horizontal" size={20} color="#e50914" />
                        <View style={styles.languageOption}>
                            <Text style={[styles.languageText, language === 'vi' && styles.activeLanguage]}>VI</Text>
                        </View>
                    </Pressable>

                    <View style={styles.buttonContainer}>
                        <Pressable style={styles.editButton} onPress={handleEditProfile}>
                            <Text style={styles.buttonText}>{t.editProfile}</Text>
                        </Pressable>

                        <Pressable style={styles.logoutButton} onPress={handleLogout}>
                            <Text style={styles.buttonText}>{t.logout}</Text>
                        </Pressable>
                    </View>
                </>
            ) : (
                <>
                    {/* Language Toggle for non-logged in users */}
                    <Pressable style={styles.languageToggle} onPress={toggleLanguage}>
                        <View style={styles.languageOption}>
                            <Text style={[styles.languageText, language === 'en' && styles.activeLanguage]}>EN</Text>
                        </View>
                        <Ionicons name="swap-horizontal" size={20} color="#e50914" />
                        <View style={styles.languageOption}>
                            <Text style={[styles.languageText, language === 'vi' && styles.activeLanguage]}>VI</Text>
                        </View>
                    </Pressable>

                    <Text style={styles.title}>{t.notLoggedIn}</Text>
                    <Pressable style={styles.loginButton} onPress={handleLogin}>
                        <Text style={styles.buttonText}>{t.login}</Text>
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
    languageToggle: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 20,
        paddingVertical: 12,
        paddingHorizontal: 20,
        backgroundColor: '#1a1a1a',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#333',
    },
    languageOption: {
        paddingVertical: 4,
        paddingHorizontal: 8,
    },
    languageText: {
        color: '#666',
        fontSize: 16,
        fontWeight: 'bold',
    },
    activeLanguage: {
        color: '#fff',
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
