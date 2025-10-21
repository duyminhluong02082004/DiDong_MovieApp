import { View, Text, Pressable, StyleSheet } from "react-native";
import { router } from "expo-router";
import React from "react";

export default function MyNetflix() {
  const handleLogout = () => {
    // Chuyển về trang Sign In
    router.replace('/Screens/FormSigin');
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
