import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
    StyleSheet,
    Text,
    TextStyle,
    TouchableOpacity,
    View,
    ViewStyle,
} from 'react-native';
import { BORDER_RADIUS, COLORS, SPACING, TYPOGRAPHY } from '../utils/constants';

interface IconButtonProps {
  title: string;
  iconName: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  style?: ViewStyle;
  loading?: boolean;
}

export const IconButton: React.FC<IconButtonProps> = ({
  title,
  iconName,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  style,
  loading = false,
}) => {
  const getButtonStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: BORDER_RADIUS.medium,
      opacity: disabled || loading ? 0.6 : 1,
    };

    // Size variants
    switch (size) {
      case 'small':
        baseStyle.paddingVertical = SPACING.sm;
        baseStyle.paddingHorizontal = SPACING.md;
        baseStyle.minHeight = 40;
        break;
      case 'large':
        baseStyle.paddingVertical = SPACING.lg;
        baseStyle.paddingHorizontal = SPACING.xl;
        baseStyle.minHeight = 64;
        break;
      default: // medium
        baseStyle.paddingVertical = SPACING.md;
        baseStyle.paddingHorizontal = SPACING.lg;
        baseStyle.minHeight = 52;
    }

    // Color variants
    switch (variant) {
      case 'secondary':
        baseStyle.backgroundColor = COLORS.surface;
        baseStyle.borderWidth = 2;
        baseStyle.borderColor = COLORS.primary;
        break;
      case 'danger':
        baseStyle.backgroundColor = COLORS.error;
        break;
      default: // primary
        baseStyle.backgroundColor = COLORS.primary;
    }

    return baseStyle;
  };

  const getTextStyle = (): TextStyle => {
    const baseStyle: TextStyle = {
      fontWeight: TYPOGRAPHY.weights.medium,
      marginLeft: SPACING.sm,
    };

    // Size variants
    switch (size) {
      case 'small':
        baseStyle.fontSize = TYPOGRAPHY.sizes.small;
        break;
      case 'large':
        baseStyle.fontSize = TYPOGRAPHY.sizes.large;
        break;
      default: // medium
        baseStyle.fontSize = TYPOGRAPHY.sizes.medium;
    }

    // Color variants
    switch (variant) {
      case 'secondary':
        baseStyle.color = COLORS.primary;
        break;
      default: // primary, danger
        baseStyle.color = COLORS.textInverse;
    }

    return baseStyle;
  };

  const getIconSize = (): number => {
    switch (size) {
      case 'small':
        return 18;
      case 'large':
        return 28;
      default: // medium
        return 24;
    }
  };

  const getIconColor = (): string => {
    switch (variant) {
      case 'secondary':
        return COLORS.primary;
      default: // primary, danger
        return COLORS.textInverse;
    }
  };

  return (
    <TouchableOpacity
      style={[getButtonStyle(), style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {loading ? (
        <View style={styles.loadingContainer}>
          <Text style={getTextStyle()}>Loading...</Text>
        </View>
      ) : (
        <>
          <Ionicons 
            name={iconName} 
            size={getIconSize()} 
            color={getIconColor()} 
          />
          <Text style={getTextStyle()}>{title}</Text>
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});