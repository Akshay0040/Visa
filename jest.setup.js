import '@testing-library/jest-native/extend-expect';

// Mock Animated to avoid native errors
import { jest } from '@jest/globals';
// jest.mock('react-native/Libraries/Animated/NativeAnimatedHelper');

// Optional: mock navigation
jest.mock('@react-navigation/native', () => {
  return {
    useNavigation: () => ({
      navigate: jest.fn(),
      goBack: jest.fn(),
    }),
  };
});

// Optional: mock DocumentPicker
jest.mock('@react-native-documents/picker', () => ({
  pick: jest.fn(),
  types: {
    images: ['image/jpeg', 'image/png', 'image/jpg'],
    pdf: ['application/pdf'],
  },
}));
