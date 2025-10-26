import { View, Text, Pressable, StyleSheet, Alert } from "react-native";
import { router } from "expo-router";
import React from "react";
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function MyNetflix() {
  const handleLogout = async () => {
    try {
      await fetch('http://192.168.1.4:5000/api/auth/logout', {
        method: 'POST',
        credentials: 'include'
      });
      await AsyncStorage.removeItem('userId');
      router.replace('/Screens/FormSignIn');
    } catch (err) {
      Alert.alert('Error', 'Logout failed');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Netflix!</Text>

      <Pressable style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Logout</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    backgroundColor: 'black' 
  },
  title: { 
    color: 'white', 
    fontSize: 24, 
    marginBottom: 30 
  },
  logoutButton: {
    backgroundColor: '#e50914',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 5,
  },
  logoutText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
