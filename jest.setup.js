import '@testing-library/jest-native/extend-expect';

// Mock Animated to avoid native errors
import { jest } from '@jest/globals';
// jest.mock('react-native/Libraries/Animated/NativeAnimatedHelper');

// Note: Navigation mocks should be done in individual test files to allow proper testing

// Optional: mock DocumentPicker
jest.mock('@react-native-documents/picker', () => ({
  pick: jest.fn(),
  types: {
    images: ['image/jpeg', 'image/png', 'image/jpg'],
    pdf: ['application/pdf'],
  },
}));

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

// Mock Firebase Analytics
jest.mock('@react-native-firebase/analytics', () => () => ({
  logEvent: jest.fn(),
  logScreenView: jest.fn(),
  setUserId: jest.fn(),
  setUserProperties: jest.fn(),
}));

// Mock Firebase Messaging
jest.mock('@react-native-firebase/messaging', () => {
  const messaging = () => ({
    requestPermission: jest.fn(() => Promise.resolve(1)),
    registerDeviceForRemoteMessages: jest.fn(() => Promise.resolve()),
    getToken: jest.fn(() => Promise.resolve('mock-fcm-token')),
    onMessage: jest.fn(() => jest.fn()),
    onNotificationOpenedApp: jest.fn(() => jest.fn()),
    getInitialNotification: jest.fn(() => Promise.resolve(null)),
    setBackgroundMessageHandler: jest.fn(),
  });
  messaging.AuthorizationStatus = { AUTHORIZED: 1, PROVISIONAL: 2 };
  return messaging;
});

// Mock WebEngage
jest.mock('react-native-webengage', () => {
  return jest.fn().mockImplementation(() => ({
    track: jest.fn(),
    screen: jest.fn(),
    user: { login: jest.fn(), logout: jest.fn(), setAttribute: jest.fn() },
  }));
});

// Mock Notifee
jest.mock('@notifee/react-native', () => ({
  requestPermission: jest.fn(() => Promise.resolve()),
  createChannel: jest.fn(() => Promise.resolve('default')),
  displayNotification: jest.fn(() => Promise.resolve()),
  onForegroundEvent: jest.fn(),
  onBackgroundEvent: jest.fn(),
  EventType: { PRESS: 1, DISMISSED: 2 },
  AndroidImportance: { HIGH: 4 },
}));

// Mock react-native-blob-util
jest.mock('react-native-blob-util', () => ({
  dirs: { DocumentDir: '/mock/documents', CacheDir: '/mock/cache' },
  fetch: jest.fn(),
  config: jest.fn(() => ({ fetch: jest.fn() })),
  fs: {
    writeFile: jest.fn(),
    readFile: jest.fn(),
    exists: jest.fn(() => Promise.resolve(false)),
    unlink: jest.fn(),
  },
}));

// Mock react-native-html-to-pdf
jest.mock('react-native-html-to-pdf', () => ({
  convert: jest.fn(() => Promise.resolve({ filePath: '/mock/path.pdf' })),
}));

// Mock react-native-image-picker
jest.mock('react-native-image-picker', () => ({
  launchCamera: jest.fn(),
  launchImageLibrary: jest.fn(),
}));

// Mock react-native-restart
jest.mock('react-native-restart', () => ({
  restart: jest.fn(),
}));

// Mock react-native-permissions
jest.mock('react-native-permissions', () => ({
  check: jest.fn(() => Promise.resolve('granted')),
  request: jest.fn(() => Promise.resolve('granted')),
  checkNotifications: jest.fn(() => Promise.resolve({ status: 'granted', settings: {} })),
  requestNotifications: jest.fn(() => Promise.resolve({ status: 'granted', settings: {} })),
  openSettings: jest.fn(),
  PERMISSIONS: { ANDROID: {}, IOS: {} },
  RESULTS: {
    UNAVAILABLE: 'unavailable',
    DENIED: 'denied',
    LIMITED: 'limited',
    GRANTED: 'granted',
    BLOCKED: 'blocked',
  },
}));

// Mock react-native-document-scanner-plugin
jest.mock('react-native-document-scanner-plugin', () => ({
  scanDocument: jest.fn(),
}));

// Mock @react-native-ml-kit/text-recognition
jest.mock('@react-native-ml-kit/text-recognition', () => ({
  recognize: jest.fn(() => Promise.resolve({ text: '', blocks: [] })),
}));

// Mock @react-native-documents/viewer
jest.mock('@react-native-documents/viewer', () => ({
  viewDocument: jest.fn(),
}));

// Mock react-native-localize
jest.mock('react-native-localize', () => ({
  findBestAvailableLanguage: jest.fn(() => ({ languageTag: 'en', isRTL: false })),
  getLocales: jest.fn(() => [{ languageTag: 'en', isRTL: false }]),
}));

// Mock NetInfo
jest.mock('@react-native-community/netinfo', () => ({
  addEventListener: jest.fn(() => jest.fn()),
  fetch: jest.fn(() => Promise.resolve({ isConnected: true })),
}));

// Mock react-native-safe-area-context
jest.mock('react-native-safe-area-context', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    SafeAreaProvider: ({ children }) => <View>{children}</View>,
    SafeAreaView: ({ children, style }) => <View style={style}>{children}</View>,
    useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
  };
});

// Mock react-native-calendars
jest.mock('react-native-calendars', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    Calendar: ({ children }) => <View>{children}</View>,
    LocaleConfig: { locales: {}, defaultLocale: '' },
  };
});

// Mock react-native-country-codes-picker
jest.mock('react-native-country-codes-picker', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    CountryPicker: (props) => <View />,
    countryCodes: [
      { code: 'DE', dial_code: '+49', name: { en: 'Germany' } },
      { code: 'AE', dial_code: '+971', name: { en: 'United Arab Emirates' } },
      { code: 'IN', dial_code: '+91', name: { en: 'India' } },
      { code: 'US', dial_code: '+1', name: { en: 'United States' } },
      { code: 'GB', dial_code: '+44', name: { en: 'United Kingdom' } },
      { code: 'FR', dial_code: '+33', name: { en: 'France' } },
    ],
  };
});

// Mock react-native-image-zoom-viewer
jest.mock('react-native-image-zoom-viewer', () => {
  const React = require('react');
  const { View } = require('react-native');
  return (props) => <View />;
});

// Mock @d11/react-native-fast-image
jest.mock('@d11/react-native-fast-image', () => {
  const React = require('react');
  const { Image } = require('react-native');
  const FastImage = (props) => <Image {...props} />;
  FastImage.resizeMode = { contain: 'contain', cover: 'cover', stretch: 'stretch', center: 'center' };
  FastImage.priority = { low: 'low', normal: 'normal', high: 'high' };
  return { default: FastImage };
});

// Mock phosphor-react-native
jest.mock('phosphor-react-native', () => new Proxy({}, {
  get: () => {
    const React = require('react');
    const { View } = require('react-native');
    return (props) => <View />;
  },
}));

// Mock @react-native-vector-icons packages
jest.mock('@react-native-vector-icons/material-icons', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return (props) => <Text>{props.name}</Text>;
});
jest.mock('@react-native-vector-icons/ionicons', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return (props) => <Text>{props.name}</Text>;
});

// Mock @react-native-community/blur
jest.mock('@react-native-community/blur', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    BlurView: ({ children, style }) => <View style={style}>{children}</View>,
  };
});
