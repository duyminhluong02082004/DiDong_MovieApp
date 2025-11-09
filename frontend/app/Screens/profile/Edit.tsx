import { useAuthStore } from '@/store/useAuthStore';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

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
    }, []);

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
            // Sau khi cập nhật thành công, lưu lại thông tin người dùng vào AsyncStorage
            await AsyncStorage.setItem('user', JSON.stringify({
                ...user, // Giữ nguyên các thông tin khác của người dùng
                username, // Cập nhật tên người dùng mới
                email,
                profileImage: selectedImage || profileImage, // Cập nhật ảnh mới nếu có
            }));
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
        <View style={styles.container}>
            <Text style={styles.title}>Edit Profile</Text>

            <Pressable onPress={pickImage}>
                <Image source={{ uri: avatarUri }} style={styles.avatar} />
                {uploading && <ActivityIndicator style={styles.uploadingIndicator} color="#e50914" />}
                <Text style={styles.changePhoto}>Change Photo</Text>
            </Pressable>

            <TextInput
                placeholder="Username"
                placeholderTextColor="#888"
                value={username}
                onChangeText={setUsername}
                style={styles.input}
            />

            <TextInput
                placeholder="Email"
                placeholderTextColor="#888"
                value={email}
                onChangeText={setEmail}
                style={styles.input}
            />

            <Pressable
                style={[styles.saveButton, (isLoading || uploading) && { opacity: 0.6 }]}
                onPress={handleSave}
                disabled={isLoading || uploading}
            >
                <Text style={styles.saveText}>{isLoading || uploading ? 'Saving...' : 'Save Changes'}</Text>
            </Pressable>

            <Pressable style={styles.cancelButton} onPress={() => router.back()}>
                <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
        padding: 20,
        alignItems: 'center',
    },
    title: {
        color: 'white',
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
    },
    avatar: {
        width: 120,
        height: 120,
        borderRadius: 60,
        borderColor: '#e50914',
        borderWidth: 3,
        marginBottom: 10,
    },
    uploadingIndicator: {
        position: 'absolute',
        top: 45,
        left: 55,
    },
    changePhoto: {
        color: '#e50914',
        fontSize: 16,
        marginBottom: 20,
    },
    input: {
        width: '100%',
        backgroundColor: '#222',
        color: 'white',
        fontSize: 16,
        borderRadius: 6,
        paddingHorizontal: 14,
        paddingVertical: 10,
        marginBottom: 15,
    },
    saveButton: {
        backgroundColor: '#e50914',
        paddingVertical: 12,
        borderRadius: 6,
        width: '100%',
        alignItems: 'center',
        marginBottom: 12,
    },
    saveText: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
    },
    cancelButton: {
        paddingVertical: 10,
        width: '100%',
        alignItems: 'center',
    },
    cancelText: {
        color: '#aaa',
        fontSize: 16,
    },
});
