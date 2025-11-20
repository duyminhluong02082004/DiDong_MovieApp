import { useAuthStore } from '@/store/useAuthStore';
import { Feather, Ionicons, MaterialIcons } from '@expo/vector-icons';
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

export default function Edit() {
    const { user, updateUser, isLoading } = useAuthStore();
    const [username, setUsername] = useState(user?.username || '');
    const [email, setEmail] = useState(user?.email || '');
    const [profileImage, setProfileImage] = useState(user?.profileImage || '');
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        setUsername(user?.username || '');
        setEmail(user?.email || '');
        setProfileImage(user?.profileImage || '');
    }, [user?.username, user?.email, user?.profileImage]);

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
        if (!username.trim() || !email.trim()) {
            Alert.alert('Error', 'Username and email cannot be empty.');
            return;
        }

        try {
            setUploading(true);
            const response = await updateUser(user?.id || '', username, email, selectedImage || profileImage);
            if (response.success) {
                Alert.alert('Success', response.message);
                await AsyncStorage.setItem(
                    'user',
                    JSON.stringify({
                        ...user,
                        username,
                        email,
                        profileImage: selectedImage || profileImage,
                    }),
                );
            } else {
                Alert.alert('Error', 'Failed to update profile. Please try again.');
            }
            router.back();
        } catch (error) {
            Alert.alert('Error', 'Failed to update profile. Please try again.');
            console.error(error);
        } finally {
            setUploading(false);
        }
    };

    const avatarUri = profileImage || `https://api.dicebear.com/7.x/avataaars/png?seed=${username || 'Guest'}`;

    return (
        <SafeAreaView style={styles.safeArea}>
            <KeyboardAvoidingView
                style={styles.keyboardAvoidingView}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 0}
            >
                <View style={styles.pageContainer}>
                    <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
                        <View style={styles.formContainer}>
                            <View style={styles.welcomeSection}>
                                <Text style={styles.welcomeTitle}>Update Your Profile</Text>
                                <Text style={styles.welcomeSubtitle}>Make changes to your account</Text>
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
                                </Pressable>
                                <Text style={styles.changePhoto}>Tap to change photo</Text>
                            </View>

                            <View style={styles.inputContainer}>
                                <View style={styles.inputWrapper}>
                                    <Feather name="user" size={20} color="#ccc" style={styles.inputIcon} />
                                    <TextInput
                                        placeholder="Username"
                                        placeholderTextColor="#888"
                                        value={username}
                                        onChangeText={setUsername}
                                        style={styles.formInput}
                                        autoCapitalize="none"
                                    />
                                </View>

                                <View style={styles.inputWrapper}>
                                    <MaterialIcons name="email" size={20} color="#ccc" style={styles.inputIcon} />
                                    <TextInput
                                        placeholder="Email address"
                                        placeholderTextColor="#888"
                                        value={email}
                                        onChangeText={setEmail}
                                        keyboardType="email-address"
                                        autoCapitalize="none"
                                        style={styles.formInput}
                                    />
                                </View>
                            </View>

                            <View style={styles.buttonContainer}>
                                <Pressable
                                    style={[styles.saveButton, (isLoading || uploading) && { opacity: 0.6 }]}
                                    onPress={handleSave}
                                    disabled={isLoading || uploading}
                                >
                                    <Text style={styles.saveText}>
                                        {isLoading || uploading ? 'Saving...' : 'Save Changes'}
                                    </Text>
                                    <Ionicons name="checkmark-circle" size={20} color="white" />
                                </Pressable>

                                <Pressable style={styles.cancelButton} onPress={() => router.back()}>
                                    <Text style={styles.cancelText}>Cancel</Text>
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
        backgroundColor: '#0f0f23',
    },
    keyboardAvoidingView: {
        flex: 1,
    },
    pageContainer: {
        flex: 1,
        backgroundColor: 'linear-gradient(135deg, #0f0f23 0%, #1a1a2e 100%)',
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
    welcomeSection: {
        alignItems: 'center',
        marginBottom: 40,
        paddingTop: 20,
    },
    welcomeTitle: {
        fontSize: Math.min(Dimensions.get('window').width * 0.08, 32),
        fontWeight: 'bold',
        color: 'white',
        marginBottom: 8,
        textAlign: 'center',
    },
    welcomeSubtitle: {
        fontSize: 16,
        color: '#ccc',
        textAlign: 'center',
        lineHeight: 22,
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
        borderColor: '#e50914',
        ...Platform.select({
            ios: {
                shadowColor: '#e50914',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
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
    avatarOverlay: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: '#e50914',
        borderRadius: 20,
        padding: 8,
        borderWidth: 3,
        borderColor: '#0f0f23',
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
    changePhoto: {
        color: '#ccc',
        fontSize: 14,
        textAlign: 'center',
        opacity: 0.8,
    },
    inputContainer: {
        marginBottom: 40,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        borderRadius: 16,
        marginBottom: 20,
        paddingHorizontal: 20,
        paddingVertical: 16,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.15)',
        ...Platform.select({
            ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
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
        color: 'white',
        fontSize: 16,
        paddingVertical: 0, // Remove default padding
    },
    buttonContainer: {
        gap: 16,
    },
    saveButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#e50914',
        borderRadius: 16,
        paddingVertical: 18,
        ...Platform.select({
            ios: {
                shadowColor: '#e50914',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.4,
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
        fontWeight: 'bold',
        marginRight: 8,
    },
    cancelButton: {
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'transparent',
        borderRadius: 16,
        paddingVertical: 18,
        borderWidth: 2,
        borderColor: 'rgba(255, 255, 255, 0.3)',
    },
    cancelText: {
        color: '#ccc',
        fontSize: 16,
        fontWeight: '600',
    },
});
