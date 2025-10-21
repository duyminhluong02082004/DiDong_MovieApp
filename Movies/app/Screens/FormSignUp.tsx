// app/Screens/FormSignUp.js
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

  function handleSignUp() {
    const { name, email, password, confirmPassword } = formData;

    if (!name || !email || !password || !confirmPassword) {
      Alert.alert('Missing Information', 'Please fill in all fields.');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Password Mismatch', 'Passwords do not match.');
      return;
    }

    Alert.alert('Account Created', 'Your account has been created successfully!', [
      { text: 'OK', onPress: () => router.replace('/Screens/FormSigin') },
    ]);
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
        <View style={styles.formFeild}>
          <TextInput
            style={styles.formInput}
            placeholder="Full Name"
            placeholderTextColor="grey"
            onChangeText={text => setFormData({ ...formData, name: text })}
          />
        </View>

        <View style={styles.formFeild}>
          <TextInput
            style={styles.formInput}
            placeholder="Email"
            placeholderTextColor="grey"
            onChangeText={text => setFormData({ ...formData, email: text })}
          />
        </View>

        <View style={styles.formFeild}>
          <TextInput
            style={styles.formInput}
            placeholder="Password"
            placeholderTextColor="grey"
            secureTextEntry
            onChangeText={text => setFormData({ ...formData, password: text })}
          />
        </View>

        <View style={styles.formFeild}>
          <TextInput
            style={styles.formInput}
            placeholder="Confirm Password"
            placeholderTextColor="grey"
            secureTextEntry
            onChangeText={text => setFormData({ ...formData, confirmPassword: text })}
          />
        </View>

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
  formFeild: {
    width: '100%',
    height: 50,
    backgroundColor: '#333',
    borderRadius: 5,
    marginVertical: 10,
  },
  formInput: { flex: 1, padding: 10, fontSize: 16, color: 'grey' },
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
