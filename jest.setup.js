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
