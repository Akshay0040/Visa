import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import { AppColors } from '../../common/Colors';

export type BadgeVariant = 'visa' | 'duration' | 'status';
export type StatusType = 'processing' | 'approved' | 'rejected' | 'draft' | 'action-required';

export interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  status?: StatusType;
  style?: ViewStyle;
}

const STATUS_COLORS: Record<StatusType, { bg: string; text: string }> = {
  processing: { bg: AppColors.blue_060, text: AppColors.blue_001 },
  approved: { bg: '#E6F9ED', text: '#0F7B3F' },
  rejected: { bg: '#FDECEC', text: '#D92D20' },
  draft: { bg: AppColors.white_005, text: AppColors.black },
  'action-required': { bg: '#FFF3E0', text: '#E65100' },
};

const Badge: React.FC<BadgeProps> = ({
  label,
  variant = 'visa',
  status,
  style,
}) => {
  if (variant === 'visa') {
    return (
      <View style={[styles.visaBadge, style]}>
        <Text style={styles.visaText}>{label}</Text>
      </View>
    );
  }

  if (variant === 'duration') {
    return (
      <View style={[styles.durationBadge, style]}>
        <Text style={styles.durationText}>{label}</Text>
      </View>
    );
  }

  // status variant
  const colors = STATUS_COLORS[status || 'draft'];
  return (
    <View style={[styles.statusBadge, { backgroundColor: colors.bg }, style]}>
      <Text style={[styles.statusText, { color: colors.text }]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  visaBadge: {
    paddingLeft: ScaleFont(14),
    paddingRight: ScaleFont(6),
    paddingVertical: ScaleFont(6),
    backgroundColor: AppColors.white_034,
    borderTopLeftRadius: 20,
    borderBottomRightRadius: 9,
  },
  visaText: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(10),
    color: AppColors.blue_005,
  },
  durationBadge: {
    backgroundColor: AppColors.white_046,
    paddingLeft: ScaleFont(10),
    paddingRight: ScaleFont(6),
    paddingVertical: ScaleFont(6),
    borderTopLeftRadius: 20,
    borderBottomLeftRadius: 20,
  },
  durationText: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(10),
    color: AppColors.white,
  },
  statusBadge: {
    paddingHorizontal: ScaleFont(10),
    paddingVertical: ScaleFont(4),
    borderRadius: ScaleFont(12),
  },
  statusText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(10),
  },
});

export default Badge;
