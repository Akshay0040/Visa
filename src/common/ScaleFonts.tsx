import { Dimensions, PixelRatio } from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const guidelineBaseWidth = 375; // reference design width (e.g., iPhone 11 Pro)

export const ScaleFont = (size: number) => {
  const scale = SCREEN_WIDTH / guidelineBaseWidth;
  return size * scale;
};

export const getFont = (size: number) => {
  const newSize = ScaleFont(size);
  return Math.round(PixelRatio.roundToNearestPixel(newSize));
};

export const getFontSize = (size: number, allowFontScaling = true) => {
  const newSize = ScaleFont(size);
  const finalSize = allowFontScaling ? newSize * PixelRatio.getFontScale() : newSize;
  return Math.round(PixelRatio.roundToNearestPixel(finalSize));
};

