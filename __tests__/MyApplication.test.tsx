import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { TouchableOpacity } from 'react-native';
import MyApplication from '../src/components/accountscreen/MyApplication';

const mockGoBack = jest.fn();
const mockNavigate = jest.fn();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    goBack: mockGoBack,
    navigate: mockNavigate,
  }),
}));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, options?: { defaultValue?: string }) =>
      options?.defaultValue ?? key,
  }),
}));

jest.mock('react-native-linear-gradient', () => {
  const React = require('react');
  const { View } = require('react-native');
  return ({ children, ...props }: any) => <View {...props}>{children}</View>;
});

jest.mock('react-native-safe-area-context', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    SafeAreaView: ({ children, ...props }: any) => (
      <View {...props}>{children}</View>
    ),
  };
});

const mockFetch = jest.fn();
const mockConfig = jest.fn(() => ({ fetch: mockFetch }));
const mockCopyToMediaStore = jest.fn();
const blobUtilMock = {
  config: mockConfig,
  fs: {
    dirs: {
      DocumentDir: '/tmp',
    },
  },
  MediaCollection: {
    copyToMediaStore: mockCopyToMediaStore,
  },
};

jest.mock('react-native-blob-util', () => ({
  __esModule: true,
  ...blobUtilMock,
  default: blobUtilMock,
}));

jest.mock('../src/common/CommonToast', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return ({ visible, message }: any) =>
    visible ? <Text>{message}</Text> : null;
});

jest.mock('../src/components/accountscreen/components/MyApplication', () => {
  const React = require('react');
  const { View, Text, TouchableOpacity } = require('react-native');

  return {
    OrdersTabBar: ({
      tabs,
      tabCounts,
      selectedTab,
      onSelectTab,
    }: any) => (
      <View>
        {tabs.map((tab: any) => (
          <TouchableOpacity
            key={tab.key}
            onPress={() => onSelectTab(tab.key)}
            testID={`tab-${tab.key}`}
          >
            <Text>
              {tab.label} ({tabCounts[tab.key] ?? 0})
            </Text>
            {selectedTab === tab.key ? <Text>selected:{tab.key}</Text> : null}
          </TouchableOpacity>
        ))}
      </View>
    ),
    OrdersCard: ({ card, onPressApplicant, onPressFooterAction }: any) => (
      <View testID={`card-${card.id}`}>
        <Text>{card.destination}</Text>
        {card.applicants.map((applicant: any) => (
          <TouchableOpacity
            key={applicant.id}
            onPress={() => onPressApplicant?.(applicant.id)}
          >
            <Text>{applicant.name}</Text>
            <Text>{applicant.statusText}</Text>
          </TouchableOpacity>
        ))}
        {card.footerActions.map((action: any) => (
          <TouchableOpacity
            key={action.id}
            onPress={() => onPressFooterAction?.(action.id)}
          >
            <Text>{action.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    ),
    OrdersEmptyState: ({ title, subtitle, ctaLabel, onPressCta }: any) => (
      <View>
        <Text>{title}</Text>
        <Text>{subtitle}</Text>
        <TouchableOpacity onPress={onPressCta}>
          <Text>{ctaLabel}</Text>
        </TouchableOpacity>
      </View>
    ),
  };
});

describe('MyApplication', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the current header, search, tabs, and default cards', () => {
    const { getByText, getByPlaceholderText } = render(<MyApplication />);

    expect(getByText('my_orders')).toBeTruthy();
    expect(
      getByPlaceholderText('search_by_country_or_applicant_name'),
    ).toBeTruthy();
    expect(getByText('all (2)')).toBeTruthy();
    expect(getByText('Action required (2)')).toBeTruthy();
    expect(getByText('in_progress (2)')).toBeTruthy();
    expect(getByText('completed (2)')).toBeTruthy();
    expect(getByText('United Arab Emirates')).toBeTruthy();
    expect(getByText('India')).toBeTruthy();
  });

  it('filters cards by destination and applicant name using current logic', () => {
    const { getByPlaceholderText, getByText, queryByText } = render(
      <MyApplication />,
    );

    const searchInput = getByPlaceholderText(
      'search_by_country_or_applicant_name',
    );

    fireEvent.changeText(searchInput, 'India');
    expect(getByText('India')).toBeTruthy();
    expect(queryByText('United Arab Emirates')).toBeNull();

    fireEvent.changeText(searchInput, 'Aisha');
    expect(getByText('India')).toBeTruthy();
    expect(getByText('Aisha Khan')).toBeTruthy();
    expect(queryByText('Vikram Singh')).toBeNull();
  });

  it('switches tabs and renders the current tab data', () => {
    const { getByText, getAllByText, queryByText } = render(<MyApplication />);

    fireEvent.press(getByText('completed (2)'));

    expect(getByText('Singapore')).toBeTruthy();
    expect(getAllByText('download_all_visas').length).toBeGreaterThan(0);
    expect(queryByText('Saudi Arabia')).toBeNull();
  });

  it('shows the current no-results state for unmatched searches', () => {
    const { getByPlaceholderText, getByText } = render(<MyApplication />);

    fireEvent.changeText(
      getByPlaceholderText('search_by_country_or_applicant_name'),
      'no-match',
    );

    expect(getByText('no_results_found')).toBeTruthy();
    expect(getByText('try_different_search')).toBeTruthy();
  });

  it('navigates to application progress from applicant rows and footer actions', () => {
    const { getByText, getAllByText } = render(<MyApplication />);

    fireEvent.press(getByText('John doe'));
    expect(mockNavigate).toHaveBeenCalledWith('ApplicationProgress', {
      applicationId: 'a1',
    });

    fireEvent.press(getAllByText('view_order')[0]);
    expect(mockNavigate).toHaveBeenCalledWith('ApplicationProgress', {
      applicationId: 'uae-all',
    });
  });

  it('handles header navigation actions', () => {
    const { UNSAFE_getAllByType } = render(<MyApplication />);

    const touchables = UNSAFE_getAllByType(TouchableOpacity);

    fireEvent.press(touchables[0]);
    fireEvent.press(touchables[1]);

    expect(mockGoBack).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith('History');
  });

  it('shows the completed tab footer actions from the current UI', () => {
    const { getByText, getAllByText } = render(<MyApplication />);

    fireEvent.press(getByText('completed (2)'));

    expect(getAllByText('view_order').length).toBeGreaterThan(0);
    expect(getAllByText('download_all_visas').length).toBeGreaterThan(0);
  });
});
