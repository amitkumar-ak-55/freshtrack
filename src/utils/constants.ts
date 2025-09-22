// Constants for FreshTrack app

// Colors following the UI ideology
export const COLORS = {
  // Primary colors
  primary: '#4CAF50',        // Green for primary actions
  primaryDark: '#388E3C',    // Darker green for pressed states
  secondary: '#8BC34A',      // Light green for success
  
  // Earthy tones
  background: '#F5F5DC',     // Beige background
  surface: '#D2B48C',        // Tan for cards
  surfaceLight: '#E6D7C3',   // Lighter tan
  
  // Status colors
  warning: '#FFA726',        // Amber for pending
  error: '#F44336',          // Red for errors
  success: '#4CAF50',        // Green for success
  
  // Text colors
  text: '#2E2E2E',           // High contrast dark text
  textLight: '#6B6B6B',      // Lighter text for secondary info
  textInverse: '#FFFFFF',    // White text on dark backgrounds
  
  // Utility colors
  border: '#CCCCCC',
  shadow: 'rgba(0, 0, 0, 0.1)',
  overlay: 'rgba(0, 0, 0, 0.5)',
};

// Typography
export const TYPOGRAPHY = {
  sizes: {
    small: 14,
    medium: 16,
    large: 20,
    xlarge: 24,
    xxlarge: 32,
  },
  weights: {
    normal: '400' as const,
    medium: '500' as const,
    bold: '700' as const,
  },
};

// Spacing
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

// Border radius
export const BORDER_RADIUS = {
  small: 4,
  medium: 8,
  large: 16,
  round: 50,
};

// AsyncStorage keys
export const STORAGE_KEYS = {
  PENDING_CRATES: 'pending_crates',
  SYNC_QUEUE: 'sync_queue',
  LANGUAGE: 'selected_language',
  FARMER_ID: 'farmer_id',
  LAST_SYNC: 'last_sync_timestamp',
} as const;

// API constants
export const API_CONFIG = {
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000, // milliseconds
  SYNC_INTERVAL: 30000, // 30 seconds
  IMAGE_QUALITY: 0.8,
  MAX_IMAGE_SIZE: 1024, // max width/height in pixels
} as const;

// QR Code settings
export const QR_CONFIG = {
  SIZE: 200,
  BACKGROUND_COLOR: 'white',
  COLOR: COLORS.text,
  LOGO_SIZE: 40,
} as const;

// Default values
export const DEFAULTS = {
  FARMER_ID: 'farmer_001', // Can be made dynamic later
  LANGUAGE: 'en' as const,
} as const;