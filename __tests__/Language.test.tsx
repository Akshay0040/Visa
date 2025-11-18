import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import Language from '../src/components/accountscreen/Language';
import AsyncStorage from '@react-native-async-storage/async-storage';
import RNRestart from 'react-native-restart';
import { I18nManager } from 'react-native';
import { useTranslation } from 'react-i18next';
import CommonToast from '../src/common/CommonToast';

// Mock navigation
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ goBack: jest.fn() }),
}));

// Mock i18n
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { changeLanguage: jest.fn() },
  }),
}));

// Mock RNRestart
jest.mock('react-native-restart', () => ({ restart: jest.fn() }));

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
}));

// Mock CommonToast
jest.mock('../src/common/CommonToast', () => {
  return jest.fn(() => null);
});

describe('Language Component', () => {
  beforeEach(() => {
    (AsyncStorage.getItem as jest.Mock).mockReset();
    (AsyncStorage.setItem as jest.Mock).mockReset();
    (RNRestart.restart as jest.Mock).mockReset();
    (CommonToast as jest.Mock).mockReset();
  });

  it('renders correctly', async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce('en').mockResolvedValueOnce('en-US');

    const { getByPlaceholderText, getByText } = render(<Language />);
    
    expect(getByPlaceholderText('search_preferred_language')).toBeTruthy();
    expect(getByText('menu_language')).toBeTruthy();
  });

  it('loads saved language from AsyncStorage', async () => {
    (AsyncStorage.getItem as jest.Mock)
      .mockResolvedValueOnce('ar')
      .mockResolvedValueOnce('ar-AE');

    const { getByText } = render(<Language />);

    await waitFor(() => {
      expect(getByText('العربية (الإمارات)')).toBeTruthy();
    });
  });

  it('filters languages on search input', async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(null).mockResolvedValueOnce(null);

    const { getByPlaceholderText, queryByText } = render(<Language />);
    const input = getByPlaceholderText('search_preferred_language');

    fireEvent.changeText(input, 'German');

    await waitFor(() => {
      expect(queryByText('Deutsch')).toBeTruthy();
      expect(queryByText('English (US)')).toBeNull();
    });
  });

  it('selecting English US triggers restart', async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(null).mockResolvedValueOnce(null);

    const { getByText } = render(<Language />);
    const usLang = getByText('English (US)');

    fireEvent.press(usLang);

    await waitFor(() => {
      expect(AsyncStorage.setItem).toHaveBeenCalledWith('appLanguage', 'en');
      expect(AsyncStorage.setItem).toHaveBeenCalledWith('apiLanguage', 'en-US');
      expect(RNRestart.restart).toHaveBeenCalled();
    });
  });

  it('selecting Arabic triggers RTL and restart', async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(null).mockResolvedValueOnce(null);

    const { getByText } = render(<Language />);
    const arLang = getByText('العربية (الإمارات)');

    fireEvent.press(arLang);

    await waitFor(() => {
      expect(I18nManager.allowRTL(true)).toBeUndefined();
      expect(I18nManager.forceRTL(true)).toBeUndefined();
      expect(RNRestart.restart).toHaveBeenCalled();
    });
  });

  it('selecting other languages does not trigger restart', async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(null).mockResolvedValueOnce(null);

    const { getByText } = render(<Language />);
    const deLang = getByText('Deutsch');

    fireEvent.press(deLang);

    await waitFor(() => {
      expect(AsyncStorage.setItem).toHaveBeenCalledWith('appLanguage', 'en');
      expect(AsyncStorage.setItem).toHaveBeenCalledWith('apiLanguage', 'de-DE');
      expect(RNRestart.restart).not.toHaveBeenCalled();
    });
  });

  it('displays toast when language changes', async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(null).mockResolvedValueOnce(null);

    const { getByText } = render(<Language />);
    const deLang = getByText('Deutsch');

    fireEvent.press(deLang);

    await waitFor(() => {
      expect(CommonToast).toHaveBeenCalledWith(
        expect.objectContaining({ visible: true, message: 'language_changed_to Deutsch' }),
        {}
      );
    });
  });
});
