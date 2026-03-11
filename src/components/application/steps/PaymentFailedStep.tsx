import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  Linking,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { ScaleFont } from '../../../common/ScaleFonts';
import { Fonts } from '../../../common/Fonts';
import { AppColors } from '../../../common/Colors';
import { Images } from '../../../assets/images';
import { InfoIcon } from 'phosphor-react-native';

export interface PaymentFailedData {
  amount: string;
  date: string;
  time: string;
  transactionId: string;
  paymentMethodMasked: string;
  errorCode: string;
}

const defaultFailedData: PaymentFailedData = {
  amount: '₹4,200.00',
  date: '5th May 2026',
  time: '6:10 PM',
  transactionId: '#TXN789456123',
  paymentMethodMasked: '•••• 4532',
  errorCode: '#ERR_CARD_DECLINED',
};

export interface PaymentFailedStepProps {
  data?: PaymentFailedData;
}

function toWhatsAppNumber(phone: string): string {
  return phone.replace(/\D/g, '');
}

const PaymentFailedStep: React.FC<PaymentFailedStepProps> = ({
  data = defaultFailedData,
}) => {
  const { t } = useTranslation();

  const bulletItems = [
    t('check_your_card_details_and_try_again'),
    t('try_another_card_or_payment_method'),
    t('contact_your_bank_if_the_issue_persists'),
  ];

  const handleContactSupport = () => {
    const raw = '+918000123456';
      const num = raw?.startsWith('+') ? raw?.slice(1).replace(/\D/g, '') : toWhatsAppNumber(raw ?? '');
      if (num) Linking.openURL(`https://wa.me/${num}`).catch(() => {});
      return;
  };

  const handleTryAgain = () => {
    /**TODO: Implement try again logic */
  };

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
                source={Images.paymentFailedIcon}
                style={styles.successIcon}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.title}>
              {t('payment_failed')}
            </Text>
            <Text style={styles.subtitle}>
              {t('payment_failed_subtitle')}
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
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>
                  {t('error_code')}
                </Text>
                <Text style={styles.detailValue}>
                  {data.errorCode}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.orderBanner}>
            <InfoIcon size={ScaleFont(12)} color={AppColors.red_002} style={styles.bannerIcon} />
            <View style={styles.bannerTextWrap}>
              <Text style={styles.bannerTitle}>
                {t('payment_declined')}
              </Text>
              <Text style={styles.bannerSubtitle}>
                {t('payment_declined_subtitle')}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>
              {t("what_you_can_do")}
            </Text>
            {bulletItems.map((item, idx) => (
              <View key={idx} style={styles.bulletRow}>
                <View style={styles.bulletDot} />
                <Text style={styles.bulletText}>{item}</Text>
              </View>
            ))}
          </View>
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.footerButtonsRow}>
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={handleContactSupport}
            style={styles.downloadReceiptButton}
          >
            <Text style={styles.downloadReceiptButtonText}>
              {t('contact_support')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={handleTryAgain}
            style={styles.trackApplicationButton}
          >
            <Text style={styles.trackApplicationButtonText}>
              {t('try_again')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default PaymentFailedStep;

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
    color: AppColors.red_002,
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
    backgroundColor: AppColors.red_001,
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
    color: AppColors.red_002,
  },
  bannerSubtitle: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: AppColors.red_002,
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
  infoCard: {
    backgroundColor: AppColors.white_003,
    padding: ScaleFont(14),
    borderRadius: ScaleFont(14),
    marginTop: ScaleFont(20),
  },
  infoTitle: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: AppColors.black_070,
    marginBottom: ScaleFont(8),
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: ScaleFont(6),
  },
  bulletDot: {
    width: ScaleFont(6),
    height: ScaleFont(6),
    borderRadius: ScaleFont(3),
    backgroundColor: AppColors.black_005,
    marginRight: ScaleFont(6),
  },
  bulletText: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: AppColors.black_070,
    flex: 1,
  },
});
