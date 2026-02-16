import React from 'react';
import { Image, Text, View } from 'react-native';
import { Images } from '../../assets/images';
import { styles } from './styles';
import { t } from 'i18next';

export function CongratulationsBanner() {
  return (
    <View style={styles.congratulationsBanner}>
      <View style={styles.congratulationsBannerIconCircle}>
        <Image source={Images.visaSuccessIcon} style={styles.congratulationsBannerIcon} />
      </View>
      <View style={styles.congratulationsBannerTextWrap}>
        <Text style={styles.congratulationsBannerTitle}>{t('congratulations')}</Text>
        <Text style={styles.congratulationsBannerSubtitle}>
          {t('your_visa_is_approved_and_ready_for_download')}
        </Text>
      </View>
    </View>
  );
}
