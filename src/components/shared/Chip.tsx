import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Image,
  ImageSourcePropType,
  I18nManager,
  ViewStyle,
} from 'react-native';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import { AppColors } from '../../common/Colors';

export interface ChipProps {
  label: string;
  icon?: ImageSourcePropType | { uri: string };
  onPress?: () => void;
  selected?: boolean;
  showArrow?: boolean;
  style?: ViewStyle;
}

const Chip: React.FC<ChipProps> = ({
  label,
  icon,
  onPress,
  selected = false,
  showArrow = true,
  style,
}) => (
  <TouchableOpacity
    activeOpacity={0.8}
    onPress={onPress}
    style={[
      styles.chip,
      selected && styles.chipSelected,
      style,
    ]}
  >
    <View style={styles.content}>
      {icon && (
        <Image
          source={typeof icon === 'number' ? icon : icon}
          style={styles.icon}
          resizeMode="contain"
        />
      )}
      <Text style={[styles.label, selected && styles.labelSelected]}>
        {label}
      </Text>
      {showArrow && (
        <MaterialIcons
          name="chevron-right"
          size={18}
          color={selected ? AppColors.blue_001 : AppColors.blue_004}
          style={I18nManager.isRTL ? { transform: [{ scaleX: -1 }] } : undefined}
        />
      )}
    </View>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.white,
    borderRadius: ScaleFont(20),
    paddingVertical: ScaleFont(8),
    paddingHorizontal: ScaleFont(12),
    borderWidth: 1,
    borderColor: AppColors.blue_007,
  },
  chipSelected: {
    borderColor: AppColors.blue_001,
    backgroundColor: AppColors.blue_060,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: ScaleFont(5),
  },
  icon: {
    width: ScaleFont(16),
    height: ScaleFont(16),
  },
  label: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: AppColors.blue_004,
  },
  labelSelected: {
    color: AppColors.blue_001,
  },
});

export default Chip;
