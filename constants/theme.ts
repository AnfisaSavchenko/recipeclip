/**
 * App Theme Configuration
 * Premium Magazine-style design system
 */

export const Colors = {
  // Primary colors
  primary: '#9E2A2F',         // Deep Velvet Red
  primaryLight: '#C44D52',    // Lighter red for hover states
  primaryDark: '#7A2024',     // Darker red for pressed states

  // Text colors
  text: {
    primary: '#1A1A1A',       // Dark Charcoal - main text
    secondary: '#666666',     // Soft Grey - secondary text
    light: '#FFFFFF',         // White text for dark backgrounds
    muted: '#999999',         // Muted text
  },

  // Background colors
  background: {
    primary: '#FFFFFF',       // Main background
    secondary: '#F8F5F3',     // Soft cream/pink tint
    card: '#FFFFFF',          // Card background
    overlay: 'rgba(0,0,0,0.4)', // Dark overlay
  },

  // Gradient colors for Magazine Cover
  gradient: {
    start: '#9E2A2F',         // Deep Velvet Red
    middle: '#B85A5E',        // Mid-tone red
    end: 'rgba(248, 200, 200, 0.3)', // Soft pink transparent
  },

  // UI element colors
  border: '#E8E4E1',
  divider: '#F0ECEB',

  // Status colors
  success: '#4CAF50',
  warning: '#FFC107',
  error: '#F44336',
};

export const Typography = {
  // Font families - these map to the expo-google-fonts package exports
  fonts: {
    serif: 'PlayfairDisplay_400Regular',
    serifBold: 'PlayfairDisplay_700Bold',
    serifItalic: 'PlayfairDisplay_400Regular_Italic',
    serifBoldItalic: 'PlayfairDisplay_700Bold_Italic',
    sans: 'Lato_400Regular',
    sansBold: 'Lato_700Bold',
    sansLight: 'Lato_300Light',
    // System fallbacks (will be used if custom fonts fail to load)
    systemSerif: 'Georgia',
    systemSans: 'System',
  },

  // Font sizes
  sizes: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 22,
    xxl: 28,
    hero: 36,
    display: 48,
  },

  // Line heights
  lineHeights: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 50,
  full: 9999,
};

export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
};

export default {
  Colors,
  Typography,
  Spacing,
  BorderRadius,
  Shadows,
};
