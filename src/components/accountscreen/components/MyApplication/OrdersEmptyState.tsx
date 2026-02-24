import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  type ImageSourcePropType,
  type ViewStyle,
} from 'react-native';
import { ScaleFont } from '../../../../common/ScaleFonts';
import { Fonts } from '../../../../common/Fonts';
import { Images } from '../../../../assets/images';
import { AppColors } from '../../../../common/Colors';

type Props = {
  iconSource?: ImageSourcePropType;
  containerStyle?: ViewStyle;
  iconWrapperStyle?: ViewStyle;
  title: string;
  subtitle: string;
  ctaLabel: string;
  onPressCta?: () => void;
};

const OrdersEmptyState: React.FC<Props> = ({
  iconSource,
  containerStyle,
  iconWrapperStyle,
  title,
  subtitle,
  ctaLabel,
  onPressCta,
}) => {
  return (
    <View style={[styles.container, containerStyle]}>
      <View style={[styles.iconWrapper, iconWrapperStyle]}>
        <Image
          source={iconSource ?? Images.noOrdersFoundIcon}
          style={styles.icon}
        />
      </View>

      <View style={styles.textWrap}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>

      <TouchableOpacity
        activeOpacity={0.85}
        onPress={onPressCta}
        style={styles.cta}
      >
        <Text style={styles.ctaText}>{ctaLabel}</Text>
      </TouchableOpacity>
    </View>
  );
};

export default OrdersEmptyState;

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
    gap: ScaleFont(20),
    paddingTop: ScaleFont(50),
    paddingBottom: ScaleFont(30),
  },
  icon: {
    width: ScaleFont(38),
    height: ScaleFont(38),
    resizeMode: 'contain',
  },
  iconWrapper: {
    width: ScaleFont(100),
    height: ScaleFont(100),
    borderRadius: ScaleFont(50),
    backgroundColor: AppColors.blue_020,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: {
    width: '100%',
    alignItems: 'center',
    gap: ScaleFont(12),
    paddingHorizontal: ScaleFont(28),
  },
  title: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(20),
    color: AppColors.blue_003,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: AppColors.blue_003,
    textAlign: 'center',
    lineHeight: ScaleFont(16),
  },
  cta: {
    height: ScaleFont(50),
    width: ScaleFont(315),
    borderRadius: ScaleFont(10),
    backgroundColor: AppColors.blue_001,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: ScaleFont(16),
    borderBottomWidth: ScaleFont(4),
    borderBottomColor: AppColors.black_055,
  },
  ctaText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(14),
    color: AppColors.white,
    textAlign: 'center',
  },
});

