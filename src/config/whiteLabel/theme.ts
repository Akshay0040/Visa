/**
 * White Label Theme Utilities
 * 
 * This file provides easy access to white-label configuration
 * including colors, fonts, branding, and app settings.
 * 
 * Usage in your components:
 *   import { Colors, Fonts, AppConfig, getGradientColors } from '../config/whiteLabel/theme';
 */

import { AppColors } from '../../common/Colors';
import { whiteLabelConfig } from './whiteLabel';

// Export colors directly for easy access
export const Colors = whiteLabelConfig.colors;

// Export fonts - maintain backward compatibility with existing Fonts structure
export const Fonts = {
  ...whiteLabelConfig.fonts,
  // Legacy font names for backward compatibility with existing code
  PoppinsBlack: whiteLabelConfig.fonts.primaryBold || 'Poppins-Black',
  PoppinsBold: whiteLabelConfig.fonts.primaryBold || 'Poppins-Bold',
  PoppinsMedium: whiteLabelConfig.fonts.primaryMedium || 'Poppins-Medium',
  PoppinsSemiBold: whiteLabelConfig.fonts.primarySemiBold || 'Poppins-SemiBold',
  PoppinsRegular: whiteLabelConfig.fonts.primary || 'Poppins-Regular',
  PoppinsLight: whiteLabelConfig.fonts.primaryLight || 'Poppins-Light',
  // Add other Poppins variants as needed
  PoppinsThin: 'Poppins-Thin',
  PoppinsExtraLight: 'Poppins-ExtraLight',
  PoppinsExtraBold: 'Poppins-ExtraBold',
  PoppinsItalic: 'Poppins-Italic',
  PoppinsBoldItalic: 'Poppins-BoldItalic',
  PoppinsMediumItalic: 'Poppins-MediumItalic',
  PoppinsSemiBoldItalic: 'Poppins-SemiBoldItalic',
  PoppinsLightItalic: 'Poppins-LightItalic',
  PoppinsThinItalic: 'Poppins-ThinItalic',
  PoppinsExtraLightItalic: 'Poppins-ExtraLightItalic',
  PoppinsExtraBoldItalic: 'Poppins-ExtraBoldItalic',
  PoppinsBlackItalic: 'Poppins-BlackItalic',
};

// Helper function to get gradient colors
export const getGradientColors = (type: 'primary' | 'secondary' | 'background' = 'primary'): string[] => {
  return whiteLabelConfig.colors.gradient[type];
};

// Helper function to check if a feature is enabled
export const isFeatureEnabled = (featureName: string): boolean => {
  return whiteLabelConfig.features[featureName] === true;
};

// Export app configuration
export const AppConfig = {
  appName: whiteLabelConfig.appName,
  appDisplayName: whiteLabelConfig.appDisplayName,
  branding: whiteLabelConfig.branding,
  api: whiteLabelConfig.api,
  bundleIdentifier: whiteLabelConfig.bundleIdentifier,
  deepLinking: whiteLabelConfig.deepLinking,
  social: whiteLabelConfig.social,
  support: whiteLabelConfig.support,
  features: whiteLabelConfig.features,
  localization: whiteLabelConfig.localization,
};

// Common style presets
const shadowStyle = {
  shadowColor: AppColors.black,
  shadowOffset: {
    width: 0,
    height: 2,
  },
  shadowOpacity: 0.1,
  shadowRadius: 3.84,
  elevation: 5,
};

export const CommonStyles = {
  shadow: shadowStyle,
  card: {
    backgroundColor: Colors.background,
    borderRadius: 8,
    padding: 16,
    ...shadowStyle,
  },
  button: {
    primary: {
      backgroundColor: Colors.primary,
      borderRadius: 8,
      paddingVertical: 12,
      paddingHorizontal: 24,
    },
    secondary: {
      backgroundColor: Colors.secondary,
      borderRadius: 8,
      paddingVertical: 12,
      paddingHorizontal: 24,
    },
  },
};

export default {
  Colors,
  Fonts,
  AppConfig,
  getGradientColors,
  isFeatureEnabled,
  CommonStyles,
};

