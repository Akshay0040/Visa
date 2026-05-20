import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import {
  AirplaneTakeoffIcon,
  DotsNineIcon,
  FileTextIcon,
  GlobeIcon,
  IdentificationCardIcon,
  StampIcon,
} from 'phosphor-react-native';
import { useTranslation } from 'react-i18next';
import { AppColors } from '../../common/Colors';
import { Fonts } from '../../common/Fonts';
import { ScaleFont } from '../../common/ScaleFonts';
import type { VisaTypeConfig, VisaTypeKey } from './visaTypes';

export interface VisaTypeTileProps {
  config?: VisaTypeConfig;
  isMore?: boolean;
  onPress?: () => void;
  style?: ViewStyle;
}

const TILE_SIZE = ScaleFont(48);
const ICON_SIZE = ScaleFont(20);

const renderIcon = (key: VisaTypeKey | 'more', tint: string) => {
  switch (key) {
    case 'all':
      return <GlobeIcon size={ICON_SIZE} color={tint} weight="regular" />;
    case 'visa_free':
      return <IdentificationCardIcon size={ICON_SIZE} color={tint} weight="fill" />;
    case 'on_arrival':
      return <AirplaneTakeoffIcon size={ICON_SIZE} color={tint} weight="fill" />;
    case 'sticker_visa':
      return <StampIcon size={ICON_SIZE} color={tint} weight="fill" />;
    case 'e_visa':
      return <FileTextIcon size={ICON_SIZE} color={tint} weight="fill" />;
    case 'more':
      return <DotsNineIcon size={ICON_SIZE} color={tint} weight="bold" />;
    default:
      return null;
  }
};

const VisaTypeTile: React.FC<VisaTypeTileProps> = ({
  config,
  isMore,
  onPress,
  style,
}) => {
  const { t } = useTranslation();

  const bg = isMore ? AppColors.white_047 : config!.bg;
  const border = isMore ? AppColors.white_005 : config!.border;
  const tint = isMore ? AppColors.black_009 : config!.iconTint;
  const key: VisaTypeKey | 'more' = isMore ? 'more' : config!.key;
  const labelKey = isMore ? 'more' : config!.labelKey;
  const defaultLabel = isMore ? 'More' : config!.defaultLabel;

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={[styles.container, style]}
    >
      <View
        style={[styles.tile, { backgroundColor: bg, borderColor: border }]}
      >
        {renderIcon(key, tint)}
      </View>
      <Text style={styles.label}>
        {t(labelKey, { defaultValue: defaultLabel })}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: ScaleFont(8),
    width: ScaleFont(66),
  },
  tile: {
    width: TILE_SIZE,
    height: TILE_SIZE,
    borderRadius: ScaleFont(16),
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    width: ICON_SIZE,
    height: ICON_SIZE,
  },
  label: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(11),
    color: AppColors.blue_003,
    textAlign: 'center',
    width: ScaleFont(76),
  },
});

export default VisaTypeTile;
