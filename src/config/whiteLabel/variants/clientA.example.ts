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
    logo: require('../../../assets/logo.png'), // Update to clientA_logo.png
    logoDark: require('../../../assets/logo.png'), // Optional: dark mode logo
    appIcon: require('../../../assets/logo.png'),
    splashScreen: {
      logo: require('../../../assets/logo.png'),
      backgroundColor: '#FFFFFF',
    },
    footer: {
      mainLogo: require('../../../assets/logo.png'),
      poweredByLogo: require('../../../assets/jettLogo.png'),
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
    primary: '#FF6B6B', // Example: Red theme for Client A
    primaryDark: '#EE5A5A',
    primaryLight: '#FF8E8E',
    
    // Secondary colors
    secondary: '#4ECDC4', // Teal accent
    secondaryDark: '#3DB5AD',
    secondaryLight: '#6EDDD5',
    
    // Accent colors
    accent: '#FFE66D', // Yellow accent
    accentDark: '#FFD93D',
    accentLight: '#FFF89C',
    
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
    
    // Gradient colors - customize to match your brand
    gradient: {
      primary: ['#FF6B6B', '#4ECDC4'], // Red to Teal gradient
      secondary: ['#FFF5F5', '#F0FDFC', '#FFF5F5'], // Light gradient
      background: ['#FFFFFF', '#F8F9FA'],
    },
    
    // Calendar colors
    calendar: {
      today: '#FF6B6B',
      selected: '#4ECDC4',
      monthText: '#FF6B6B',
      weekday: '#424242',
      arrow: '#FF6B6B',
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
    email: 'support@clienta.com',
    phone: '+1234567890',
    website: 'https://clienta.com/support',
  },
};

export default clientAConfig;

