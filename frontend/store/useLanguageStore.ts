import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

type Language = 'en' | 'vi';

interface LanguageState {
    language: Language;
    setLanguage: (lang: Language) => void;
}

export const useLanguageStore = create<LanguageState>()(
    persist(
        (set) => ({
            language: 'en',
            setLanguage: (lang: Language) => set({ language: lang }),
        }),
        {
            name: 'app-language',
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);
