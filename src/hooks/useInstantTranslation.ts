/**
 * INSTANT Translation Hook - No Loading Delays
 * Use this instead of the slow useTranslation hook
 */
import { Language, Translation } from '../types';
import { translations } from '../utils/translations';

// Simple in-memory language state - no async operations
let currentLanguage: Language = 'en'; // Default to English

export const useInstantTranslation = () => {
  
  const changeLanguage = (newLanguage: Language) => {
    currentLanguage = newLanguage;
    // Note: This won't persist across app restarts, but it's instant
    // For persistence, we'd need the context provider
  };

  const t = translations[currentLanguage];

  return {
    language: currentLanguage,
    changeLanguage,
    t,
    isLoading: false, // Always false - instant
  };
};

// Export a simple function for getting current translations
export const getTranslations = (language: Language = currentLanguage): Translation => {
  return translations[language];
};

// Export current language getter
export const getCurrentLanguage = (): Language => currentLanguage;