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

export interface ListRowProps {
  icon?: ImageSourcePropType | { uri: string };
  iconSize?: number;
  label: string;
  subtitle?: string;
  onPress?: () => void;
  showArrow?: boolean;
  rightElement?: React.ReactNode;
  style?: ViewStyle;
}

const ListRow: React.FC<ListRowProps> = ({
  icon,
  iconSize = ScaleFont(24),
  label,
  subtitle,
  onPress,
  showArrow = true,
  rightElement,
  style,
}) => (
  <TouchableOpacity
    activeOpacity={0.8}
    onPress={onPress}
    disabled={!onPress}
    style={[styles.row, style]}
  >
    <View style={styles.left}>
      {icon && (
        <Image
          source={typeof icon === 'number' ? icon : icon}
          style={[styles.icon, { width: iconSize, height: iconSize }]}
          resizeMode="contain"
        />
      )}
      <View style={styles.textContainer}>
        <Text style={styles.label} numberOfLines={1}>{label}</Text>
        {subtitle && (
          <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text>
        )}
      </View>
    </View>

    {rightElement || (showArrow && (
      <MaterialIcons
        name="chevron-right"
        size={ScaleFont(20)}
        color={AppColors.blue_004}
        style={I18nManager.isRTL ? { transform: [{ scaleX: -1 }] } : undefined}
      />
    ))}
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: ScaleFont(12),
    paddingHorizontal: ScaleFont(4),
    borderBottomWidth: 1,
    borderBottomColor: AppColors.white_002,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  icon: {
    borderRadius: ScaleFont(4),
    marginRight: ScaleFont(12),
  },
  textContainer: {
    flex: 1,
  },
  label: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(14),
    color: AppColors.blue_004,
  },
  subtitle: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: AppColors.black_005,
    marginTop: ScaleFont(2),
  },
});

export default ListRow;
