/**
 * Example White Label Configuration for Client A
 * 
 * INSTRUCTIONS:
 * 1. Copy this file and rename it to your client's name (e.g., clientA.ts)
 * 2. Update all the values below with your client's information
 * 3. Add your client's logo assets to src/assets/
 * 4. Import this config in whiteLabel.ts and update getActiveConfig()
 * 
 * This is a complete example showing all available configuration options.
 */

import { Images } from '../../../assets/images';
import { AppColors } from '../../../common/Colors';
import { WhiteLabelConfig } from '../types';

const clientAConfig: WhiteLabelConfig = {
  // App Identity
  appName: 'Client A Visa',
  appDisplayName: 'ClientAVisa',
  bundleIdentifier: {
    ios: 'com.clienta.visa',
    android: 'com.clienta.visa',
  },
  
  // Branding Assets
  branding: {
    // Replace these paths with your client's logo assets
    logo: Images.logoIcon, // Update to clientA_logo.png
    logoDark: Images.logoIcon, // Optional: dark mode logo
    appIcon: Images.logoIcon,
    splashScreen: {
      logo: Images.logoIcon,
      backgroundColor: AppColors.white,
    },
    footer: {
      mainLogo: Images.logoIcon,
      poweredByLogo: Images.jettLogoIcon,
    },
  },
  
  // API Configuration
  api: {
    baseUrl: 'https://clienta-api.example.com/api/',
    endpoints: {
      // Add custom endpoints here if needed
      // customEndpoint: 'custom/path',
    },
  },
  
  // Colors & Theme - Customize these for Client A
  colors: {
    // Primary brand colors
    primary: AppColors.red_011, // Example: Red theme for Client A
    primaryDark: AppColors.red_012,
    primaryLight: AppColors.red_013,
    
    // Secondary colors
    secondary: AppColors.green_009, // Teal accent
    secondaryDark: AppColors.green_011,
    secondaryLight: AppColors.green_012,
    
    // Accent colors
    accent: AppColors.yellow_007, // Yellow accent
    accentDark: AppColors.yellow_008,
    accentLight: AppColors.yellow_009,
    
    // Background colors
    background: AppColors.white,
    backgroundSecondary: AppColors.white_015,
    backgroundTertiary: AppColors.white_023,
    
    // Text colors
    text: AppColors.black,
    textSecondary: AppColors.black_020,
    textTertiary: AppColors.black_031,
    textLight: AppColors.black_032,
    textInverse: AppColors.white,
    
    // Status colors
    success: AppColors.green_008,
    error: AppColors.red_005,
    warning: AppColors.yellow_006,
    info: AppColors.blue_058,
    
    // Border colors
    border: AppColors.white_010,
    borderLight: AppColors.white_005,
    borderDark: AppColors.white_008,
    
    // Gradient colors - customize to match your brand
    gradient: {
      primary: [AppColors.red_011, AppColors.green_009], // Red to Teal gradient
      secondary: [AppColors.red_014,AppColors.green_010, AppColors.red_014], // Light gradient
      background: [AppColors.white, AppColors.white_023],
    },
    
    // Calendar colors
    calendar: {
      today: AppColors.red_011,
      selected: AppColors.green_009,
      monthText: AppColors.red_011,
      weekday: AppColors.black_020,
      arrow: AppColors.red_011,
      headerBackground: AppColors.white_015,
    },
  },
  
  // Typography
  fonts: {
    primary: 'Poppins-Regular',
    primaryBold: 'Poppins-Bold',
    primaryMedium: 'Poppins-Medium',
    primarySemiBold: 'Poppins-SemiBold',
    primaryLight: 'Poppins-Light',
    // You can add custom fonts here if you have them
  },
  
  // Feature Flags - Enable/disable features per client
  features: {
    enableSocialLogin: true,
    enableBiometric: true,
    enablePushNotifications: true,
    enableAnalytics: true,
    // Add custom feature flags here
    // enableCustomFeature: false,
  },
  
  // Localization
  localization: {
    defaultLanguage: 'en',
    supportedLanguages: ['en', 'ar'],
    // Add client-specific translations if needed
  },
  
  // App Store / Play Store Configuration
  store: {
    ios: {
      appId: '', // App Store ID
      appName: 'Client A Visa',
    },
    android: {
      packageName: 'com.clienta.visa',
      appName: 'Client A Visa',
    },
  },
  
  // Deep Linking Configuration
  deepLinking: {
    scheme: 'clientavisa', // URL scheme for deep links
    host: 'clienta.com',
  },
  
  // Social Media Links
  social: {
    website: 'https://clienta.com/',
    facebook: 'https://facebook.com/clienta',
    twitter: 'https://twitter.com/clienta',
    instagram: 'https://instagram.com/clienta',
    linkedin: 'https://linkedin.com/company/clienta',
  },
  
  // Support/Contact Information
  support: {
    email: 'visa@musafir.com',
    phone: '+1234567890',
    website: 'https://clienta.com/support',
  },
};

export default clientAConfig;

