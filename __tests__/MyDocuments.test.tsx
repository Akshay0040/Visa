import React from 'react';
import { render, fireEvent, act, waitFor } from '@testing-library/react-native';
import { PixelRatio, I18nManager } from 'react-native';

import { ScaleFont, getFont, getFontSize } from '../src/common/ScaleFonts';

const mockGoBack = jest.fn();
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ goBack: mockGoBack }),
}));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

jest.mock('@react-native-documents/picker', () => ({
  __esModule: true,
  pick: jest.fn(),
  types: { pdf: 'application/pdf' },
}));

jest.mock('../src/common/CommonToast', () => jest.fn(() => null));
jest.mock('../src/components/skeletons/MyDocumentsSkeleton', () => jest.fn(() => null));
jest.mock('../src/components/application/applicationComponents/DocumentInfoNote', () =>
  jest.fn(() => null),
);
jest.mock('react-native-linear-gradient', () => jest.fn(({ children }) => children));

import * as DocumentPicker from '@react-native-documents/picker';
import MyDocuments, {
  CustomToggle,
  getHeaderPaddingTop,
} from '../src/components/accountscreen/MyDocuments';

const getToastMock = () => {
  const module = require('../src/common/CommonToast');
  return (module.default || module) as jest.Mock;
};

const getSkeletonMock = () => {
  const module = require('../src/components/skeletons/MyDocumentsSkeleton');
  return (module.default || module) as jest.Mock;
};

const mockPick = DocumentPicker.pick as jest.Mock;

const advance = (ms: number) => {
  act(() => {
    jest.advanceTimersByTime(ms);
  });
};

const renderLoaded = async () => {
  const utils = render(<MyDocuments />);
  advance(1000);
  await waitFor(() => expect(utils.getByText('my_documents')).toBeTruthy());
  getToastMock().mockClear();
  return utils;
};

describe('ScaleFont helpers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('scales basic font size', () => {
    expect(ScaleFont(10)).toBeGreaterThan(0);
  });

  it('computes font without scaling', () => {
    const roundSpy = jest.spyOn(PixelRatio, 'roundToNearestPixel').mockImplementation(v => v);
    expect(getFont(10)).toBeCloseTo(ScaleFont(10));
    expect(roundSpy).toHaveBeenCalled();
    roundSpy.mockRestore();
  });

  it('honors allowFontScaling true', () => {
    jest.spyOn(PixelRatio, 'roundToNearestPixel').mockImplementation(v => v);
    jest.spyOn(PixelRatio, 'getFontScale').mockReturnValue(1.5);
    const result = getFontSize(10, true);
    expect(result).toBeCloseTo(ScaleFont(10) * 1.5);
  });

  it('skips getFontScale when allowFontScaling is false', () => {
    const roundSpy = jest.spyOn(PixelRatio, 'roundToNearestPixel').mockImplementation(v => v);
    const fontScaleSpy = jest.spyOn(PixelRatio, 'getFontScale');
    const result = getFontSize(10, false);
    expect(result).toBeCloseTo(ScaleFont(10));
    expect(fontScaleSpy).not.toHaveBeenCalled();
    roundSpy.mockRestore();
    fontScaleSpy.mockRestore();
  });

  it('defaults allowFontScaling parameter to true', () => {
    const roundSpy = jest.spyOn(PixelRatio, 'roundToNearestPixel').mockImplementation(v => v);
    const fontScaleSpy = jest.spyOn(PixelRatio, 'getFontScale').mockReturnValue(1);
    const result = getFontSize(12);
    expect(result).toBeCloseTo(ScaleFont(12));
    roundSpy.mockRestore();
    fontScaleSpy.mockRestore();
  });

  it('derives header padding per platform', () => {
    expect(getHeaderPaddingTop('ios')).toBe(ScaleFont(30));
    expect(getHeaderPaddingTop('android')).toBe(ScaleFont(40));
  });
});

describe('MyDocuments component', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
    I18nManager.isRTL = false;
    mockGoBack.mockReset();
    mockPick.mockReset();
  });

  afterEach(() => {
    act(() => {
      jest.runOnlyPendingTimers();
    });
    jest.useRealTimers();
  });

  it('shows skeleton while loading', () => {
    render(<MyDocuments />);
    expect(getSkeletonMock()).toHaveBeenCalled();
  });

  it('renders header and actions after loading', async () => {
    const { getByText, getAllByText, getByPlaceholderText } = await renderLoaded();
    expect(getByText('document_passport')).toBeTruthy();
    expect(getByPlaceholderText('search_document_name')).toBeTruthy();
    expect(getAllByText('replace')).toHaveLength(3);
    expect(getAllByText('download')).toHaveLength(3);
  });

  it('filters results by search and reset', async () => {
    const { getByPlaceholderText, queryByText } = await renderLoaded();
    const input = getByPlaceholderText('search_document_name');
    fireEvent.changeText(input, 'passport');
    expect(queryByText('document_passport')).toBeTruthy();
    expect(queryByText('document_id_1')).toBeNull();
    fireEvent.changeText(input, '');
    expect(queryByText('document_id_1')).toBeTruthy();
  });

  it('shows empty state when search has no matches', async () => {
    const { getByPlaceholderText, getByText } = await renderLoaded();
    fireEvent.changeText(getByPlaceholderText('search_document_name'), 'nomatch');
    expect(getByText('no_documents_found')).toBeTruthy();
    expect(getByText('try_adjusting_your_search')).toBeTruthy();
  });

  it('toggles offline filter', async () => {
    const { getByTestId } = await renderLoaded();
    fireEvent.press(getByTestId('offline-toggle'));
    fireEvent.press(getByTestId('offline-toggle'));
  });

