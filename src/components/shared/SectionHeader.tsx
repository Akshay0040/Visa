import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View, ViewStyle } from 'react-native';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import { AppColors } from '../../common/Colors';

export interface SectionHeaderProps {
  title: string;
  color?: string;
  rightAction?: {
    label: string;
    onPress: () => void;
  };
  style?: ViewStyle;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  color = AppColors.blue_004,
  rightAction,
  style,
}) => (
  <View style={[styles.container, style]}>
    <Text style={[styles.title, { color }]}>{title}</Text>
    {rightAction && (
      <TouchableOpacity activeOpacity={0.8} onPress={rightAction.onPress}>
        <Text style={styles.action}>{rightAction.label}</Text>
      </TouchableOpacity>
    )}
  </View>
);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: ScaleFont(12),
  },
  title: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(16),
    textAlign: 'left',
  },
  action: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: AppColors.blue_001,
  },
});

export default SectionHeader;
