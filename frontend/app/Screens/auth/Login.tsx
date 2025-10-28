import { useAuthStore } from '@/store/useAuthStore';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

export default function FormSignIn() {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const { login, checkAuth, user } = useAuthStore();

    useEffect(() => {
        const checkLogin = async () => {
            await checkAuth();
            if (user) {
                router.push('/(tabs)');
            }
        };
        checkLogin();
    }, []);

    async function handleLogin() {
        const { email, password } = formData;

        if (!email || !password) {
            Alert.alert('Missing Information', 'Please fill in all fields.');
            return;
        }

        try {
            const { success, message } = await login(email, password);
            if (success) {
                Alert.alert('Success', message, [{ text: 'OK', onPress: () => router.push('/(tabs)') }]);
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

                <Pressable style={styles.formButton} onPress={handleLogin}>
                    <Text style={styles.formButtonText}>SIGN IN</Text>
                </Pressable>

                <Pressable style={styles.recoverBtn}>
                    <Text style={styles.headerText}>Forgot Password ?</Text>
                </Pressable>

                <Pressable style={styles.signupBtn} onPress={() => router.push('/Screens/auth/Register')}>
                    <Text style={styles.signupText}>
                        Don’t have an account? <Text style={styles.signupLink}>Sign Up</Text>
                    </Text>
                </Pressable>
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
    signupBtn: { marginTop: 10 },
    signupText: { color: 'grey', fontSize: 16 },
    signupLink: { color: '#e50914', fontWeight: 'bold' },
});
