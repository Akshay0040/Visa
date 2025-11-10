/**
 * Default White Label Configuration (Musafir)
 * 
 * This is the default configuration for Musafir Visa app.
 * Copy this file to create new white-label variants.
 */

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
    logo: require('../../assets/logo.png'),
    logoDark: require('../../assets/logo.png'), // Optional: dark mode logo
    appIcon: require('../../assets/logo.png'), // App icon for display
    splashScreen: {
      logo: require('../../assets/logo.png'),
      backgroundColor: '#FFFFFF',
    },
    footer: {
      mainLogo: require('../../assets/logo.png'),
      poweredByLogo: require('../../assets/jettLogo.png'),
    },
  },
  
  // API Configuration
  api: {
    baseUrl: 'https://jettvisa.dev.api.musafirbiz.com/api/',
    endpoints: {
      // Add custom endpoints here if needed
    },
  },
  
  // Colors & Theme
  colors: {
    primary: '#0087FA',
    primaryDark: '#0066CC',
    primaryLight: '#4DA3FF',
    secondary: '#B794F6',
    secondaryDark: '#9B7AE6',
    secondaryLight: '#D4B8FF',
    accent: '#7DD3FC',
    accentDark: '#5BB8E8',
    accentLight: '#A3E0FF',
    
    // Background colors
    background: '#FFFFFF',
    backgroundSecondary: '#F5F7FA',
    backgroundTertiary: '#F8F9FA',
    
    // Text colors
    text: '#000000',
    textSecondary: '#424242',
    textTertiary: '#666666',
    textLight: '#999999',
    textInverse: '#FFFFFF',
    
    // Status colors
    success: '#10B981',
    error: '#EF4444',
    warning: '#F59E0B',
    info: '#3B82F6',
    
    // Border colors
    border: '#E5E7EB',
    borderLight: '#F3F4F6',
    borderDark: '#D1D5DB',
    
    // Gradient colors
    gradient: {
      primary: ['#B794F6', '#7DD3FC'],
      secondary: ['#F5F3FF', '#F0F9FF', '#F5F3FF'],
      background: ['#FFFFFF', '#F8F9FA'],
    },
    
    // Calendar colors
    calendar: {
      today: '#007AFF',
      selected: '#003669',
      monthText: '#003669',
      weekday: '#424242',
      arrow: '#003669',
      headerBackground: '#F5F7FA',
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

