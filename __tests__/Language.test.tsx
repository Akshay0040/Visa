import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import { I18nManager } from 'react-native';

const mockGoBack = jest.fn();
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ goBack: mockGoBack }),
}));

const mockChangeLanguage = jest.fn().mockResolvedValue(undefined);
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { changeLanguage: mockChangeLanguage },
  }),
}));

jest.mock('react-native-restart', () => ({ restart: jest.fn() }));

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(),
    setItem: jest.fn(),
  },
}));

jest.mock('../src/common/CommonToast', () => jest.fn(() => null));

jest.mock('../src/components/skeletons/LanguageSkeleton', () => ({
  __esModule: true,
  default: jest.fn(() => null),
}));

jest.mock('react-native-linear-gradient', () => jest.fn(({ children }) => children));

import Language, {
  getLanguageHeaderPaddingTop,
} from '../src/components/accountscreen/Language';
import { ScaleFont, getFont, getFontSize } from '../src/common/ScaleFonts';
import AsyncStorage from '@react-native-async-storage/async-storage';
import RNRestart from 'react-native-restart';

const mockGetItem = AsyncStorage.getItem as jest.Mock;
const mockSetItem = AsyncStorage.setItem as jest.Mock;
const mockRestart = RNRestart.restart as jest.Mock;
const LanguageSkeletonModule = require('../src/components/skeletons/LanguageSkeleton');
const mockSkeleton = (LanguageSkeletonModule.default || LanguageSkeletonModule) as jest.Mock;
const CommonToastModule = require('../src/common/CommonToast');
const mockToast = (CommonToastModule.default || CommonToastModule) as jest.Mock;

const primeStoredLanguage = (appLanguage: string | null, apiLanguage: string | null) => {
  mockGetItem.mockResolvedValueOnce(appLanguage);
  mockGetItem.mockResolvedValueOnce(apiLanguage);
};

type LanguageProps = React.ComponentProps<typeof Language>;

const renderLanguageScreen = async (options?: {
  skipWait?: boolean;
  props?: Partial<LanguageProps>;
}) => {
  const utils = render(<Language {...(options?.props ?? {})} />);
  await act(async () => {});
  if (!options?.skipWait) {
    await waitFor(() =>
      expect(utils.getByPlaceholderText('search_preferred_language')).toBeTruthy(),
    );
  }
  return utils;
};