const triggerReplace = async () => {
    const utils = await renderLoaded();
    const button = utils.getAllByText('replace')[0];
    fireEvent.press(button);
    await waitFor(() => expect(mockPick).toHaveBeenCalled());
    return utils;
  };

  it('handles successful replacement and toast lifecycle', async () => {
    mockPick.mockResolvedValue([
      { uri: 'file://test.pdf', type: 'application/pdf', name: 'test.pdf' },
    ]);
    await triggerReplace();
    advance(1500);
    await waitFor(() => {
      const toastMock = getToastMock();
      expect(toastMock).toHaveBeenCalled();
      const props = toastMock.mock.calls[toastMock.mock.calls.length - 1][0];
      expect(props.type).toBe('success');
      expect(props.message).toBe('document_updated');
      props.onHide?.();
    });
  });

  it('rejects unsupported formats', async () => {
    mockPick.mockResolvedValue([
      { uri: 'file://test.txt', type: 'text/plain', name: 'test.txt' },
    ]);
    await triggerReplace();
    const toastMock = getToastMock();
    const props = toastMock.mock.calls[toastMock.mock.calls.length - 1][0];
    expect(props).toEqual(
      expect.objectContaining({ type: 'error', message: 'invalid_format_message' }),
    );
  });

  it('handles files without type metadata', async () => {
    mockPick.mockResolvedValue([{ uri: 'file://test.pdf', name: 'test.pdf' }]);
    await triggerReplace();
    const toastMock = getToastMock();
    const props = toastMock.mock.calls[toastMock.mock.calls.length - 1][0];
    expect(props).toEqual(expect.objectContaining({ message: 'invalid_format_message' }));
  });

  it('returns early when no selection is made', async () => {
    mockPick.mockResolvedValue(null);
    await triggerReplace();
    const toastMock = getToastMock();
    expect(toastMock).not.toHaveBeenCalled();
  });

  it('returns early when picker yields empty array', async () => {
    mockPick.mockResolvedValue([]);
    await triggerReplace();
    const toastMock = getToastMock();
    expect(toastMock).not.toHaveBeenCalled();
  });

  it('returns early when picker yields null entry', async () => {
    mockPick.mockResolvedValue([null]);
    await triggerReplace();
    const toastMock = getToastMock();
    expect(toastMock).not.toHaveBeenCalled();
  });

  it('ignores cancelled errors', async () => {
    const error: any = new Error('cancelled');
    mockPick.mockRejectedValue(error);
    await triggerReplace();
    const toastMock = getToastMock();
    expect(toastMock).not.toHaveBeenCalled();
  });

  it('surfaces other picker failures', async () => {
    mockPick.mockRejectedValue(new Error('Failed'));
    await triggerReplace();
    const toastMock = getToastMock();
    const props = toastMock.mock.calls[toastMock.mock.calls.length - 1][0];
    expect(props).toEqual(
      expect.objectContaining({ type: 'error', message: 'failed_to_pick' }),
    );
  });

  it('handles errors without message', async () => {
    mockPick.mockRejectedValue({ code: 'ERROR' });
    await triggerReplace();
    const toastMock = getToastMock();
    const props = toastMock.mock.calls[toastMock.mock.calls.length - 1][0];
    expect(props).toEqual(expect.objectContaining({ message: 'failed_to_pick' }));
  });

  it('navigates back when header button pressed', async () => {
    const { getByTestId } = await renderLoaded();
    fireEvent.press(getByTestId('back-btn'));
    expect(mockGoBack).toHaveBeenCalled();
  });

  it('renders synced label and last updated text', async () => {
    const { getAllByText } = await renderLoaded();
    expect(getAllByText('synced_for_offline')).toHaveLength(3);
    expect(getAllByText(/last_updated/)).toHaveLength(3);
  });

  it('mirrors back icon when RTL is enabled', async () => {
    I18nManager.isRTL = true;
    const { getByTestId } = await renderLoaded();
    const icon = getByTestId('back-icon');
    expect(JSON.stringify(icon.props.style)).toContain('scaleX');
    I18nManager.isRTL = false;
  });

  it('cleans up timer on unmount', () => {
    const { unmount } = render(<MyDocuments />);
    unmount();
    advance(2000);
  });
});

describe('CustomToggle component', () => {
  it('toggles values correctly', () => {
    const onToggle = jest.fn();
    const { getByTestId } = render(<CustomToggle value={false} onToggle={onToggle} />);
    fireEvent.press(getByTestId('offline-toggle'));
    expect(onToggle).toHaveBeenCalledWith(true);
  });

  it('handles RTL transforms', () => {
    I18nManager.isRTL = true;
    const { getByTestId, rerender } = render(
      <CustomToggle value={false} onToggle={jest.fn()} />,
    );
    const styles = getByTestId('offline-toggle').props.style;
    expect(JSON.stringify(styles)).toContain('scaleX');
    I18nManager.isRTL = false;
    rerender(<CustomToggle value={false} onToggle={jest.fn()} />);
  });
});
