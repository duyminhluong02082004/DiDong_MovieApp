import { useAuthStore } from '@/store/useAuthStore';
import { useLanguageStore } from '@/store/useLanguageStore';
import { translations } from '@/utils/translations';
import { MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { router, Tabs } from 'expo-router';
import { Alert, Platform, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function TabsLayout() {
    const { language } = useLanguageStore();
    const { user } = useAuthStore();
    const t = translations[language];

    const handleAITabPress = (e: any) => {
        if (!user) {
            e.preventDefault();
            Alert.alert(
                t.loginRequired || 'Login Required',
                t.aiLoginRequiredMessage || 'Please log in to use AI Assistant features.',
                [
                    {
                        text: t.cancel || 'Cancel',
                        style: 'cancel',
                    },
                    {
                        text: t.login || 'Login',
                        onPress: () => router.push('/Screens/auth/Login'),
                    },
                ],
            );
        }
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <Tabs
                screenOptions={{
                    headerShown: false,
                    tabBarStyle: styles.tabBar,
                    tabBarActiveTintColor: '#FFD700',
                    tabBarInactiveTintColor: '#c9d1c9',
                    tabBarLabelStyle: styles.tabBarLabel,
                    tabBarIconStyle: styles.tabBarIcon,
                }}
            >
                <Tabs.Screen
                    name="index"
                    options={{
                        title: t.home,
                        tabBarIcon: ({ color }) => <MaterialIcons name="home" size={24} color={color} />,
                    }}
                />
                <Tabs.Screen
                    name="newAndHot"
                    options={{
                        title: t.newAndHot,
                        tabBarIcon: ({ color }) => (
                            <MaterialCommunityIcons name="play-box-multiple-outline" size={24} color={color} />
                        ),
                    }}
                />
                <Tabs.Screen
                    name="aiAssistant"
                    options={{
                        title: t.aiAssistant,
                        tabBarIcon: ({ color }) => (
                            <MaterialCommunityIcons name="robot-outline" size={24} color={color} />
                        ),
                    }}
                    listeners={{
                        tabPress: handleAITabPress,
                    }}
                />
                <Tabs.Screen
                    name="profile"
                    options={{
                        title: t.profile,
                        tabBarIcon: ({ color }) => <MaterialIcons name="portrait" size={24} color={color} />,
                    }}
                />
            </Tabs>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#0a0f0a',
    },
    tabBar: {
        backgroundColor: 'rgba(20, 50, 30, 0.95)',
        borderTopWidth: 2,
        borderTopColor: 'rgba(45, 122, 45, 0.6)',
        height: Platform.OS === 'ios' ? 88 : 68,
        paddingTop: 8,
        paddingBottom: Platform.OS === 'ios' ? 24 : 12,
        ...Platform.select({
            ios: {
                shadowColor: '#2d7a2d',
                shadowOffset: { width: 0, height: -4 },
                shadowOpacity: 0.5,
                shadowRadius: 8,
            },
            android: {
                elevation: 8,
            },
        }),
    },
    tabBarLabel: {
        fontSize: 12,
        fontWeight: '700',
        letterSpacing: 0.3,
        textShadowColor: 'rgba(255, 215, 0, 0.4)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 2,
    },
    tabBarIcon: {
        marginBottom: -4,
    },
});
