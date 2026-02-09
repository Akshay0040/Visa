import React from 'react';
import { Image, Text, View } from 'react-native';
import { Images } from '../../assets/images';
import { styles } from './styles';

export function InfoBannerBlue({
  title,
  subtitle,
}: {
  title?: string;
  subtitle?: string;
}) {
  return (
    <View style={styles.blueInfoCard}>
      <Image source={Images.blueOptionErrorIcon} style={styles.blueInfoIcon} />
      <View style={styles.blueInfoTextWrap}>
        {!!title && <Text style={styles.blueInfoTitle}>{title}</Text>}
        {!!subtitle && <Text style={styles.blueInfoSubtitle}>{subtitle}</Text>}
      </View>
    </View>
  );
}
