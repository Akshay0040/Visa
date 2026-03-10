import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { ScaleFont } from '../../../common/ScaleFonts';
import { Fonts } from '../../../common/Fonts';
import { AppColors } from '../../../common/Colors';
import { Images } from '../../../assets/images';
import { InfoIcon, LockSimpleIcon } from 'phosphor-react-native';

export interface PaymentPrecessingData {
  amount: string;
  date: string;
  time: string;
}

const defaultSuccessData: PaymentPrecessingData = {
  amount: '₹4,200.00',
  date: '5th May 2026',
  time: '6:10 PM',
};

export type ProcessingStepIndex = 1 | 2 | 3;

export interface PaymentPrecessingStepProps {
  data?: PaymentPrecessingData;
  activeProcessingStep?: ProcessingStepIndex;
}

const PaymentPrecessingStep: React.FC<PaymentPrecessingStepProps> = ({
  data = defaultSuccessData,
  activeProcessingStep = 2,
}) => {
  const { t } = useTranslation();
  const step1Done = activeProcessingStep >= 1;
  const step2Done = activeProcessingStep >= 2;
  const step2Active = activeProcessingStep === 2;
  const step3Active = activeProcessingStep === 3;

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
                source={Images.paymentProcessingIcon}
                style={styles.successIcon}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.title}>
              {t('verifying_payment')}
            </Text>
            <Text style={styles.subtitle}>
              {t('please_wait_while_we_securely_process_your_payment')}
            </Text>
          </View>

          <View style={styles.summaryCard}>
            <Text style={styles.amount}>{data.amount}</Text>
            <View style={styles.dateTimeRow}>
              <Text style={styles.dateTimeText}>{data.date}</Text>
              <View style={styles.dot} />
              <Text style={styles.dateTimeText}>{data.time}</Text>
            </View>
          </View>
        </View>
        <View style={styles.pill}>
          <LockSimpleIcon size={ScaleFont(12)} color={AppColors.white_004} />
          <Text style={styles.pillText}>
            {t('encrypted_secure_transaction')}
          </Text>
        </View>
        <View style={styles.processingStepsCard}>
          <View style={styles.processingStepRow}>
            <View style={styles.stepIndicatorWrap}>
              {step1Done ? (
                <Image
                  source={Images.paymentSuccessIcon}
                  style={styles.stepIconCheck}
                  resizeMode="contain"
                />
              ) : null}
            </View>
            <View style={styles.stepTextBlock}>
              <Text style={styles.stepTitle}>
                {t('card_details_verified')}
              </Text>
              <Text style={styles.stepSubtitle}>
                {t('your_payment_information_is_secure')}
              </Text>
            </View>
          </View>

          <View style={styles.connectorWrap}>
            <View style={[styles.connectorLine, step2Active && styles.connectorLineActive]} />
          </View>
          <View style={styles.processingStepRow}>
            <View style={styles.stepIndicatorWrap}>
              {step2Done ? (
                <Image
                  source={Images.verifypaymentInProgressIcon}
                  style={styles.stepIconCheck}
                  resizeMode="contain"
                />
              ) : (
                <Image
                  source={Images.verifyPaymentTodoIcon}
                  style={styles.stepIconCheck}
                  resizeMode="contain"
                />
              )}
            </View>
            <View style={styles.stepTextBlock}>
              <Text style={styles.stepTitle}>
                {t('authenticating_payment')}
              </Text>
              <Text style={styles.stepSubtitle}>
                {t('connecting_to_payment_gateway')}
              </Text>
            </View>
          </View>

          <View style={styles.connectorWrap}>
            <View style={[styles.connectorLine, step3Active && styles.connectorLineActive]} />
          </View>
          <View style={styles.processingStepRow}>
            <View style={styles.stepIndicatorWrap}>
              <Image
                source={Images.verifyPaymentTodoIcon}
                style={styles.stepIconCheck}
                resizeMode="contain"
              />
            </View>
            <View style={styles.stepTextBlock}>
              <Text style={styles.stepTitle}>
                {t('confirming_transaction')}
              </Text>
              <Text style={styles.stepSubtitle}>
                {t('almost_there')}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.orderBanner}>
          <InfoIcon size={ScaleFont(12)} color={AppColors.black_011} style={styles.bannerIcon} />
          <View style={styles.bannerTextWrap}>
            <Text style={styles.bannerSubtitle}>
              {t('please_do_not_close_this_window_or_press_back_button_while_we_process_your_payment')}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

export default PaymentPrecessingStep;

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
    color: AppColors.orange_002,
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
    paddingBottom: -ScaleFont(15),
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
    backgroundColor: AppColors.black_003,
    padding: ScaleFont(10),
    borderRadius: ScaleFont(6),
    width: '100%',
    gap: ScaleFont(6),
  },
  bannerIcon: {
    marginTop: ScaleFont(3),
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
    color: AppColors.black_011,
    lineHeight: ScaleFont(18),
  },
  footer: {
    backgroundColor: AppColors.white,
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
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.white_025,
    paddingVertical: ScaleFont(6),
    paddingHorizontal: ScaleFont(10),
    borderRadius: ScaleFont(100),
    alignSelf: 'center',
    marginTop: ScaleFont(15),
    marginBottom: ScaleFont(20),
    gap: ScaleFont(6),
  },
  processingStepsCard: {
    backgroundColor: '#F8F8F8',
    borderRadius: ScaleFont(14),
    padding: ScaleFont(14),
    width: '100%',
  },
  processingStepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: ScaleFont(10),
    marginBottom: ScaleFont(4),
  },
  stepIndicatorWrap: {
    width: ScaleFont(14),
    height: ScaleFont(14),
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: ScaleFont(2),
  },
  stepIconCheck: {
    width: ScaleFont(14),
    height: ScaleFont(14),
    marginTop: ScaleFont(3),
  },
  stepTextBlock: {
    flex: 1,
    gap: ScaleFont(6),
    minWidth: 0,
  },
  stepTitle: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: AppColors.black_012,
    lineHeight: ScaleFont(18),
  },
  stepSubtitle: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: AppColors.black_015,
    lineHeight: ScaleFont(18),
  },
  connectorWrap: {
    width: ScaleFont(14),
    height: ScaleFont(20),
    alignItems: 'center',
    justifyContent: 'center',
  },
  connectorLine: {
    width: ScaleFont(2),
    height: ScaleFont(44),
    backgroundColor: AppColors.black_005,
    borderRadius: 1,
    marginBottom: ScaleFont(25),
  },
  connectorLineActive: {
    backgroundColor: AppColors.orange_002,
  },
  stepCircle: {
    width: ScaleFont(14),
    height: ScaleFont(14),
    borderRadius: ScaleFont(7),
    borderWidth: 2,
    borderColor: AppColors.black_071,
    backgroundColor: AppColors.white_025,
  },
  stepCircleActive: {
    backgroundColor: AppColors.orange_001,
    borderColor: AppColors.orange_002,
    borderWidth: 2,
  },
  lockIcon: {
    width: ScaleFont(10),
    height: ScaleFont(10),
    marginRight: ScaleFont(6),
  },
  pillText: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(10),
    color: AppColors.white_004,
  },
  pillBrand: {
    fontFamily: Fonts.PoppinsBold,
    color: AppColors.black_004,
    fontSize: ScaleFont(10),
  },
});
