import React from 'react';
import { DimensionValue, View, ViewStyle } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { ScaleFont } from '../../common/ScaleFonts';
import { AppColors } from '../../common/Colors';

export interface SkeletonBoxProps {
  width: number;
  height: number;
  borderRadius?: number;
  speed?: number;
  fullWidth?: boolean;
  style?: ViewStyle;
}

const SkeletonBox: React.FC<SkeletonBoxProps> = ({
  width,
  height,
  borderRadius = ScaleFont(8),
  speed = 1200,
  fullWidth = false,
  style,
}) => (
  <SkeletonPlaceholder
    borderRadius={borderRadius}
    backgroundColor={AppColors.blue_047}
    highlightColor={AppColors.blue_048}
    speed={speed}
  >
    <View
      style={[
        {
          width: fullWidth ? ('100%' as DimensionValue) : ScaleFont(width),
          height: ScaleFont(height),
          borderRadius,
        },
        style,
      ]}
    />
  </SkeletonPlaceholder>
);

export default SkeletonBox;
