import React from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import FastImage, { Source as FastImageSource } from '@d11/react-native-fast-image';
import LinearGradient from 'react-native-linear-gradient';
import { ScaleFont } from '../../common/ScaleFonts';
import { AppColors } from '../../common/Colors';

export interface ImageCardProps {
  image: number | FastImageSource;
  width?: number;
  height?: number;
  borderRadius?: number;
  borderWidth?: number;
  borderColor?: string;
  topLeftBadge?: React.ReactNode;
  bottomRightBadge?: React.ReactNode;
  overlay?: React.ReactNode;
  gradientColors?: string[];
  gradientLocations?: number[];
  gradientHeight?: number;
  onPress?: () => void;
  children?: React.ReactNode;
  style?: ViewStyle;
}

const ImageCard: React.FC<ImageCardProps> = ({
  image,
  width = ScaleFont(172),
  height = ScaleFont(212),
  borderRadius = 20,
  borderWidth = 4,
  borderColor = AppColors.blue_007,
  topLeftBadge,
  bottomRightBadge,
  overlay,
  gradientColors = [AppColors.black_049, AppColors.black_066, AppColors.black_066],
  gradientLocations = [0, 0.4878, 1],
  gradientHeight = 90,
  onPress,
  children,
  style,
}) => {
  const cardStyle: ViewStyle = {
    width,
    height,
    borderRadius,
    borderWidth,
    borderColor,
    overflow: 'hidden',
    shadowColor: AppColors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    backgroundColor: AppColors.white,
  };

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={!onPress}
      style={[cardStyle, style]}
    >
      <FastImage
        source={image}
        style={styles.image}
        resizeMode={FastImage.resizeMode.cover}
      />

      {topLeftBadge && (
        <View style={styles.topLeftSlot}>{topLeftBadge}</View>
      )}

      <LinearGradient
        colors={gradientColors}
        locations={gradientLocations}
        style={[styles.gradient, { height: gradientHeight }]}
      >
        {overlay && (
          <View style={styles.overlayContent}>
            {overlay}
          </View>
        )}
      </LinearGradient>

      {bottomRightBadge && (
        <View style={styles.bottomRightSlot}>{bottomRightBadge}</View>
      )}

      {children}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  image: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  topLeftSlot: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 1,
  },
  bottomRightSlot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    zIndex: 1,
  },
  gradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  overlayContent: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    padding: ScaleFont(10),
  },
});

export default ImageCard;
