import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { styles } from './styles';
import { t } from 'i18next';

export type InsuranceDetailsRow = {
  label: string;
  value: string;
  /** When true, value is shown in green (e.g. Status: Completed) */
  isStatus?: boolean;
};

export function InsuranceDetailsCard({
  title = t('insurance_details'),
  actionLabel = t('download'),
  onPressAction,
  rows,
}: {
  title?: string;
  actionLabel?: string;
  onPressAction?: () => void;
  rows: InsuranceDetailsRow[];
}) {
  return (
    <View style={styles.sectionCard}>
      <View style={styles.insuranceDetailsCardHeader}>
        <Text style={styles.sectionCardTitle}>{title}</Text>
        <TouchableOpacity activeOpacity={0.8} onPress={onPressAction}>
          <Text style={styles.sectionCardAction}>{actionLabel}</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.insuranceDetailsCardDivider} />
      <View style={styles.insuranceDetailsCardBody}>
        {rows.map((r, idx) => (
          <View key={r.label + idx} style={styles.insuranceDetailsKvRow}>
            <Text style={styles.trackingVisaKvLabel}>{r?.label ?? ''}</Text>
            <Text
              style={[
                styles.trackingVisaKvValue,
                r.isStatus && styles.insuranceDetailsStatusValue,
              ]}
            >
              {r.value}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
