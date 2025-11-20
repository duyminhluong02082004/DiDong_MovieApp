import { Foundation, MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLanguageStore } from '@/store/useLanguageStore';
import { translations } from '@/utils/translations';

export default function TabsLayout() {
    const { language } = useLanguageStore();
    const t = translations[language];
    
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
