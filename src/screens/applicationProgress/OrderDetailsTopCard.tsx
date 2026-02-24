import React from 'react';
import { Image, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { splitVisaInfo } from './utils';
import { styles } from './styles';
import { AppColors } from '../../common/Colors';

export function OrderDetailsTopCard({
  countryCode,
  destination,
  visaInfo,
  validityLabel,
}: {
  countryCode: string;
  destination: string;
  visaInfo: string;
  validityLabel: string;
}) {
  const { line1, line2 } = splitVisaInfo(visaInfo);
  return (
    <View style={styles.shadowCard}>
      <View style={styles.topCard}>
        <View style={styles.topCardInner}>
          <LinearGradient
            colors={[AppColors.blue_068, AppColors.white]}
            style={styles.topCardGradientBand}
          />
          <View style={styles.topCardHeader}>
            <View style={styles.flagTitleRow}>
              <Image
                source={{ uri: `https://flagcdn.com/w80/${countryCode}.png` }}
                style={styles.flagImageSmall}
              />
              <Text style={styles.destinationText}>{destination}</Text>
            </View>
            <View style={styles.visaMetaBlock}>
              <Text style={styles.visaMetaTextSmall}>{line1}</Text>
              {!!line2 && <Text style={styles.visaMetaTextSmall}>{line2}</Text>}
            </View>
            <View style={styles.validityPillSmall}>
              <Text style={styles.validityTextSmall}>{validityLabel}</Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}
