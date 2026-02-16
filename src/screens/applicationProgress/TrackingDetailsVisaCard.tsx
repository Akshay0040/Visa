import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { InfoBannerBlue } from './InfoBannerBlue';
import { styles } from './styles';

export function TrackingDetailsVisaCard({
  title = 'Tracking details',
  actionLabel = 'Track visa',
  onPressAction,
  rows,
  issuedBy,
  infoTitle,
  infoSubtitle,
}: {
  title?: string;
  actionLabel?: string;
  onPressAction?: () => void;
  rows: Array<{ label: string; value: string }>;
  issuedBy: string;
  infoTitle: string;
  infoSubtitle: string;
}) {
  return (
    <View style={styles.trackingVisaCard}>
      <View style={styles.trackingVisaCardHeader}>
        <Text style={styles.sectionCardTitle}>{title}</Text>
        <TouchableOpacity activeOpacity={0.8} onPress={onPressAction}>
          <Text style={styles.sectionCardAction}>{actionLabel}</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.trackingVisaCardDivider} />
      <View style={styles.trackingVisaCardBody}>
        {rows.map(r => (
          <View key={r.label} style={styles.trackingVisaKvRow}>
            <Text style={styles.trackingVisaKvLabel}>{r.label}</Text>
            <Text style={styles.trackingVisaKvValue}>{r.value}</Text>
          </View>
        ))}
        <View style={styles.trackingVisaIssuedBy}>
          <Text style={styles.trackingVisaIssuedByText}>{issuedBy}</Text>
        </View>
        <View style={styles.trackingVisaInfoBannerWrap}>
          <InfoBannerBlue title={infoTitle} subtitle={infoSubtitle} />
        </View>
      </View>
    </View>
  );
}
