import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTranslation } from '../contexts/TranslationContext';
import { Language } from '../types';
import { BORDER_RADIUS, COLORS, SPACING, TYPOGRAPHY } from '../utils/constants';

interface LanguageToggleProps {
  onLanguageChange?: (language: Language) => void;
}

export const LanguageToggle: React.FC<LanguageToggleProps> = ({
  onLanguageChange,
}) => {
  const { language, changeLanguage } = useTranslation();

  const handleToggle = async () => {
    const newLanguage: Language = language === 'en' ? 'od' : 'en';
    await changeLanguage(newLanguage);
    onLanguageChange?.(newLanguage);
  };

  const getLanguageDisplay = () => {
    return language === 'en' 
      ? { flag: '🇺🇸', name: 'English' }
      : { flag: '🏴', name: 'ଓଡ଼ିଆ' };
  };

  const languageDisplay = getLanguageDisplay();

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={handleToggle}
      activeOpacity={0.7}
    >
      <View style={styles.content}>
        <Text style={styles.flag}>{languageDisplay.flag}</Text>
        <Text style={styles.languageName}>{languageDisplay.name}</Text>
        <Ionicons
          name="swap-horizontal-outline"
          size={20}
          color={COLORS.primary}
          style={styles.swapIcon}
        />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.medium,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  flag: {
    fontSize: TYPOGRAPHY.sizes.medium,
    marginRight: SPACING.sm,
  },
  languageName: {
    fontSize: TYPOGRAPHY.sizes.small,
    fontWeight: TYPOGRAPHY.weights.medium,
    color: COLORS.text,
    flex: 1,
  },
  swapIcon: {
    marginLeft: SPACING.sm,
  },
});