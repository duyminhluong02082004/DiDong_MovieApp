import {
  StyleSheet,
  Text,
  View,
  Image,
  TextInput,
  Pressable,
  Alert,
} from 'react-native';
import React, { useState } from 'react';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';

export default function FormSignUp() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  async function handleSignUp() {
    const { name, email, password, confirmPassword } = formData;

    if (!name || !email || !password || !confirmPassword) {
      Alert.alert('Missing Information', 'Please fill in all fields.');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Password Mismatch', 'Passwords do not match.');
      return;
    }

    try {
      const response = await fetch('http://192.168.1.4:5000/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();
      if (response.ok) {
        Alert.alert('Success', data.message, [
          { text: 'OK', onPress: () => router.replace('/Screens/FormSigin') },
        ]);
      } else {
        Alert.alert('Error', data.message);
      }
    } catch (err) {
      Alert.alert('Error', 'Server not reachable');
    }
  }

  return (
    <View style={styles.pageContainer}>
      <View style={styles.header}>
        <Feather name="chevron-left" size={30} color="white" onPress={() => router.back()} />
        <Image
          style={styles.headerImage}
          source={require('../../assets/images/Logo.jpg')}
        />
        <Text style={styles.headerText}>Help</Text>
      </View>

      <View style={styles.formContainer}>
        <TextInput
          style={styles.formInput}
          placeholder="Full Name"
          placeholderTextColor="grey"
          onChangeText={text => setFormData({ ...formData, name: text })}
        />
        <TextInput
          style={styles.formInput}
          placeholder="Email"
          placeholderTextColor="grey"
          onChangeText={text => setFormData({ ...formData, email: text })}
        />
        <TextInput
          style={styles.formInput}
          placeholder="Password"
          placeholderTextColor="grey"
          secureTextEntry
          onChangeText={text => setFormData({ ...formData, password: text })}
        />
        <TextInput
          style={styles.formInput}
          placeholder="Confirm Password"
          placeholderTextColor="grey"
          secureTextEntry
          onChangeText={text => setFormData({ ...formData, confirmPassword: text })}
        />

        <Pressable style={styles.formButton} onPress={handleSignUp}>
          <Text style={styles.formButtonText}>SIGN UP</Text>
        </Pressable>

        <Pressable style={styles.recoverBtn} onPress={() => router.replace('/Screens/FormSigin')}>
          <Text style={styles.headerText}>Already have an account? Sign In</Text>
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
});
