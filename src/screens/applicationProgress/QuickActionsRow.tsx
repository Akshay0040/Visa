import React from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import { Images } from '../../assets/images';
import { styles } from './styles';
import { t } from 'i18next';

export function QuickActionsRow({
  onPressPaymentSummary,
  onPressInsurance,
  insuranceDisabled = false,
}: {
  onPressPaymentSummary?: () => void;
  onPressInsurance?: () => void;
  insuranceDisabled?: boolean;
}) {
  return (
    <View style={styles.quickActionsRow}>
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={onPressPaymentSummary}
        style={styles.quickActionCard}
      >
        <View style={styles.quickActionIconWrap}>
          <Image source={Images.paymentSummeryIcon} style={styles.quickActionIcon} />
        </View>
        <Text style={styles.quickActionLabel}>{t('payment_summary')}</Text>
      </TouchableOpacity>
      {insuranceDisabled ? (
        <View style={[styles.quickActionCard, styles.quickActionCardDisabled]}>
          <View style={styles.quickActionInsuranceDisabledHeader}>
            <View style={[styles.quickActionIconWrap, styles.quickActionIconWrapDisabled]}>
              <Image source={Images.insuredDisabledIcon} style={styles.quickActionIconDisabled} />
            </View>
            <View style={styles.quickActionUnavailableBadge}>
              <Text style={styles.quickActionUnavailableBadgeText}>{t('unavailable')}</Text>
            </View>
          </View>
          <Text style={styles.quickActionLabelDisabled}>{t('select_insurance')}</Text>
        </View>
      ) : (
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={onPressInsurance}
          style={styles.quickActionCard}
        >
          <View style={styles.quickActionIconWrap}>
            <Image source={Images.insuredIcon} style={styles.quickActionIcon} />
          </View>
          <Text style={styles.quickActionLabel}>{t('select_insurance')}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
