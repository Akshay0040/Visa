/**
 * Type definitions for White Label Configuration
 */

export interface WhiteLabelConfig {
  // App Identity
  appName: string;
  appDisplayName: string;
  bundleIdentifier: {
    ios: string;
    android: string;
  };
  
  // Branding Assets
  branding: {
    logo: any; // require() image asset
    logoDark?: any; // Optional: dark mode logo
    appIcon?: any; // App icon for display
    favicon?: any; // Optional: for web views
    splashScreen: {
      logo: any;
      backgroundColor: string;
    };
    footer: {
      mainLogo: any;
      poweredByLogo: any;
    };
  };
  
  // API Configuration
  api: {
    baseUrl: string;
    b2c?: {
      baseUrl?: string;
      clientId?: string;
      clientSecret?: string;
    };
    endpoints?: Record<string, string>;
  };

  // Market / Domain Defaults
  marketDomain?: string;
  
  // Colors & Theme
  colors: {
    primary: string;
    primaryDark: string;
    primaryLight: string;
    secondary: string;
    secondaryDark: string;
    secondaryLight: string;
    accent: string;
    accentDark: string;
    accentLight: string;
    background: string;
    backgroundSecondary: string;
    backgroundTertiary: string;
    text: string;
    textSecondary: string;
    textTertiary: string;
    textLight: string;
    textInverse: string;
    success: string;
    error: string;
    warning: string;
    info: string;
    border: string;
    borderLight: string;
    borderDark: string;
    gradient: {
      primary: string[];
      secondary: string[];
      background: string[];
    };
    calendar: {
      today: string;
      selected: string;
      monthText: string;
      weekday: string;
      arrow: string;
      headerBackground: string;
    };
  };
  
  // Typography
  fonts: {
    primary: string;
    primaryBold: string;
    primaryMedium: string;
    primarySemiBold: string;
    primaryLight: string;
    [key: string]: string; // Allow additional font variants
  };
  
  // Feature Flags
  features: {
    enableSocialLogin?: boolean;
    enableBiometric?: boolean;
    enablePushNotifications?: boolean;
    enableAnalytics?: boolean;
    [key: string]: boolean | undefined;
  };
  
  // Localization
  localization: {
    defaultLanguage: string;
    supportedLanguages: string[];
    [key: string]: any;
  };
  
  // App Store / Play Store
  store: {
    ios: {
      appId?: string;
      appName: string;
    };
    android: {
      packageName: string;
      appName: string;
    };
  };
  
  // Deep Linking
  deepLinking: {
    scheme: string;
    host: string;
  };
  
  // Social Media Links
  social: {
    website: string;
    facebook?: string;
    twitter?: string;
    instagram?: string;
    linkedin?: string;
    [key: string]: string | undefined;
  };
  
  // Support/Contact
  support: {
    email: string;
    phone?: string;
    website: string;
  };
}
