import { Feather } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

export default function FormSignIn() {
    const [formData, setFormData] = useState({ email: '', password: '' });

    useEffect(() => {
        AsyncStorage.getItem('userId').then((userId) => {
            if (userId) router.replace('/(tabs)');
        });
    }, []);

    async function handleSubmit() {
        try {
            const response = await fetch('http://192.168.1.4:5000/api/auth/signin', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: formData.email, password: formData.password }),
            });

            const data = await response.json();
            if (response.ok) {
                await AsyncStorage.setItem('userId', data.userId);
                router.replace('/(tabs)');
            } else {
                Alert.alert('Error', data.message);
            }
        } catch (error) {
            Alert.alert('Error', 'Server not reachable');
        }
    }

    return (
        <View style={styles.pageContainer}>
            <View style={styles.header}>
                <Feather name="chevron-left" size={30} color="white" onPress={() => router.back()} />
                <Image style={styles.headerImage} source={require('../../assets/images/Logo.jpg')} />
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

                <Pressable style={styles.formButton} onPress={handleSubmit}>
                    <Text style={styles.formButtonText}>SIGN IN</Text>
                </Pressable>

                <Pressable style={styles.recoverBtn}>
                    <Text style={styles.headerText}>Forgot Password ?</Text>
                </Pressable>

                <Pressable style={styles.signupBtn} onPress={() => router.replace('/Screens/FormSignUp')}>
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
