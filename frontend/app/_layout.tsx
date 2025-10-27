import { DarkTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { PaperProvider } from 'react-native-paper';

export default function RootLayout() {
    const myTheme = {
        ...DarkTheme,
        colors: {
            ...DarkTheme.colors,
            primary: 'white',
        },
    };

    return (
        <PaperProvider>
            <ThemeProvider value={myTheme}>
                <Stack screenOptions={{ headerShown: false }}>
                    <Stack.Screen name="screens/index" />
                    <Stack.Screen name="(tabs)" />
                </Stack>
            </ThemeProvider>
        </PaperProvider>
    );
}
