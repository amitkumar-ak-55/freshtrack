/**
 * Proper React Context Translation System - INSTANT Updates
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { Language, Translation } from '../types';
import { DEFAULTS, STORAGE_KEYS } from '../utils/constants';
import { translations } from '../utils/translations';

// Define the shape of your context
interface LanguageContextType {
  language: Language;
  changeLanguage: (newLanguage: Language) => void;
  t: Translation;
  isLoading: boolean;
}

// Create the context with a default value
const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// --- The Provider Component ---
// This component will wrap your entire app
export const TranslationProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguage] = useState<Language>(DEFAULTS.LANGUAGE); // Default to English
  const [isLoading, setIsLoading] = useState(true);

  // Load the saved language from AsyncStorage when the app starts
  useEffect(() => {
    const loadLanguage = async () => {
      try {
        const savedLanguage = await AsyncStorage.getItem(STORAGE_KEYS.LANGUAGE);
        if (savedLanguage === 'en' || savedLanguage === 'od') {
          setLanguage(savedLanguage);
        }
      } catch (error) {
        console.error('Failed to load language from storage', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadLanguage();
  }, []);

  // Function to change the language - INSTANT across all components
  const changeLanguage = (newLanguage: Language) => {
    setLanguage(newLanguage); // This triggers re-render of ALL components using this context
    
    // Save the new language preference to storage (in background)
    AsyncStorage.setItem(STORAGE_KEYS.LANGUAGE, newLanguage).catch(error => {
      console.error('Failed to save language to storage', error);
    });
  };

  const value: LanguageContextType = {
    language,
    changeLanguage,
    t: translations[language],
    isLoading,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

// --- The Custom Hook ---
// This is what your components will use
export const useTranslation = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useTranslation must be used within a TranslationProvider');
  }
  return context;
};