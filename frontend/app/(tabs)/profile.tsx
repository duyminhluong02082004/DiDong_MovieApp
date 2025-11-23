import ChristmasSnowfall from '@/app/components/ChristmasSnowfall';
import { useAuthStore } from '@/store/useAuthStore';
import { useLanguageStore } from '@/store/useLanguageStore';
import { translations } from '@/utils/translations';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect } from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';

export default function Profile() {
    const { logout, user, checkAuth, isEdit } = useAuthStore();
    const { language, setLanguage } = useLanguageStore();
    const t = translations[language];

    useEffect(() => {
        if (isEdit) {
            checkAuth();
        }
    }, [isEdit]);

    const handleLogout = async () => {
        await logout();
        router.replace('/(tabs)');
        Alert.alert(t.loggedOut, t.loggedOutMessage);
    };

    const handleLogin = () => {
        router.push('/Screens/auth/Login');
    };

    const handleEditProfile = () => {
        router.push('/Screens/profile/Edit');
    };

    const toggleLanguage = () => {
        setLanguage(language === 'en' ? 'vi' : 'en');
    };

    const avatarUri =
        user?.profileImage || `https://api.dicebear.com/7.x/avataaars/png?seed=${user?.username || 'Guest'}`;

    return (
        <View style={styles.container}>
            {/* Christmas Effect */}
            <ChristmasSnowfall />

            {user ? (
                <View style={styles.profileCard}>
                    {/* Christmas decorations at top */}
                    <View style={styles.christmasDecor}>
                        <MaterialCommunityIcons name="pine-tree" size={24} color="#2d7a2d" />
                        <MaterialCommunityIcons name="snowflake" size={20} color="#87CEEB" />
                        <MaterialCommunityIcons name="star" size={22} color="#FFD700" />
                        <MaterialCommunityIcons name="snowflake" size={20} color="#87CEEB" />
                        <MaterialCommunityIcons name="pine-tree" size={24} color="#2d7a2d" />
                    </View>

                    <View style={styles.avatarContainer}>
                        <Image source={{ uri: avatarUri }} style={styles.avatar} />
                        <View style={styles.avatarOverlay} />
                        {/* Christmas hat decoration on avatar */}
                        <View style={styles.christmasHat}>
                            <MaterialCommunityIcons name="hat-fedora" size={32} color="#c41e3a" />
                        </View>
                    </View>

                    <View style={styles.userInfo}>
                        <Text style={styles.username}>{user.username}</Text>
                        <Text style={styles.email}>{user.email}</Text>
                    </View>

                    {/* Language Toggle */}
                    <View style={styles.section}>
                        <View style={styles.sectionTitleContainer}>
                            <MaterialCommunityIcons name="star" size={14} color="#FFD700" />
                            <Text style={styles.sectionTitle}>{t.language}</Text>
                            <MaterialCommunityIcons name="star" size={14} color="#FFD700" />
                        </View>
                        <Pressable style={styles.languageToggle} onPress={toggleLanguage}>
                            <View style={[styles.languageOption, language === 'en' && styles.activeLanguageOption]}>
                                <Text style={[styles.languageText, language === 'en' && styles.activeLanguageText]}>
                                    EN
                                </Text>
                            </View>
                            <Ionicons name="swap-horizontal" size={20} color="#e50914" />
                            <View style={[styles.languageOption, language === 'vi' && styles.activeLanguageOption]}>
                                <Text style={[styles.languageText, language === 'vi' && styles.activeLanguageText]}>
                                    VI
                                </Text>
                            </View>
                        </Pressable>
                    </View>

                    <View style={styles.buttonContainer}>
                        <Pressable style={styles.editButton} onPress={handleEditProfile}>
                            <MaterialCommunityIcons name="snowflake" size={16} color="#87CEEB" />
                            <Ionicons name="person-outline" size={20} color="#FFD700" />
                            <Text style={styles.buttonText}>{t.editProfile}</Text>
                            <MaterialCommunityIcons name="star" size={16} color="#FFD700" />
                        </Pressable>

                        <Pressable style={styles.logoutButton} onPress={handleLogout}>
                            <MaterialCommunityIcons name="gift" size={18} color="#FFD700" />
                            <Ionicons name="log-out-outline" size={20} color="#fff" />
                            <Text style={styles.buttonText}>{t.logout}</Text>
                        </Pressable>
                    </View>
                </View>
            ) : (
                <View style={styles.guestCard}>
                    {/* Christmas decorations at top */}
                    <View style={styles.christmasDecor}>
                        <MaterialCommunityIcons name="pine-tree" size={24} color="#2d7a2d" />
                        <MaterialCommunityIcons name="snowflake" size={20} color="#87CEEB" />
                        <MaterialCommunityIcons name="star" size={22} color="#FFD700" />
                        <MaterialCommunityIcons name="snowflake" size={20} color="#87CEEB" />
                        <MaterialCommunityIcons name="pine-tree" size={24} color="#2d7a2d" />
                    </View>

                    {/* Language Toggle */}
                    <View style={styles.languageContainer}>
                        <Pressable style={styles.languageToggle} onPress={toggleLanguage}>
                            <View style={[styles.languageOption, language === 'en' && styles.activeLanguageOption]}>
                                <Text style={[styles.languageText, language === 'en' && styles.activeLanguageText]}>
                                    EN
                                </Text>
                            </View>
                            <Ionicons name="swap-horizontal" size={24} color="#2d7a2d" style={styles.icon} />
                            <View style={[styles.languageOption, language === 'vi' && styles.activeLanguageOption]}>
                                <Text style={[styles.languageText, language === 'vi' && styles.activeLanguageText]}>
                                    VI
                                </Text>
                            </View>
                        </Pressable>
                    </View>

                    {/* Title */}
                    <View style={styles.guestTitleContainer}>
                        <MaterialCommunityIcons name="gift" size={20} color="#c41e3a" />
                        <Text style={styles.title}>{t.notLoggedIn}</Text>
                        <MaterialCommunityIcons name="gift" size={20} color="#c41e3a" />
                    </View>

                    {/* Login Button */}
                    <Pressable style={styles.loginButton} onPress={handleLogin}>
                        <MaterialCommunityIcons name="snowflake" size={18} color="#87CEEB" />
                        <Ionicons name="log-in-outline" size={24} color="#fff" />
                        <Text style={styles.buttonText}>{t.login}</Text>
                        <MaterialCommunityIcons name="star" size={18} color="#FFD700" />
                    </Pressable>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#0a0f0a',
        paddingHorizontal: 16,
        paddingVertical: 20,
    },
    christmasDecor: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        marginBottom: 20,
        paddingHorizontal: 20,
    },
    profileCard: {
        backgroundColor: 'rgba(20, 50, 30, 0.4)',
        borderRadius: 24,
        padding: 24,
        width: '95%',
        maxWidth: 400,
        alignItems: 'center',
        shadowColor: '#2d7a2d',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.5,
        shadowRadius: 16,
        elevation: 8,
        borderWidth: 2,
        borderColor: 'rgba(45, 122, 45, 0.6)',
    },
    avatarContainer: {
        position: 'relative',
        marginBottom: 24,
        shadowColor: '#FFD700',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 8,
        elevation: 6,
    },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
        borderWidth: 3,
        borderColor: '#FFD700',
    },
    avatarOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        borderRadius: 50,
        backgroundColor: 'rgba(255, 215, 0, 0.1)',
    },
    christmasHat: {
        position: 'absolute',
        top: -10,
        right: -5,
        transform: [{ rotate: '15deg' }],
    },
    userInfo: {
        alignItems: 'center',
        marginBottom: 32,
        width: '100%',
    },
    username: {
        color: '#FFD700',
        fontSize: 24,
        fontWeight: '900',
        marginBottom: 6,
        textAlign: 'center',
        textShadowColor: 'rgba(255, 215, 0, 0.6)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 4,
        letterSpacing: 0.5,
    },
    email: {
        color: '#c9d1c9',
        fontSize: 14,
        textAlign: 'center',
        fontWeight: '600',
    },
    section: {
        width: '100%',
        marginBottom: 32,
    },
    sectionTitleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        marginBottom: 16,
    },
    sectionTitle: {
        color: '#FFD700',
        fontSize: 16,
        fontWeight: '800',
        textAlign: 'center',
        letterSpacing: 0.5,
        textShadowColor: 'rgba(255, 215, 0, 0.4)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 2,
    },
    languageToggle: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(45, 122, 45, 0.2)',
        borderRadius: 20,
        paddingHorizontal: 16,
        paddingVertical: 8,
        alignSelf: 'center',
        borderWidth: 1.5,
        borderColor: 'rgba(45, 122, 45, 0.5)',
    },
    languageOption: {
        paddingVertical: 6,
        paddingHorizontal: 16,
        borderRadius: 16,
        minWidth: 40,
        alignItems: 'center',
    },
    activeLanguageOption: {
        backgroundColor: '#2d7a2d',
        shadowColor: '#FFD700',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.5,
        shadowRadius: 4,
        elevation: 4,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: 'rgba(255, 215, 0, 0.6)',
    },
    languageText: {
        fontSize: 14,
        color: '#c9d1c9',
        fontWeight: '700',
        textAlign: 'center',
    },
    activeLanguageText: {
        color: '#FFD700',
        fontWeight: '900',
        textShadowColor: 'rgba(255, 215, 0, 0.4)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 2,
    },
    buttonContainer: {
        width: '100%',
        gap: 12,
    },
    editButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: 'rgba(45, 122, 45, 0.4)',
        paddingVertical: 16,
        paddingHorizontal: 20,
        borderRadius: 16,
        shadowColor: '#2d7a2d',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.5,
        shadowRadius: 8,
        borderWidth: 2,
        borderColor: 'rgba(255, 215, 0, 0.6)',
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: '#c41e3a',
        paddingVertical: 16,
        paddingHorizontal: 20,
        borderRadius: 16,
        shadowColor: '#c41e3a',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.6,
        shadowRadius: 8,
        elevation: 6,
        borderWidth: 2,
        borderColor: 'rgba(255, 215, 0, 0.6)',
    },
    guestCard: {
        backgroundColor: 'rgba(20, 50, 30, 0.4)',
        borderRadius: 24,
        padding: 32,
        width: '95%',
        maxWidth: 400,
        alignItems: 'center',
        shadowColor: '#2d7a2d',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.5,
        shadowRadius: 16,
        elevation: 8,
        borderWidth: 2,
        borderColor: 'rgba(45, 122, 45, 0.6)',
    },
    languageContainer: {
        marginBottom: 32,
    },
    icon: {
        marginHorizontal: 8,
    },
    title: {
        fontSize: 20,
        fontWeight: '900',
        textAlign: 'center',
        color: '#FFD700',
        letterSpacing: 0.5,
        textShadowColor: 'rgba(255, 215, 0, 0.6)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 4,
    },
    guestTitleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginBottom: 32,
    },
    loginButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: '#c41e3a',
        paddingVertical: 16,
        paddingHorizontal: 32,
        borderRadius: 16,
        shadowColor: '#c41e3a',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.6,
        shadowRadius: 8,
        elevation: 6,
        minWidth: 200,
        borderWidth: 2,
        borderColor: 'rgba(255, 215, 0, 0.6)',
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '800',
        letterSpacing: 0.3,
    },
});
