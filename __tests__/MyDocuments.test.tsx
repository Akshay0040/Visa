import React from 'react';
import { render, fireEvent, act } from '@testing-library/react-native';
import MyDocuments, { CustomToggle } from '../src/components/accountscreen/MyDocuments'; // Adjust path
import { Alert } from 'react-native';
import { PixelRatio } from 'react-native';
import { getFontSize, ScaleFont } from '../src/common/ScaleFonts';

describe('ScaleFont getFontSize full branch coverage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('covers branch when allowFontScaling is true and getFontScale returns >1', () => {
    PixelRatio.getFontScale = jest.fn().mockReturnValue(1.2);
    PixelRatio.roundToNearestPixel = jest.fn(value => Math.round(value));

    const size = 10;
    const result = getFontSize(size, true);

    expect(result).toBe(Math.round(PixelRatio.roundToNearestPixel(ScaleFont(size) * 1.2)));
    expect(PixelRatio.getFontScale).toHaveBeenCalled();
  });

  it('covers branch when allowFontScaling is true and getFontScale returns 1 (edge case)', () => {
    PixelRatio.getFontScale = jest.fn().mockReturnValue(1);
    PixelRatio.roundToNearestPixel = jest.fn(value => Math.round(value));

    const size = 10;
    const result = getFontSize(size, true);

    expect(result).toBe(Math.round(PixelRatio.roundToNearestPixel(ScaleFont(size) * 1)));
    expect(PixelRatio.getFontScale).toHaveBeenCalled();
  });

  it('covers branch when allowFontScaling is false', () => {
    PixelRatio.roundToNearestPixel = jest.fn(value => Math.round(value));

    const size = 10;
    const result = getFontSize(size, false);

    expect(result).toBe(Math.round(PixelRatio.roundToNearestPixel(ScaleFont(size))));
    expect(PixelRatio.getFontScale).not.toHaveBeenCalled();
  });
});



// Mock navigation hook
const mockGoBack = jest.fn();
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    goBack: mockGoBack,
  }),
}));

// Mock translation hook with passthrough
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

// Silence and spy on Alerts
jest.spyOn(Alert, 'alert').mockImplementation(() => {});

describe('MyDocuments component', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });
  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
    jest.clearAllMocks();
  });

  it('renders header, search input, offline toggle, and documents list', () => {
    const { getByText, getByPlaceholderText, getAllByText } = render(<MyDocuments />);

    expect(getByText('my_documents')).toBeTruthy();
    expect(getByPlaceholderText('search_document_name')).toBeTruthy();
    expect(getByText('show_only_offline')).toBeTruthy();

    // Initial documents displayed
    expect(getByText('document_passport')).toBeTruthy();
    expect(getByText('document_id_1')).toBeTruthy();
    expect(getByText('document_id_2')).toBeTruthy();

    // Buttons count
    const replaceButtons = getAllByText('replace');
    const downloadButtons = getAllByText('download');
    expect(replaceButtons).toHaveLength(3);
    expect(downloadButtons).toHaveLength(3);
  });

  it('filters documents by search input correctly', () => {
    const { getByPlaceholderText, queryByText } = render(<MyDocuments />);
    const input = getByPlaceholderText('search_document_name');

    fireEvent.changeText(input, 'passport');
    expect(queryByText('document_passport')).toBeTruthy();
    expect(queryByText('document_id_1')).toBeNull();
    expect(queryByText('document_id_2')).toBeNull();

    fireEvent.changeText(input, '');
    expect(queryByText('document_passport')).toBeTruthy();
    expect(queryByText('document_id_1')).toBeTruthy();
    expect(queryByText('document_id_2')).toBeTruthy();
  });

  it('filters documents by offline toggle', () => {
    const { getByTestId, queryByText } = render(<MyDocuments />);
    const toggle = getByTestId('offline-toggle');

    // Initially showOfflineOnly = false, all docs visible
    expect(queryByText('document_passport')).toBeTruthy();

    fireEvent.press(toggle); // toggle on
    expect(queryByText('document_passport')).toBeTruthy();

    fireEvent.press(toggle); // toggle off
    expect(queryByText('document_passport')).toBeTruthy();
  });

  it('filters documents correctly when no matches occur', () => {
    const { getByPlaceholderText, getByTestId, queryByText } = render(<MyDocuments />);
    const toggle = getByTestId('offline-toggle');
    fireEvent.press(toggle); // toggle on

    const input = getByPlaceholderText('search_document_name');
    fireEvent.changeText(input, 'nomatch');

    expect(queryByText('document_passport')).toBeNull();
    expect(queryByText('document_id_1')).toBeNull();
    expect(queryByText('document_id_2')).toBeNull();
  });

  it('calls Alert on document download button press', () => {
    const { getAllByText } = render(<MyDocuments />);
    const downloadButtons = getAllByText('download');

    fireEvent.press(downloadButtons[0]);
    expect(Alert.alert).toHaveBeenCalledWith(
      'download',
      expect.stringContaining('downloading'),
      expect.any(Array),
    );
  });

  it('calls navigation.goBack on back button press', () => {
    const { getByTestId } = render(<MyDocuments />);
    const backButton = getByTestId('back-btn');

    fireEvent.press(backButton);
    expect(mockGoBack).toHaveBeenCalledTimes(1);
  });

  it('CustomToggle calls onToggle with the toggled value', () => {
    const onToggleMock = jest.fn();
    const { getByTestId } = render(<CustomToggle value={false} onToggle={onToggleMock} />);
    const toggle = getByTestId('offline-toggle');

    fireEvent.press(toggle);
    expect(onToggleMock).toHaveBeenCalledWith(true);
  });

  it('CustomToggle toggles from true to false properly', () => {
    const onToggleMock = jest.fn();
    const { getByTestId } = render(<CustomToggle value={true} onToggle={onToggleMock} />);
    fireEvent.press(getByTestId('offline-toggle'));
    expect(onToggleMock).toHaveBeenCalledWith(false);
  });

  it('renders correctly when no documents match filter', () => {
  const { getByPlaceholderText, getByTestId, queryByText } = render(<MyDocuments />);
  
  // Turn on offline toggle
  fireEvent.press(getByTestId('offline-toggle'));
  
  // Change search to non-matching string
  fireEvent.changeText(getByPlaceholderText('search_document_name'), 'nope');
  
  // Expect no document text to be present
  expect(queryByText('document_passport')).toBeNull();
  expect(queryByText('document_id_1')).toBeNull();
  expect(queryByText('document_id_2')).toBeNull();
  // Optionally, check for a “no results” UI message if implemented
});

});
