/**
 * Default White Label Configuration (Musafir)
 * 
 * This is the default configuration for Musafir Visa app.
 * Copy this file to create new white-label variants.
 */

import { Images } from '../../assets/images';
import { AppColors } from '../../common/Colors';
import { WhiteLabelConfig } from './types';

const defaultConfig: WhiteLabelConfig = {
  // App Identity
  appName: 'Musafir Visa',
  appDisplayName: 'MusafirVisa',
  bundleIdentifier: {
    ios: 'com.musafir.visa',
    android: 'com.musafir.visa',
  },
  
  // Branding Assets
  branding: {
    logo: Images.logoIcon,
    logoDark: Images.logoIcon, // Optional: dark mode logo
    appIcon: Images.logoIcon, // App icon for display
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
    baseUrl: 'https://jettvisa.dev.api.musafirbiz.com/api/',
    b2c: {
      baseUrl: '',
      clientId: '',
      clientSecret: '',
    },
    endpoints: {
      // Add custom endpoints here if needed
    },
  },

  // Explicit market domain for traveller-context defaults.
  // Do not infer this from deep-link or support URLs.
  marketDomain: 'in.musafir.com',
  
  // Colors & Theme
  colors: {
    primary: AppColors.blue_001,
    primaryDark: AppColors.blue_054,
    primaryLight: AppColors.blue_055,
    secondary: AppColors.purple_008,
    secondaryDark: AppColors.purple_009,
    secondaryLight: AppColors.purple_010,
    accent: AppColors.blue_053,
    accentDark: AppColors.blue_056,
    accentLight: AppColors.blue_057,
    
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
    
    // Gradient colors
    gradient: {
      primary: [AppColors.purple_008, AppColors.blue_053],
      secondary: [AppColors.purple_007, AppColors.blue_052, AppColors.purple_007],
      background: [AppColors.white, AppColors.white_023],
    },
    
    // Calendar colors
    calendar: {
      today: AppColors.blue_031,
      selected: AppColors.blue_004,
      monthText: AppColors.blue_004,
      weekday: AppColors.black_020,
      arrow: AppColors.blue_004,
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
  },
  
  // Feature Flags
  features: {
    enableSocialLogin: true,
    enableBiometric: true,
    enablePushNotifications: true,
    enableAnalytics: true,
    enableIndiaNationalityMarketDefault: false,
  },
  
  // Localization
  localization: {
    defaultLanguage: 'en',
    supportedLanguages: ['en', 'ar'],
  },
  
  // App Store / Play Store
  store: {
    ios: {
      appId: '',
      appName: 'Musafir Visa',
    },
    android: {
      packageName: 'com.musafir.visa',
      appName: 'Musafir Visa',
    },
  },
  
  // Deep Linking
  deepLinking: {
    scheme: 'musafirvisa',
    host: 'musafir.com',
  },
  
  // Social Media Links
  social: {
    website: 'https://in.musafir.com/',
    facebook: '',
    twitter: '',
    instagram: '',
    linkedin: '',
  },
  
  // Support/Contact
  support: {
    email: 'support@musafir.com',
    phone: '',
    website: 'https://in.musafir.com/',
  },
};

export default defaultConfig;
