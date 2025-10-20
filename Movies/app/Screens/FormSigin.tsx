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

export default function FormSignIn() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  function handleSubmit() {
    if (formData.email === 'root' && formData.password === 'root') {
      router.replace('/(tabs)'); // ✅ Chuyển sang tab chính
    } else {
      Alert.alert(
        'Invalid Credentials',
        'Please enter valid credentials to login!',
        [{ text: 'OK' }],
        { cancelable: false }
      );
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
        <View style={styles.formFeild}>
          <TextInput
            style={styles.formInput}
            placeholder="Email or phone number"
            placeholderTextColor="grey"
            onChangeText={text => setFormData({ ...formData, email: text })}
          />
        </View>
        <View style={styles.formFeild}>
          <TextInput
            style={styles.formInput}
            placeholder="Password"
            placeholderTextColor="grey"
            onChangeText={text => setFormData({ ...formData, password: text })}
          />
        </View>

        <Pressable style={styles.formButton} 
        onPress={()=>router.push('/(tabs)')}
        >
          <Text style={styles.formButtonText}>SIGN IN</Text>
        </Pressable>

        <Pressable style={styles.recoverBtn}>
          <Text style={styles.headerText}>Recover Password</Text>
        </Pressable>

        <Text style={styles.guideText}>
          Enter "root" as username and password as password to login!
        </Text>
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
  formFeild: { width: '100%', height: 50, backgroundColor: '#333', borderRadius: 5, marginVertical: 10 },
  formInput: { flex: 1, padding: 10, fontSize: 16, color: 'grey' },
  formButton: { width: '100%', height: 50, backgroundColor: '#e50914', borderRadius: 5, justifyContent: 'center', alignItems: 'center', marginVertical: 10 },
  formButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  recoverBtn: { marginVertical: 30 },
  guideText: { color: 'grey', fontSize: 18, textAlign: 'center' },
});
