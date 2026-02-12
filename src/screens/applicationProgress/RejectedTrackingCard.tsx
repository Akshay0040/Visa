import React from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import { Images } from '../../assets/images';
import { styles } from './styles';
import { t } from 'i18next';

export function RejectedTrackingCard({
  title = 'Tracking details',
  actionLabel = 'Track visa',
  onPressAction,
  reasonTitle = 'Reason',
  reasonDescription,
  refundTitle = t('refund_information'),
  refundSubtitle = t('refund_information_subtitle', { days: 7 }),
}: {
  title?: string;
  actionLabel?: string;
  onPressAction?: () => void;
  reasonTitle?: string;
  reasonDescription: string;
  refundTitle?: string;
  refundSubtitle?: string;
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
        <View style={styles.rejectedRefundBanner}>
          <Image source={Images.blueOptionErrorIcon} style={styles.rejectedRefundIcon} />
          <View style={styles.rejectedRefundTextWrap}>
            <Text style={styles.rejectedRefundTitle}>{refundTitle}</Text>
            <Text style={styles.rejectedRefundSubtitle}>{refundSubtitle}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}
