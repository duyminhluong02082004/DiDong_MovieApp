import ChristmasSnowfall from '@/app/components/ChristmasSnowfall';
import { callResetPassword } from '@/api/auth.api';
import { useLanguageStore } from '@/store/useLanguageStore';
import { translations } from '@/utils/translations';
import { Feather, Ionicons, MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

export default function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const { language } = useLanguageStore();
    const t = translations[language];

    async function handleResetPassword() {
        if (!email || !newPassword || !confirmPassword) {
            Alert.alert(
                t.missingInformation,
                language === 'vi' ? 'Vui lòng điền đầy đủ thông tin.' : 'Please fill in all fields.',
            );
            return;
        }

        if (newPassword !== confirmPassword) {
            Alert.alert(
                t.error,
                language === 'vi' ? 'Mật khẩu xác nhận không khớp.' : 'Passwords do not match.',
            );
            return;
        }

        if (newPassword.length < 6) {
            Alert.alert(
                t.error,
                language === 'vi' ? 'Mật khẩu phải có ít nhất 6 ký tự.' : 'Password must be at least 6 characters.',
            );
            return;
        }

        try {
            setLoading(true);
            const response = await callResetPassword(email, newPassword, confirmPassword);
            Alert.alert(
                t.success,
                response.data.data?.message || (language === 'vi' ? 'Đặt lại mật khẩu thành công!' : 'Password reset successfully!'),
                [{ text: 'OK', onPress: () => router.back() }],
            );
        } catch (error: any) {
            const message = error.response?.data?.message || error.message || t.serverNotReachable;
            Alert.alert(t.error, message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <View style={styles.pageContainer}>
            <ChristmasSnowfall />

            <View style={styles.header}>
                <Pressable style={styles.backButton} onPress={() => router.back()}>
                    <Feather name="chevron-left" size={24} color="white" />
                </Pressable>
                <Image style={styles.headerImage} source={require('../../../assets/images/Logo.jpg')} />
                <View style={styles.helpButton} />
            </View>

            <View style={styles.formContainer}>
                <View style={styles.welcomeSection}>
                    <View style={styles.christmasTitle}>
                        <MaterialCommunityIcons name="lock-reset" size={28} color="#FFD700" />
                        <Text style={styles.welcomeTitle}>
                            {language === 'vi' ? 'Đặt lại mật khẩu' : 'Reset Password'}
                        </Text>
                        <MaterialCommunityIcons name="key" size={24} color="#87CEEB" />
                    </View>
                    <Text style={styles.welcomeSubtitle}>
                        {language === 'vi' ? 'Nhập email và mật khẩu mới' : 'Enter your email and new password'}
                    </Text>
                </View>

                <View style={styles.inputContainer}>
                    <View style={styles.inputWrapper}>
                        <MaterialIcons name="email" size={20} color="#ccc" style={styles.inputIcon} />
                        <TextInput
                            style={styles.formInput}
                            placeholder={t.emailAddress}
                            placeholderTextColor="#888"
                            keyboardType="email-address"
                            autoCapitalize="none"
                            value={email}
                            onChangeText={setEmail}
                        />
                    </View>

                    <View style={styles.inputWrapper}>
                        <Feather name="lock" size={20} color="#ccc" style={styles.inputIcon} />
                        <TextInput
                            style={styles.formInput}
                            placeholder={language === 'vi' ? 'Mật khẩu mới' : 'New Password'}
                            placeholderTextColor="#888"
                            secureTextEntry
                            value={newPassword}
                            onChangeText={setNewPassword}
                        />
                    </View>

                    <View style={styles.inputWrapper}>
                        <MaterialCommunityIcons name="lock-check" size={20} color="#ccc" style={styles.inputIcon} />
                        <TextInput
                            style={styles.formInput}
                            placeholder={language === 'vi' ? 'Xác nhận mật khẩu' : 'Confirm Password'}
                            placeholderTextColor="#888"
                            secureTextEntry
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                        />
                    </View>
                </View>

                <Pressable
                    style={[styles.formButton, loading && { opacity: 0.6 }]}
                    onPress={handleResetPassword}
                    disabled={loading}
                >
                    <Text style={styles.formButtonText}>
                        {loading
                            ? language === 'vi'
                                ? 'Đang xử lý...'
                                : 'Processing...'
                            : language === 'vi'
                              ? 'Đặt lại mật khẩu'
                              : 'Reset Password'}
                    </Text>
                    <Ionicons name="checkmark-circle" size={20} color="white" />
                </Pressable>

                <View style={styles.divider}>
                    <View style={styles.dividerLine} />
                    <MaterialCommunityIcons name="snowflake" size={16} color="#87CEEB" />
                    <View style={styles.dividerLine} />
                </View>

                <Pressable style={styles.backToLoginBtn} onPress={() => router.back()}>
                    <Feather name="arrow-left" size={18} color="#FFD700" />
                    <Text style={styles.backToLoginText}>
                        {language === 'vi' ? 'Quay lại đăng nhập' : 'Back to Login'}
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
        width: 150,
        height: 50,
        resizeMode: 'contain',
        opacity: 0.9,
        borderRadius: 8,
    },
    helpButton: {
        width: 40,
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
        fontSize: 28,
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
    },
    formButton: {
        flexDirection: 'row',
        backgroundColor: '#c41e3a',
        paddingVertical: 16,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
        gap: 8,
        borderWidth: 2,
        borderColor: 'rgba(255, 215, 0, 0.6)',
        shadowColor: '#c41e3a',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.5,
        shadowRadius: 8,
        elevation: 8,
    },
    formButtonText: {
        color: 'white',
        fontSize: 18,
        fontWeight: '900',
        letterSpacing: 0.5,
    },
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 20,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: 'rgba(45, 122, 45, 0.5)',
    },
    backToLoginBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 12,
    },
    backToLoginText: {
        color: '#FFD700',
        fontSize: 16,
        fontWeight: '700',
        letterSpacing: 0.3,
    },
});
