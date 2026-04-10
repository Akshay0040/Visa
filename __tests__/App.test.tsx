import React from 'react';
import { render, waitFor } from '@testing-library/react-native';

jest.mock('../src/assets/i18n/i18n', () => ({}));
jest.mock('../src/analytics/tracker', () => ({}));

jest.mock('react-native-safe-area-context', () => {
  const React = require('react');
  return {
    SafeAreaProvider: ({ children }: { children: React.ReactNode }) => (
      <>{children}</>
    ),
  };
});

jest.mock('@react-native-community/netinfo', () => ({
  __esModule: true,
  default: {
    addEventListener: jest.fn(),
    fetch: jest.fn(),
  },
}));

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(),
    removeItem: jest.fn(),
  },
}));

jest.mock('../src/notification/notificationService', () => ({
  __esModule: true,
  default: {
    init: jest.fn(),
  },
}));

jest.mock('../src/navigations/AppNavigator', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return function MockAppNavigator() {
    return <Text testID="app-navigator">App Navigator</Text>;
  };
});

jest.mock('../src/screens/OfflineScreen', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return function MockOfflineScreen() {
    return <Text testID="offline-screen">Offline Screen</Text>;
  };
});

jest.mock('../src/components/skeletons/BannerSkeleton', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return function MockBannerSkeleton() {
    return <Text>Banner Skeleton</Text>;
  };
});

jest.mock('../src/components/skeletons/TopDestinationsSkeleton', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return function MockTopDestinationsSkeleton() {
    return <Text>Top Destinations Skeleton</Text>;
  };
});

jest.mock('../src/components/skeletons/NationalityWidgetSkeleton', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return function MockNationalityWidgetSkeleton() {
    return <Text>Nationality Skeleton</Text>;
  };
});

jest.mock('../src/components/skeletons/HowToApplySkeleton', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return function MockHowToApplySkeleton() {
    return <Text>How To Apply Skeleton</Text>;
  };
});

jest.mock('../src/components/skeletons/WhyChooseSkeleton', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return function MockWhyChooseSkeleton() {
    return <Text>Why Choose Skeleton</Text>;
  };
});

jest.mock('../src/components/skeletons/TestimonialsSkeleton', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return function MockTestimonialsSkeleton() {
    return <Text>Testimonials Skeleton</Text>;
  };
});

jest.mock('../src/components/skeletons/FaqSkeleton', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return function MockFaqSkeleton() {
    return <Text>FAQ Skeleton</Text>;
  };
});

jest.mock('../src/components/skeletons/FooterSkeleton', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return function MockFooterSkeleton() {
    return <Text>Footer Skeleton</Text>;
  };
});

import App from '../App';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import notificationService from '../src/notification/notificationService';

const mockGetItem = AsyncStorage.getItem as jest.Mock;
const mockAddEventListener = NetInfo.addEventListener as jest.Mock;
const mockNotificationInit = notificationService.init as jest.Mock;

describe('App', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
    mockAddEventListener.mockImplementation(callback => {
      callback({ isConnected: true });
      return jest.fn();
    });
    mockGetItem.mockImplementation(async (key: string) => {
      if (key === 'appLanguage') {
        return 'en';
      }
      return null;
    });
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  it('renders restart skeleton while the restart flag is still set', () => {
    mockGetItem.mockImplementation(async (key: string) => {
      if (key === 'appLanguage') {
        return 'en';
      }
      if (key === 'isRestarting') {
        return 'true';
      }
      return null;
    });

    const utils = render(<App />);

    expect(utils.getByText('Banner Skeleton')).toBeTruthy();
    expect(utils.getByText('Top Destinations Skeleton')).toBeTruthy();
    expect(mockNotificationInit).toHaveBeenCalledTimes(1);
  });

  it('renders the app navigator when restart setup completes and the device is online', async () => {
    const utils = render(<App />);

    await waitFor(() => {
      expect(utils.getByTestId('app-navigator')).toBeTruthy();
    });

    expect(utils.queryByTestId('offline-screen')).toBeNull();
    expect(mockNotificationInit).toHaveBeenCalledTimes(1);
  });

  it('renders the offline screen when the device is disconnected', async () => {
    mockAddEventListener.mockImplementation(callback => {
      callback({ isConnected: false });
      return jest.fn();
    });

    const utils = render(<App />);

    await waitFor(() => {
      expect(utils.getByTestId('offline-screen')).toBeTruthy();
    });

    expect(utils.queryByTestId('app-navigator')).toBeNull();
  });
});
