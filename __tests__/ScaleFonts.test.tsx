import { ScaleFont, getFont, getFontSize } from '../src/common/ScaleFonts';
import { PixelRatio } from 'react-native';

// Mock dimensions and pixel ratio
jest.mock('react-native', () => ({
  Dimensions: {
    get: () => ({ width: 375 }), // base width so scale = 1
  },
  PixelRatio: {
    roundToNearestPixel: jest.fn(value => Math.round(value)),
    getFontScale: jest.fn(() => 1.2),
  },
}));

describe('ScaleFonts utilities', () => {
  test('ScaleFont should scale based on device width', () => {
    const result = ScaleFont(16);
    expect(result).toBe(16); // since width=375 & baseWidth=375, scale=1
  });

  test('getFont should round font size correctly', () => {
    const result = getFont(20);
    expect(PixelRatio.roundToNearestPixel).toHaveBeenCalled();
    expect(result).toBe(20);
  });

  test('getFontSize should apply font scaling when allowed', () => {
    const result = getFontSize(10, true);
    // newSize = 10 * 1 = 10
    // finalSize = 10 * 1.2 = 12
    expect(result).toBe(12);
  });

  test('getFontSize should ignore font scaling when allowFontScaling=false', () => {
    const result = getFontSize(10, false);
    expect(result).toBe(10);
  });

  test('getFontSize should round scaled font size', () => {
    const roundToNearestPixelMock =
      PixelRatio.roundToNearestPixel as jest.MockedFunction<
        typeof PixelRatio.roundToNearestPixel
      >;
    roundToNearestPixelMock.mockImplementation((v: number) => Math.round(v));
    const result = getFontSize(10, true);
    // 10 * 1.2 = 12 → roundToNearestPixel should round it
    expect(result).toBe(12);
  });

  test('getFontSize should round non-scaled font size', () => {
    const roundToNearestPixelMock =
      PixelRatio.roundToNearestPixel as jest.MockedFunction<
        typeof PixelRatio.roundToNearestPixel
      >;
    roundToNearestPixelMock.mockImplementation((v: number) => Math.round(v));
    const result = getFontSize(10, false);
    // 10 → round remains 10
    expect(result).toBe(10);
  });

  test('getFontSize uses default allowFontScaling=true when second param is omitted', () => {
    const result = getFontSize(10); // default allowFontScaling=true
    expect(result).toBe(12); // 10 * 1.2
  });
});
