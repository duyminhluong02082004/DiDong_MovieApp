import { useAuthStore } from '@/store/useAuthStore';
import { useLanguageStore } from '@/store/useLanguageStore';
import { translations } from '@/utils/translations';
import { Feather, Ionicons, MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    Image,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import ChristmasSnowfall from '../../components/ChristmasSnowfall';

export default function Edit() {
    const { user, updateUser, isLoading } = useAuthStore();
    const { language } = useLanguageStore();
    const t = translations[language];
    const [username, setUsername] = useState(user?.username || '');
    const [email] = useState(user?.email || ''); // Email readonly, không cho edit
    const [profileImage, setProfileImage] = useState(user?.profileImage || '');
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        setUsername(user?.username || '');
        setProfileImage(user?.profileImage || '');
    }, [user?.username, user?.profileImage]);

    const pickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
        });

        if (!result.canceled) {
            const localUri = result.assets[0].uri;
            setSelectedImage(localUri);
            setProfileImage(localUri);
        }
    };

    const handleSave = async () => {
        if (!username.trim()) {
            Alert.alert(
                t.error,
                language === 'vi' ? 'Tên người dùng không được để trống.' : 'Username cannot be empty.',
            );
            return;
        }

        try {
            setUploading(true);
            
            // Chỉ gửi selectedImage nếu user chọn ảnh mới (để tránh upload lại ảnh cũ)
            const response = await updateUser(
                user?.id || '', 
                username, 
                user?.email || '', 
                selectedImage // null nếu không đổi ảnh
            );
            
            if (response.success) {
                Alert.alert(t.success, response.message);
                router.back();
            } else {
                Alert.alert(
                    t.error,
                    language === 'vi'
                        ? 'Không thể cập nhật hồ sơ. Vui lòng thử lại.'
                        : 'Failed to update profile. Please try again.',
                );
            }
        } catch (error) {
            Alert.alert(
                t.error,
                language === 'vi'
                    ? 'Không thể cập nhật hồ sơ. Vui lòng thử lại.'
                    : 'Failed to update profile. Please try again.',
            );
            console.error(error);
        } finally {
            setUploading(false);
        }
    };

    const avatarUri = profileImage || `https://api.dicebear.com/7.x/avataaars/png?seed=${username || 'Guest'}`;

    return (
        <SafeAreaView style={styles.safeArea}>
            <ChristmasSnowfall />
            <KeyboardAvoidingView
                style={styles.keyboardAvoidingView}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 0}
            >
                <View style={styles.pageContainer}>
                    <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
                        <View style={styles.formContainer}>
                            <View style={styles.welcomeSection}>
                                <View style={styles.christmasDecor}>
                                    <MaterialCommunityIcons name="pine-tree" size={24} color="#2d7a2d" />
                                    <MaterialCommunityIcons name="snowflake" size={20} color="#87CEEB" />
                                    <MaterialCommunityIcons name="star" size={22} color="#FFD700" />
                                    <MaterialCommunityIcons name="snowflake" size={20} color="#87CEEB" />
                                    <MaterialCommunityIcons name="pine-tree" size={24} color="#2d7a2d" />
                                </View>
                                <Text style={styles.welcomeTitle}>{t.editProfile}</Text>
                                <Text style={styles.welcomeSubtitle}>
                                    {language === 'vi' ? 'Cập nhật tài khoản của bạn' : 'Make changes to your account'}
                                </Text>
                            </View>

                            <View style={styles.avatarSection}>
                                <Pressable onPress={pickImage} style={styles.avatarContainer}>
                                    <Image source={{ uri: avatarUri }} style={styles.avatar} />
                                    {uploading && (
                                        <ActivityIndicator style={styles.uploadingIndicator} color="#e50914" />
                                    )}
                                    <View style={styles.avatarOverlay}>
                                        <MaterialIcons name="camera-alt" size={24} color="#fff" />
                                    </View>
                                    {/* Christmas hat decoration */}
                                    <View style={styles.christmasHat}>
                                        <MaterialCommunityIcons name="hat-fedora" size={28} color="#c41e3a" />
                                    </View>
                                </Pressable>
                                <Text style={styles.changePhoto}>
                                    {language === 'vi' ? 'Nhấn để thay đổi ảnh' : 'Tap to change photo'}
                                </Text>
                            </View>

                            <View style={styles.inputContainer}>
                                <View style={styles.inputWrapper}>
                                    <Feather name="user" size={20} color="#ccc" style={styles.inputIcon} />
                                    <TextInput
                                        placeholder={t.username}
                                        placeholderTextColor="#888"
                                        value={username}
                                        onChangeText={setUsername}
                                        style={styles.formInput}
                                        autoCapitalize="none"
                                    />
                                </View>

                                <View style={[styles.inputWrapper, styles.disabledInput]}>
                                    <MaterialIcons name="email" size={20} color="#666" style={styles.inputIcon} />
                                    <TextInput
                                        placeholder={t.emailAddress}
                                        placeholderTextColor="#888"
                                        value={email}
                                        editable={false}
                                        style={[styles.formInput, styles.disabledText]}
                                    />
                                    <MaterialCommunityIcons name="lock" size={16} color="#666" />
                                </View>
                            </View>

                            <View style={styles.buttonContainer}>
                                <Pressable
                                    style={[styles.saveButton, (isLoading || uploading) && { opacity: 0.6 }]}
                                    onPress={handleSave}
                                    disabled={isLoading || uploading}
                                >
                                    <MaterialCommunityIcons name="snowflake" size={18} color="#87CEEB" />
                                    <Text style={styles.saveText}>
                                        {isLoading || uploading
                                            ? language === 'vi'
                                                ? 'Đang lưu...'
                                                : 'Saving...'
                                            : language === 'vi'
                                              ? 'Lưu thay đổi'
                                              : 'Save Changes'}
                                    </Text>
                                    <Ionicons name="checkmark-circle" size={20} color="white" />
                                    <MaterialCommunityIcons name="star" size={18} color="#FFD700" />
                                </Pressable>

                                <Pressable style={styles.cancelButton} onPress={() => router.back()}>
                                    <Text style={styles.cancelText}>{t.cancel}</Text>
                                </Pressable>
                            </View>
                        </View>
                    </ScrollView>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#0a0f0a',
    },
    keyboardAvoidingView: {
        flex: 1,
    },
    pageContainer: {
        flex: 1,
        backgroundColor: 'linear-gradient(135deg, #0a0f0a 0%, #0f1a0f 100%)',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: Platform.OS === 'ios' ? 10 : 20,
        paddingBottom: 20,
        backgroundColor: 'rgba(15, 15, 35, 0.95)',
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.1)',
        ...Platform.select({
            ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.25,
                shadowRadius: 3.84,
            },
            android: {
                elevation: 5,
            },
        }),
    },
    backButton: {
        padding: 8,
        borderRadius: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        marginRight: 16,
    },
    headerTitle: {
        flex: 1,
        textAlign: 'center',
        fontSize: 20,
        fontWeight: 'bold',
        color: 'white',
    },
    headerSpacer: {
        width: 40,
    },
    scrollContainer: {
        flex: 1,
    },
    formContainer: {
        flex: 1,
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 40,
    },
    christmasDecor: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        marginBottom: 20,
    },
    welcomeSection: {
        alignItems: 'center',
        marginBottom: 40,
        paddingTop: 20,
    },
    welcomeTitle: {
        fontSize: Math.min(Dimensions.get('window').width * 0.08, 32),
        fontWeight: '900',
        color: '#FFD700',
        marginBottom: 8,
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
        lineHeight: 22,
        fontWeight: '600',
    },
    avatarSection: {
        alignItems: 'center',
        marginBottom: 40,
    },
    avatarContainer: {
        position: 'relative',
        marginBottom: 16,
    },
    avatar: {
        width: Math.min(Dimensions.get('window').width * 0.25, 120),
        height: Math.min(Dimensions.get('window').width * 0.25, 120),
        borderRadius: Math.min(Dimensions.get('window').width * 0.125, 60),
        borderWidth: 3,
        borderColor: '#FFD700',
        ...Platform.select({
            ios: {
                shadowColor: '#FFD700',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.6,
                shadowRadius: 8,
            },
            android: {
                elevation: 8,
            },
        }),
    },
    uploadingIndicator: {
        position: 'absolute',
        top: '50%',
        left: '50%',
        marginLeft: -10,
        marginTop: -10,
    },
    christmasHat: {
        position: 'absolute',
        top: -8,
        right: -3,
        transform: [{ rotate: '15deg' }],
    },
    avatarOverlay: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: '#2d7a2d',
        borderRadius: 20,
        padding: 8,
        borderWidth: 3,
        borderColor: '#FFD700',
        ...Platform.select({
            ios: {
                shadowColor: '#FFD700',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.5,
                shadowRadius: 4,
            },
            android: {
                elevation: 5,
            },
        }),
    },
    changePhoto: {
        color: '#c9d1c9',
        fontSize: 14,
        textAlign: 'center',
        fontWeight: '600',
    },
    inputContainer: {
        marginBottom: 40,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(45, 122, 45, 0.15)',
        borderRadius: 16,
        marginBottom: 20,
        paddingHorizontal: 20,
        paddingVertical: 16,
        borderWidth: 1.5,
        borderColor: 'rgba(45, 122, 45, 0.5)',
        ...Platform.select({
            ios: {
                shadowColor: '#2d7a2d',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.3,
                shadowRadius: 4,
            },
            android: {
                elevation: 3,
            },
        }),
    },
    inputIcon: {
        marginRight: 16,
    },
    formInput: {
        flex: 1,
        color: '#FFD700',
        fontSize: 16,
        fontWeight: '600',
        paddingVertical: 0,
    },
    disabledInput: {
        backgroundColor: 'rgba(128, 128, 128, 0.1)',
        borderColor: 'rgba(128, 128, 128, 0.3)',
    },
    disabledText: {
        color: '#999',
    },
    buttonContainer: {
        gap: 16,
    },
    saveButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: '#c41e3a',
        borderRadius: 16,
        paddingVertical: 18,
        borderWidth: 2,
        borderColor: 'rgba(255, 215, 0, 0.6)',
        ...Platform.select({
            ios: {
                shadowColor: '#c41e3a',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.6,
                shadowRadius: 12,
            },
            android: {
                elevation: 8,
            },
        }),
    },
    saveText: {
        color: 'white',
        fontSize: 18,
        fontWeight: '900',
        letterSpacing: 0.5,
    },
    cancelButton: {
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'transparent',
        borderRadius: 16,
        paddingVertical: 18,
        borderWidth: 2,
        borderColor: 'rgba(45, 122, 45, 0.6)',
    },
    cancelText: {
        color: '#c9d1c9',
        fontSize: 16,
        fontWeight: '700',
    },
});
