import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { ScaleFont } from '../../../common/ScaleFonts';
import { Fonts } from '../../../common/Fonts';
import { AppColors } from '../../../common/Colors';
import { Images } from '../../../assets/images';
import { InfoIcon } from 'phosphor-react-native';

export interface PaymentSuccessData {
  amount: string;
  date: string;
  time: string;
  transactionId: string;
  paymentMethodMasked: string;
}

const defaultSuccessData: PaymentSuccessData = {
  amount: '₹4,200.00',
  date: '5th May 2026',
  time: '6:10 PM',
  transactionId: '#TXN789456123',
  paymentMethodMasked: '•••• 4532',
};

export interface PaymentSuccessStepProps {
  data?: PaymentSuccessData;
  onDownloadReceipt?: () => void;
  onTrackApplication?: () => void;
}

const PaymentSuccessStep: React.FC<PaymentSuccessStepProps> = ({
  data = defaultSuccessData,
  onDownloadReceipt,
  onTrackApplication,
}) => {
  const { t } = useTranslation();

  return (
    <View style={styles.wrapper}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <View style={styles.headerSection}>
            <View style={styles.iconWrap}>
              <Image
                source={Images.paymentSuccessIcon}
                style={styles.successIcon}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.title}>
              {t('payment_successful')}
            </Text>
            <Text style={styles.subtitle}>
              {t('payment_processed_successfully')}
            </Text>
          </View>

          <View style={styles.summaryCard}>
            <Text style={styles.amount}>{data.amount}</Text>
            <View style={styles.dateTimeRow}>
              <Text style={styles.dateTimeText}>{data.date}</Text>
              <View style={styles.dot} />
              <Text style={styles.dateTimeText}>{data.time}</Text>
            </View>
            <View style={styles.detailsSection}>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>
                  {t('transaction_id')}
                </Text>
                <Text style={styles.detailValue}>{data.transactionId}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>
                  {t('payment_method')}
                </Text>
                <Text style={styles.detailValue}>
                  {data.paymentMethodMasked}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.orderBanner}>
            <InfoIcon size={ScaleFont(12)} color={AppColors.green_003} style={styles.bannerIcon} />
            <View style={styles.bannerTextWrap}>
              <Text style={styles.bannerTitle}>
                {t('order_confirmed')}
              </Text>
              <Text style={styles.bannerSubtitle}>
                {t('order_shipped_track_in_orders')}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.footerButtonsRow}>
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={onDownloadReceipt}
            style={styles.downloadReceiptButton}
          >
            <Text style={styles.downloadReceiptButtonText}>
              {t('download_receipt')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={onTrackApplication}
            style={styles.trackApplicationButton}
          >
            <Text style={styles.trackApplicationButtonText}>
              {t('track_application')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default PaymentSuccessStep;

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: AppColors.white,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: ScaleFont(30),
    paddingTop: ScaleFont(40),
    paddingBottom: ScaleFont(24),
  },
  content: {
    alignItems: 'center',
    gap: ScaleFont(30),
  },
  headerSection: {
    alignItems: 'center',
    gap: ScaleFont(14),
  },
  iconWrap: {
    width: ScaleFont(48),
    height: ScaleFont(48),
    alignItems: 'center',
    justifyContent: 'center',
  },
  successIcon: {
    width: ScaleFont(48),
    height: ScaleFont(48),
  },
  title: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(18),
    color: AppColors.green_003,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: AppColors.blue_003,
    textAlign: 'center',
    lineHeight: ScaleFont(18),
  },
  summaryCard: {
    backgroundColor: AppColors.blue_036,
    borderRadius: ScaleFont(14),
    paddingVertical: ScaleFont(20),
    paddingHorizontal: ScaleFont(14),
    width: '100%',
    gap: ScaleFont(10),
  },
  amount: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(20),
    color: AppColors.blue_001,
    textAlign: 'center',
    letterSpacing: -0.4,
  },
  dateTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: ScaleFont(6),
    marginBottom: ScaleFont(20),
  },
  dateTimeText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: AppColors.black_006,
  },
  dot: {
    width: ScaleFont(3),
    height: ScaleFont(3),
    borderRadius: ScaleFont(1.5),
    backgroundColor: AppColors.black_006,
  },
  detailsSection: {
    gap: ScaleFont(14),
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  detailLabel: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: AppColors.black_012,
    lineHeight: ScaleFont(16),
  },
  detailValue: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: AppColors.black_012,
    lineHeight: ScaleFont(16),
  },
  orderBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: AppColors.green_001,
    padding: ScaleFont(10),
    borderRadius: ScaleFont(6),
    width: '100%',
    gap: ScaleFont(6),
  },
  bannerIcon: {
    marginTop: ScaleFont(2),
  },
  bannerTextWrap: {
    flex: 1,
    gap: ScaleFont(2),
  },
  bannerTitle: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(12),
    color: AppColors.green_003,
  },
  bannerSubtitle: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: AppColors.green_003,
    lineHeight: ScaleFont(18),
  },
  footer: {
    backgroundColor: AppColors.white,
    borderTopWidth: 1,
    borderTopColor: AppColors.blue_002,
    paddingHorizontal: ScaleFont(30),
    paddingTop: ScaleFont(10),
    paddingBottom: ScaleFont(20),
  },
  footerButtonsRow: {
    flexDirection: 'row',
    gap: ScaleFont(14),
  },
  downloadReceiptButton: {
    flex: 1,
    height: ScaleFont(50),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.white,
    borderRadius: ScaleFont(10),
    borderWidth: 1,
    borderStartEndRadius: ScaleFont(10),
    borderEndEndRadius: ScaleFont(10),
    borderBottomWidth: ScaleFont(6),
    borderColor: AppColors.black_001,
  },
  downloadReceiptButtonText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(14),
    color: AppColors.blue_003,
  },
  trackApplicationButton: {
    flex: 1,
    height: ScaleFont(50),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.blue_001,
    borderRadius: ScaleFont(10),
    borderStartEndRadius: ScaleFont(10),
    borderEndEndRadius: ScaleFont(10),
    borderBottomWidth: ScaleFont(6),
    borderBottomColor: AppColors.blue_010,
  },
  trackApplicationButtonText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(14),
    color: AppColors.white,
  },
});
