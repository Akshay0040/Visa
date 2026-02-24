import React from 'react';
import {
  Modal,
  Pressable,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { ScaleFont } from '../../common/ScaleFonts';
import { styles } from './styles';
import { t } from 'i18next';
import { AppColors } from '../../common/Colors';

export function PaymentSummaryModal({
  visible,
  onClose,
  lineItems = [
    { label: 'Adult traveler (2)', value: '₹2600 * 2 = ₹5200' },
    { label: 'Child traveler (1)', value: '₹1600' },
    { label: 'Insurance (2)', value: '₹600 * 2 = ₹1200' },
    { label: 'Government fees', value: '₹3200' },
    { label: 'Service/platform fees', value: '₹800' },
    { label: 'Taxes (5%)', value: '₹200' },
  ],
  totalValue = '₹4200',
  onDownloadReceipt,
  noDividerBeforeIndices = [1, 4],
}: {
  visible: boolean;
  onClose: () => void;
  lineItems?: Array<{ label: string; value: string }>;
  totalValue?: string;
  onDownloadReceipt?: () => void;
  noDividerBeforeIndices?: number[];
}) {
  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onClose}>
      <View style={styles.modalRoot}>
        <Pressable style={styles.modalBackdrop} onPress={onClose} />
        <View style={styles.modalStack}>
          <View style={styles.modalCloseCircle}>
            <TouchableOpacity activeOpacity={0.8} onPress={onClose} style={styles.modalCloseButton}>
              <Icon name="close" size={ScaleFont(16)} color={AppColors.blue_003} />
            </TouchableOpacity>
          </View>
          <View style={styles.paymentSummarySheet}>
            <View style={styles.paymentSummaryContent}>
              <Text style={styles.paymentSummaryTitle}>{t('payment_summary')}</Text>
              {lineItems.map((item, idx) => (
                <React.Fragment key={idx}>
                  {idx > 0 && !(noDividerBeforeIndices ?? []).includes(idx) && (
                    <View style={styles.paymentSummaryDividerWrap}>
                      <View style={styles.paymentSummaryDottedDivider} />
                    </View>
                  )}
                  <View style={styles.paymentSummaryRow}>
                    <Text style={styles.paymentSummaryRowLabel}>{item?.label ?? ''}</Text>
                    <Text style={styles.paymentSummaryRowValue}>{item?.value ?? ''}</Text>
                  </View>
                </React.Fragment>
              ))}
              <View style={styles.paymentSummaryDividerWrap}>
                <View style={styles.paymentSummarySolidDivider} />
              </View>
              <View style={styles.paymentSummaryTotalRow}>
                <Text style={styles.paymentSummaryTotalLabel}>{t('total_text')}</Text>
                <Text style={styles.paymentSummaryTotalValue}>{totalValue}</Text>
              </View>
            </View>
            <View style={styles.paymentSummaryFooter}>
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={onDownloadReceipt ?? onClose}
                style={styles.downloadReceiptButton}
              >
                <Text style={styles.downloadReceiptButtonText}>{t('download_receipt')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}
