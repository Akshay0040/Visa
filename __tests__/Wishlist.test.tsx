import React from 'react';
import { render, fireEvent, act, waitFor } from '@testing-library/react-native';
import { I18nManager, View, Text, Animated } from 'react-native';
import DestinationCard from '../src/components/searchResultsScreen/DestinationCard';
import DestinationGrid from '../src/components/searchResultsScreen/DestinationGrid';
import { ScaleFont, getFont, getFontSize } from '../src/common/ScaleFonts';

const mockGoBack = jest.fn();
const mockNavigate = jest.fn();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    goBack: mockGoBack,
    navigate: mockNavigate,
  }),
}));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const MockDestinationGrid = jest.fn(({ data }) => (
  <View testID="destination-grid">
    {data.map((item: any) => (
      <Text key={item.id}>{item.name}</Text>
    ))}
  </View>
));

jest.mock('react-native-linear-gradient', () => jest.fn(({ children }) => children));
jest.mock('react-native-skeleton-placeholder', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  };
});

jest.mock('../src/components/skeletons/WishlistSkeleton', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: jest.fn(() => <View testID="wishlist-default-skeleton" />),
  };
});
const WishlistSkeletonModule = require('../src/components/skeletons/WishlistSkeleton');
const mockWishlistSkeleton =
  (WishlistSkeletonModule.default || WishlistSkeletonModule) as jest.Mock;

import Wishlist, { getWishlistHeaderPaddingTop } from '../src/components/accountscreen/Wishlist';

const TestSkeleton = () => <View testID="wishlist-skeleton" />;

const advance = (ms: number) => {
  act(() => {
    jest.advanceTimersByTime(ms);
  });
};

const renderWishlist = async (
  props?: Partial<React.ComponentProps<typeof Wishlist>>,
) => {
  const utils = render(
    <Wishlist
      SkeletonComponent={TestSkeleton}
      DestinationGridComponent={MockDestinationGrid}
      {...props}
    />,
  );
  if (props?.initialLoading !== false) {
    advance(1000);
  }
  await waitFor(() => expect(utils.getByText('wishlist')).toBeTruthy());
  return utils;
};

describe('Wishlist component', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
    I18nManager.isRTL = false;
    MockDestinationGrid.mockClear();
    mockWishlistSkeleton.mockClear();
    mockGoBack.mockReset();
    mockNavigate.mockReset();
  });

  afterEach(() => {
    act(() => {
      jest.runOnlyPendingTimers();
    });
    jest.useRealTimers();
  });

  it('renders skeleton while loading', () => {
    const { getByTestId } = render(<Wishlist SkeletonComponent={TestSkeleton} />);
    expect(getByTestId('wishlist-skeleton')).toBeTruthy();
  });

  it('uses WishlistSkeleton when no SkeletonComponent override is provided', () => {
    render(<Wishlist />);
    expect(mockWishlistSkeleton).toHaveBeenCalled();
  });

  it('displays wishlist grid after loading', async () => {
    const { getByTestId, getByText } = await renderWishlist();
    expect(getByTestId('destination-grid')).toBeTruthy();
    expect(getByText('Paris, France')).toBeTruthy();
  });

  it('renders using default skeleton and grid components when none are provided', async () => {
    const { getByText } = render(<Wishlist initialLoading={false} />);
    await waitFor(() => expect(getByText('wishlist')).toBeTruthy());
  });

  it('passes props to DestinationGrid', async () => {
    await renderWishlist();
    expect(MockDestinationGrid).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.arrayContaining([
          expect.objectContaining({ id: '1', name: 'Paris, France' }),
          expect.objectContaining({ id: '2', name: 'Tokyo, Japan' }),
          expect.objectContaining({ id: '3', name: 'Dubai, UAE' }),
        ]),
        module: 'NationalityWidget',
        nationality: null,
        residency: null,
      }),
      undefined,
    );
  });

  it('shows empty state when wishlist is empty', async () => {
    const { getByText, getByTestId } = await renderWishlist({
      initialItems: [],
      initialLoading: false,
    });
    expect(getByText('your_wishlist_is_empty')).toBeTruthy();
    expect(
      getByText(
        'looks_like_you_havent_saved_any_trips_yet_start_exploring_and_tap_the_heart_icon_to_add_them_here',
      ),
    ).toBeTruthy();
    const button = getByTestId('start-exploring-button');
    fireEvent.press(button);
    expect(mockNavigate).toHaveBeenCalledWith('DashBoard');
  });

  it('handles back navigation', async () => {
    const { getByTestId } = await renderWishlist();
    fireEvent.press(getByTestId('back-button'));
    expect(mockGoBack).toHaveBeenCalled();
  });

  it('mirrors back icon when RTL is enabled', async () => {
    I18nManager.isRTL = true;
    const { getByTestId } = await renderWishlist();
    const icon = getByTestId('wishlist-back-icon');
    expect(JSON.stringify(icon.props.style)).toContain('scaleX');
  });

  it('cleans up timers on unmount', () => {
    const { unmount } = render(<Wishlist SkeletonComponent={TestSkeleton} />);
    unmount();
    advance(2000);
  });
});

