import ChristmasSnowfall from '@/app/components/ChristmasSnowfall';
import { useAuthStore } from '@/store/useAuthStore';
import { useLanguageStore } from '@/store/useLanguageStore';
import { translations } from '@/utils/translations';
import { Feather, Ionicons, MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

export default function FormSignUp() {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
    });

    const { register } = useAuthStore();
    const { language } = useLanguageStore();
    const t = translations[language];

    async function handleSignUp() {
        const { username, email, password } = formData;

        if (!username || !email || !password) {
            Alert.alert(t.missingInformation, t.pleaseFillAllFields);
            return;
        }

        try {
            const { success, message } = await register(username, email, password);
            if (success) {
                Alert.alert(t.success, message, [{ text: 'OK', onPress: () => router.push('/Screens/auth/Login') }]);
            } else {
                Alert.alert(t.error, message);
            }
        } catch (error: any) {
            Alert.alert(t.error, error.message || t.serverNotReachable);
        }
    }

    return (
        <View style={styles.pageContainer}>
            {/* Christmas Effects */}
            <ChristmasSnowfall />

            <View style={styles.header}>
                <Pressable style={styles.backButton} onPress={() => router.back()}>
                    <Feather name="chevron-left" size={24} color="white" />
                </Pressable>
                <Image style={styles.headerImage} source={require('../../../assets/images/Logo.jpg')} />
                <Pressable style={styles.helpButton}>
                    <Text style={styles.headerText}>{t.help}</Text>
                </Pressable>
            </View>

            <View style={styles.formContainer}>
                <View style={styles.welcomeSection}>
                    <View style={styles.christmasTitle}>
                        <MaterialCommunityIcons name="gift" size={28} color="#c41e3a" />
                        <Text style={styles.welcomeTitle}>{t.createAccount}</Text>
                        <MaterialCommunityIcons name="star" size={24} color="#FFD700" />
                    </View>
                    <Text style={styles.welcomeSubtitle}>{t.joinUsAndStartWatching}</Text>
                </View>

                <View style={styles.inputContainer}>
                    <View style={styles.inputWrapper}>
                        <Feather name="user" size={20} color="#ccc" style={styles.inputIcon} />
                        <TextInput
                            style={styles.formInput}
                            placeholder={t.username}
                            placeholderTextColor="#888"
                            autoCapitalize="none"
                            onChangeText={(text) => setFormData({ ...formData, username: text })}
                        />
                    </View>

                    <View style={styles.inputWrapper}>
                        <MaterialIcons name="email" size={20} color="#ccc" style={styles.inputIcon} />
                        <TextInput
                            style={styles.formInput}
                            placeholder={t.emailAddress}
                            placeholderTextColor="#888"
                            keyboardType="email-address"
                            autoCapitalize="none"
                            onChangeText={(text) => setFormData({ ...formData, email: text })}
                        />
                    </View>

                    <View style={styles.inputWrapper}>
                        <Feather name="lock" size={20} color="#ccc" style={styles.inputIcon} />
                        <TextInput
                            style={styles.formInput}
                            placeholder={t.password}
                            placeholderTextColor="#888"
                            secureTextEntry
                            onChangeText={(text) => setFormData({ ...formData, password: text })}
                        />
                    </View>
                </View>

                <Pressable style={styles.formButton} onPress={handleSignUp}>
                    <Text style={styles.formButtonText}>{t.createAccount}</Text>
                    <Ionicons name="person-add" size={20} color="white" />
                </Pressable>

                <View style={styles.divider}>
                    <View style={styles.dividerLine} />
                    <Text style={styles.dividerText}>{t.or}</Text>
                    <View style={styles.dividerLine} />
                </View>

                <Pressable style={styles.signinBtn} onPress={() => router.replace('/Screens/auth/Login')}>
                    <Text style={styles.signinText}>
                        {t.alreadyHaveAccount} <Text style={styles.signinLink}>{t.signIn}</Text>
                    </Text>
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    pageContainer: {
        flex: 1,
        backgroundColor: '#0a0f0a',
        paddingHorizontal: 20,
        paddingTop: 50,
        paddingBottom: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 40,
    },
    backButton: {
        padding: 8,
        borderRadius: 20,
        backgroundColor: 'rgba(45, 122, 45, 0.3)',
        borderWidth: 1.5,
        borderColor: 'rgba(255, 215, 0, 0.6)',
    },
    headerImage: {
        width: 100,
        height: 32,
        resizeMode: 'contain',
        opacity: 0.9,
        borderRadius: 8,
    },
    helpButton: {
        padding: 8,
    },
    headerText: {
        color: '#FFD700',
        fontSize: 16,
        fontWeight: '700',
        letterSpacing: 0.3,
    },
    formContainer: {
        flex: 1,
        justifyContent: 'center',
    },
    welcomeSection: {
        alignItems: 'center',
        marginBottom: 40,
    },
    christmasTitle: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 8,
    },
    welcomeTitle: {
        fontSize: 32,
        fontWeight: '900',
        color: '#FFD700',
        textAlign: 'center',
        letterSpacing: 0.8,
        textShadowColor: 'rgba(255, 215, 0, 0.6)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 4,
    },
    welcomeSubtitle: {
        fontSize: 16,
        color: '#c9d1c9',
        textAlign: 'center',
        fontWeight: '600',
    },
    inputContainer: {
        width: '100%',
        marginBottom: 30,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(45, 122, 45, 0.15)',
        borderRadius: 16,
        marginBottom: 16,
        paddingHorizontal: 16,
        paddingVertical: 4,
        borderWidth: 2,
        borderColor: 'rgba(45, 122, 45, 0.5)',
    },
    inputIcon: {
        marginRight: 12,
    },
    formInput: {
        flex: 1,
        height: 48,
        color: '#FFD700',
        fontSize: 16,
        fontWeight: '600',
        paddingVertical: 8,
    },
    formButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#c41e3a',
        borderRadius: 16,
        paddingVertical: 16,
        paddingHorizontal: 24,
        marginBottom: 24,
        borderWidth: 2,
        borderColor: 'rgba(255, 215, 0, 0.6)',
        shadowColor: '#c41e3a',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.6,
        shadowRadius: 8,
        elevation: 6,
    },
    formButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '900',
        marginRight: 8,
        letterSpacing: 0.5,
    },
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 32,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: 'rgba(45, 122, 45, 0.5)',
    },
    dividerText: {
        color: '#c9d1c9',
        fontSize: 14,
        marginHorizontal: 16,
        fontWeight: '700',
    },
    signinBtn: {
        alignSelf: 'center',
    },
    signinText: {
        color: '#c9d1c9',
        fontSize: 16,
        textAlign: 'center',
        fontWeight: '600',
    },
    signinLink: {
        color: '#2d7a2d',
        fontWeight: '800',
    },
});