describe('Language', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
    I18nManager.isRTL = false;
    I18nManager.allowRTL = jest.fn();
    I18nManager.forceRTL = jest.fn();
    mockGetItem.mockReset();
    mockSetItem.mockReset();
    mockRestart.mockReset();
    mockToast.mockClear();
    (mockChangeLanguage as jest.Mock).mockReset();
  });

  afterEach(() => {
    act(() => {
      jest.runOnlyPendingTimers();
    });
    jest.useRealTimers();
  });

  it('renders skeleton during loading', async () => {
    primeStoredLanguage('en', 'en-US');
    await renderLanguageScreen({ skipWait: true });
    expect(mockSkeleton).toHaveBeenCalled();
  });

  it('renders content after loading stored language', async () => {
    primeStoredLanguage('en', 'en-US');
    const utils = await renderLanguageScreen();
    expect(utils.getByText('menu_language')).toBeTruthy();
  });

  it('loads saved language from AsyncStorage', async () => {
    primeStoredLanguage('ar', 'ar-AE');
    const utils = await renderLanguageScreen();
    expect(utils.getAllByText('Arabic (UAE)')[0]).toBeTruthy();
    expect(mockGetItem).toHaveBeenCalledWith('appLanguage');
    expect(mockGetItem).toHaveBeenCalledWith('apiLanguage');
  });

  it('sets default language when no saved language exists', async () => {
    primeStoredLanguage(null, null);
    await renderLanguageScreen();
    expect(mockSetItem).toHaveBeenCalledWith('appLanguage', 'en');
    expect(mockSetItem).toHaveBeenCalledWith('apiLanguage', 'en-US');
  });

  it('filters languages on search input', async () => {
    primeStoredLanguage('en', 'en-US');
    const utils = await renderLanguageScreen();
    const input = utils.getByPlaceholderText('search_preferred_language');
    await act(async () => {
      fireEvent.changeText(input, 'Deutsch');
    });
    await waitFor(() => {
      const list = utils.getByTestId('language-list');
      expect(list.props.data).toHaveLength(1);
      expect(list.props.data[0].label).toBe('Deutsch');
    });
  });

  it('filters languages case-insensitively using english labels', async () => {
    primeStoredLanguage('en', 'en-US');
    const utils = await renderLanguageScreen();
    const input = utils.getByPlaceholderText('search_preferred_language');
    await act(async () => {
      fireEvent.changeText(input, 'gErMaN');
    });
    await waitFor(() => {
      const list = utils.getByTestId('language-list');
      expect(list.props.data).toHaveLength(1);
      expect(list.props.data[0].label).toBe('Deutsch');
    });
  });

  it('shows all languages again when search is cleared', async () => {
    primeStoredLanguage('en', 'en-US');
    const utils = await renderLanguageScreen();
    const input = utils.getByPlaceholderText('search_preferred_language');
    await act(async () => {
      fireEvent.changeText(input, 'Deutsch');
    });
    await act(async () => {
      fireEvent.changeText(input, '');
    });
    await waitFor(() => {
      const list = utils.getByTestId('language-list');
      expect(list.props.data.length).toBeGreaterThan(1);
    });
  });

  it('selecting English US triggers restart sequence', async () => {
    primeStoredLanguage('en', 'en-US');
    const utils = await renderLanguageScreen();
    const englishUS = utils.getAllByText('English (US)')[0];
    await act(async () => {
      fireEvent.press(englishUS);
    });
    await waitFor(() => {
      expect(mockSetItem).toHaveBeenCalledWith('isRestarting', 'true');
      expect(mockSetItem).toHaveBeenCalledWith('appLanguage', 'en');
      expect(mockSetItem).toHaveBeenCalledWith('apiLanguage', 'en-US');
      expect(mockChangeLanguage).toHaveBeenCalledWith('en');
    });
    act(() => {
      jest.advanceTimersByTime(300);
    });
    expect(mockRestart).toHaveBeenCalled();
    const toastProps = mockToast.mock.calls[mockToast.mock.calls.length - 1][0];
    expect(toastProps.message).toContain('English (US)');
  });

  it('selecting Arabic triggers RTL and restart', async () => {
    primeStoredLanguage('en', 'en-US');
    const utils = await renderLanguageScreen();
    const arabic = utils.getAllByText('Arabic (UAE)')[0];
    await act(async () => {
      fireEvent.press(arabic);
    });
    await waitFor(() => {
      expect(I18nManager.allowRTL).toHaveBeenCalledWith(true);
      expect(I18nManager.forceRTL).toHaveBeenCalledWith(true);
      expect(mockSetItem).toHaveBeenCalledWith('appLanguage', 'ar');
      expect(mockSetItem).toHaveBeenCalledWith('apiLanguage', 'ar-AE');
      expect(mockChangeLanguage).toHaveBeenCalledWith('ar');
    });
    act(() => {
      jest.advanceTimersByTime(300);
    });
    expect(mockRestart).toHaveBeenCalled();
  });

  it('selecting other languages updates AsyncStorage without restart', async () => {
    primeStoredLanguage('en', 'en-US');
    const utils = await renderLanguageScreen();
    await act(async () => {
      fireEvent.press(utils.getByText('Deutsch'));
    });
    await waitFor(() => {
      expect(mockSetItem).toHaveBeenCalledWith('appLanguage', 'en');
      expect(mockSetItem).toHaveBeenCalledWith('apiLanguage', 'de-DE');
      expect(mockChangeLanguage).toHaveBeenCalledWith('en');
      expect(mockRestart).not.toHaveBeenCalled();
    });
    const toastProps = mockToast.mock.calls[mockToast.mock.calls.length - 1][0];
    expect(toastProps.message).toBe('language_changed_to Deutsch');
  });

  it('handles errors from AsyncStorage when selecting language', async () => {
    primeStoredLanguage('en', 'en-US');
    mockSetItem.mockRejectedValueOnce(new Error('Storage error'));
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
    const utils = await renderLanguageScreen();
    await act(async () => {
      fireEvent.press(utils.getByText('Deutsch'));
    });
    await waitFor(() =>
      expect(consoleSpy).toHaveBeenCalledWith('Error selecting language', expect.any(Error)),
    );
    consoleSpy.mockRestore();
  });

  it('calls navigation.goBack on header press', async () => {
    primeStoredLanguage('en', 'en-US');
    const utils = await renderLanguageScreen();
    fireEvent.press(utils.getByTestId('back-button'));
    expect(mockGoBack).toHaveBeenCalledTimes(1);
  });

  it('shows check icon for the selected language', async () => {
    primeStoredLanguage('en', 'en-US');
    const utils = await renderLanguageScreen();
    expect(utils.getByTestId('check-icon')).toBeTruthy();
  });

  it('mirrors back icon when RTL is enabled', async () => {
    I18nManager.isRTL = true;
    primeStoredLanguage('en', 'en-US');
    const utils = await renderLanguageScreen();
    const icon = utils.getByTestId('language-back-icon');
    expect(JSON.stringify(icon.props.style)).toContain('scaleX');
  });

  it('renders englishLabel text when provided', async () => {
    primeStoredLanguage('en', 'en-US');
    const utils = await renderLanguageScreen();
    expect(utils.getByText('German')).toBeTruthy();
  });

  it('renders label as subtitle when englishLabel is missing', async () => {
    primeStoredLanguage('en', 'en-US');
    const utils = await renderLanguageScreen();
    expect(utils.getAllByText('Italiano').length).toBeGreaterThan(0);
  });

  it('invokes toast hide callback', async () => {
    primeStoredLanguage('en', 'en-US');
    const utils = await renderLanguageScreen();
    await act(async () => {
      fireEvent.press(utils.getByText('Deutsch'));
    });
    const lastProps = mockToast.mock.calls[mockToast.mock.calls.length - 1][0];
    expect(lastProps.onHide).toBeInstanceOf(Function);
    act(() => lastProps.onHide());
    await waitFor(() => {
      const props = mockToast.mock.calls[mockToast.mock.calls.length - 1][0];
      expect(props.visible).toBe(false);
    });
  });

  it('computes header padding per platform', () => {
    expect(getLanguageHeaderPaddingTop('ios')).toBeLessThan(
      getLanguageHeaderPaddingTop('android'),
    );
  });

  it('shows empty state when search has no matches', async () => {
    primeStoredLanguage('en', 'en-US');
    const utils = await renderLanguageScreen();
    const input = utils.getByPlaceholderText('search_preferred_language');
    await act(async () => {
      fireEvent.changeText(input, 'zzzzzzzz');
    });
    await waitFor(() => {
      expect(utils.getByText('no_language_found')).toBeTruthy();
      expect(utils.getByText('try_adjusting_your_search')).toBeTruthy();
    });
  });

  it('renders nothing for empty dataset when search is blank', async () => {
    primeStoredLanguage('en', 'en-US');
    const utils = await renderLanguageScreen({ props: { languageData: [] } });
    const list = utils.getByTestId('language-list');
    expect(list.props.data).toHaveLength(0);
    const emptyComponent = list.props.ListEmptyComponent();
    expect(emptyComponent).toBeNull();
  });
});

describe('ScaleFonts utilities (language suite)', () => {
  it('scales values', () => {
    expect(ScaleFont(12)).toBeGreaterThan(0);
  });

  it('rounds fonts', () => {
    expect(getFont(18)).toBeGreaterThan(0);
  });

  it('respects allowFontScaling flag', () => {
    const withScaling = getFontSize(14);
    const withoutScaling = getFontSize(14, false);
    expect(withScaling).toBeGreaterThan(0);
    expect(withoutScaling).toBeGreaterThan(0);
  });
});