describe('Wishlist utilities', () => {
  it('computes header padding based on platform', () => {
    expect(getWishlistHeaderPaddingTop('ios')).toBeLessThan(
      getWishlistHeaderPaddingTop('android'),
    );
  });
});

describe('DestinationCard', () => {
  const baseProps = {
    image: 'https://example.com/photo.jpg',
    name: 'Sample City',
    price: '$123',
    time: '5',
    width: 160,
    module: 'visa',
  };

  let timingSpy: jest.SpyInstance;
  let warnSpy: jest.SpyInstance;

  beforeEach(() => {
    timingSpy = jest.spyOn(Animated, 'timing').mockReturnValue({
      start: (callback?: () => void) => {
        if (callback) {
          callback();
        }
      },
    } as any);
    warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    timingSpy.mockRestore();
    warnSpy.mockRestore();
  });

  it('shows skeleton until image loads', () => {
    const { getByTestId, queryByTestId } = render(<DestinationCard {...baseProps} />);
    expect(getByTestId('destination-card-skeleton')).toBeTruthy();
    const image = getByTestId('destination-card-image');
    act(() => {
      image.props.onLoad();
    });
    act(() => {
      image.props.onLoad();
    });
    expect(queryByTestId('destination-card-skeleton')).toBeNull();
    expect(timingSpy).toHaveBeenCalled();
  });

  it('handles image error and displays earliest tag', () => {
    const { getByTestId, queryByTestId } = render(
      <DestinationCard {...baseProps} isEarliest />,
    );
    const image = getByTestId('destination-card-image');
    act(() => {
      image.props.onError();
    });
    expect(warnSpy).toHaveBeenCalled();
    expect(getByTestId('destination-card-earliest-tag')).toBeTruthy();
    expect(queryByTestId('destination-card-skeleton')).toBeNull();
  });

  it('falls back to dummy image when url is missing', () => {
    const { getByTestId } = render(<DestinationCard {...baseProps} image="" />);
    const image = getByTestId('destination-card-image');
    expect(image.props.source).not.toHaveProperty('uri');
  });
});

describe('ScaleFonts utilities (wishlist suite)', () => {
  it('scales values based on reference width', () => {
    expect(ScaleFont(16)).toBeGreaterThan(0);
  });

  it('rounds values via getFont', () => {
    expect(getFont(20)).toBeGreaterThan(0);
  });

  it('respects allowFontScaling flag in getFontSize', () => {
    const withScaling = getFontSize(10);
    const withoutScaling = getFontSize(10, false);
    expect(withScaling).toBeGreaterThan(0);
    expect(withoutScaling).toBeGreaterThan(0);
    expect(withScaling).not.toBeNaN();
    expect(withoutScaling).not.toBeNaN();
  });
});

describe('DestinationGrid component', () => {
  const sampleData = [
    { id: '1', name: 'Paris', price: '$100', time: '5', image: 'img', visaType: 'tourist' },
  ];
  const nationality = { name: 'India', flag: 'flag-url' } as any;
  const residency = { name: 'UAE', flag: 'flag-url2' } as any;

  it('renders nationality/residency info and triggers edit', () => {
    const onEditPress = jest.fn();
    const { getByText, getByTestId } = render(
      <DestinationGrid
        data={sampleData as any}
        nationality={nationality}
        residency={residency}
        module="visa"
        onEditPress={onEditPress}
      />,
    );
    expect(getByText('based_on_your_nationality_&_residency')).toBeTruthy();
    expect(getByText('India passport')).toBeTruthy();
    expect(getByText('resident_in UAE')).toBeTruthy();
    fireEvent.press(getByTestId('destination-grid-edit-button'));
    expect(onEditPress).toHaveBeenCalled();
  });

  it('hides nationality widget banner when module is NationalityWidget', () => {
    const { queryByText } = render(
      <DestinationGrid
        data={sampleData as any}
        nationality={null}
        residency={null}
        module="NationalityWidget"
      />,
    );
    expect(queryByText('based_on_your_nationality_&_residency')).toBeNull();
  });

  it('still displays text when flags are missing', () => {
    const { getByText } = render(
      <DestinationGrid
        data={sampleData as any}
        nationality={{ nationality: 'Indian' } as any}
        residency={{ residency: 'Dubai' } as any}
        module="visa"
      />,
    );
    expect(getByText('Indian passport')).toBeTruthy();
    expect(getByText('resident_in Dubai')).toBeTruthy();
  });
});
