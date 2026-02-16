import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { InfoBannerBlue } from './InfoBannerBlue';
import { styles } from './styles';

export function TrackingDetailsInProgressCard({
  title = 'Tracking details',
  actionLabel = 'Track visa',
  onPressAction,
  infoTitle = 'Your application is being processed.',
  infoSubtitle = "We'll notify you of any updates.",
}: {
  title?: string;
  actionLabel?: string;
  onPressAction?: () => void;
  infoTitle?: string;
  infoSubtitle?: string;
}) {
  return (
    <View style={styles.trackingInProgressCard}>
      <View style={styles.trackingInProgressCardHeader}>
        <Text style={styles.sectionCardTitle}>{title}</Text>
        <TouchableOpacity activeOpacity={0.8} onPress={onPressAction}>
          <Text style={styles.sectionCardAction}>{actionLabel}</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.trackingInProgressCardDivider} />
      <View style={styles.trackingInProgressCardBody}>
        <InfoBannerBlue title={infoTitle} subtitle={infoSubtitle} />
      </View>
    </View>
  );
}
