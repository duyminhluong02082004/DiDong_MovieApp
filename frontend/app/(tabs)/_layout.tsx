import { Foundation, MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function TabsLayout() {
    return (
        <SafeAreaView style={{ flex: 1 }}>
            <Tabs
                screenOptions={{
                    headerShown: false,
                }}
            >
                <Tabs.Screen
                    name="index"
                    options={{
                        title: 'Home',
                        tabBarIcon: ({ color }) => <MaterialIcons name="home" size={24} color={color} />,
                    }}
                />
                <Tabs.Screen
                    name="newAndHot"
                    options={{
                        title: 'New & Hot',
                        tabBarIcon: ({ color }) => (
                            <MaterialCommunityIcons name="play-box-multiple-outline" size={24} color={color} />
                        ),
                    }}
                />
                <Tabs.Screen
                    name="profile"
                    options={{
                        title: 'Profile',
                        tabBarIcon: ({ color }) => <MaterialIcons name="portrait" size={24} color={color} />,
                    }}
                />
            </Tabs>
        </SafeAreaView>
    );
}
