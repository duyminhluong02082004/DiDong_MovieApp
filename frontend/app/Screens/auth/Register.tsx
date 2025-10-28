import { useAuthStore } from '@/store/useAuthStore';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function FormSignUp() {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
    });

    const { register } = useAuthStore();

    async function handleSignUp() {
        const { username, email, password } = formData;

        if (!username || !email || !password) {
            Alert.alert('Missing Information', 'Please fill in all fields.');
            return;
        }

        try {
            const { success, message } = await register(username, email, password);
            if (success) {
                Alert.alert('Success', message, [{ text: 'OK', onPress: () => router.push('/Screens/auth/Login') }]);
            } else {
                Alert.alert('Error', message);
            }
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Server not reachable');
        }
    }

    return (
        <View style={styles.pageContainer}>
            <View style={styles.header}>
                <Feather name="chevron-left" size={30} color="white" onPress={() => router.back()} />
                <Image style={styles.headerImage} source={require('../../../assets/images/Logo.jpg')} />
                <Text style={styles.headerText}>Help</Text>
            </View>

            <View style={styles.formContainer}>
                <TextInput
                    style={styles.formInput}
                    placeholder="Username"
                    placeholderTextColor="grey"
                    onChangeText={(text) => setFormData({ ...formData, username: text })}
                />
                <TextInput
                    style={styles.formInput}
                    placeholder="Email"
                    placeholderTextColor="grey"
                    onChangeText={(text) => setFormData({ ...formData, email: text })}
                />
                <TextInput
                    style={styles.formInput}
                    placeholder="Password"
                    placeholderTextColor="grey"
                    secureTextEntry
                    onChangeText={(text) => setFormData({ ...formData, password: text })}
                />

                <TouchableOpacity style={styles.formButton} onPress={handleSignUp}>
                    <Text style={styles.formButtonText}>SIGN UP</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.recoverBtn} onPress={() => router.replace('/Screens/auth/Login')}>
                    <Text style={styles.headerText}>Already have an account? Sign In</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    pageContainer: { flex: 1, backgroundColor: 'black', padding: 20 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    headerImage: { width: 120, height: 50, resizeMode: 'contain' },
    headerText: { color: 'white', fontSize: 16 },
    formContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    formInput: {
        width: '100%',
        height: 50,
        backgroundColor: '#333',
        borderRadius: 5,
        marginVertical: 10,
        padding: 10,
        color: 'grey',
        fontSize: 16,
    },
    formButton: {
        width: '100%',
        height: 50,
        backgroundColor: '#e50914',
        borderRadius: 5,
        justifyContent: 'center',
        alignItems: 'center',
        marginVertical: 10,
    },
    formButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
    recoverBtn: { marginVertical: 30 },
});
