import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity
} from 'react-native';
import { ScaleFont } from '../../../common/ScaleFonts';
import { Fonts } from '../../../common/Fonts';
import { useTranslation } from 'react-i18next';
import { AppColors } from '../../../common/Colors';
import DotLoader from './PaymentLoader';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigations/AppNavigator';
import { InfoIcon, LockSimpleIcon } from 'phosphor-react-native';

const PaymentStep: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList, 'PaymentScreen'>>();

  const bulletItems = [
    t('creating_secure_payment_session'),
    t('redirecting_to_payment_gateway'),
    t('no_amount_charged_yet'),
  ];

  return (
    <View style={styles.wrapper}>
      <View style={styles.scrollContent}>
        <View style={styles.headerSection}>
          <View style={styles.mainSection}>
            <View style={styles.spinnerWrap}>
              <DotLoader size={ScaleFont(48)} color={AppColors.blue_003} />
            </View>
            <Text style={styles.title}>
              {t('opening_secure_payment')}
            </Text>
            <Text style={styles.subtitle}>
              {t('connecting_payment_partner')}
            </Text>
          </View>

          <View style={styles.pill}>
            <LockSimpleIcon size={ScaleFont(12)} color={AppColors.white_004} />
            <Text style={styles.pillText}>
              {t('secure_transaction_powered_by')}{' '}
              <Text style={styles.pillBrand}>PayFort</Text>
            </Text>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>
              {t("whats_happening")}
            </Text>
            {bulletItems.map((item, idx) => (
              <View key={idx} style={styles.bulletRow}>
                <View style={styles.bulletDot} />
                <Text style={styles.bulletText}>{item}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      <View style={styles.bottomNoticeWrapper}>
        <InfoIcon size={ScaleFont(12)} color={AppColors.yellow_003} style={styles.warningIcon} />
        <View style={styles.warningTextWrap}>
          <Text style={styles.bottomTitle}>
            {t('please_do_not_close')}
          </Text>
          <Text style={styles.bottomSubtitle}>
            {t('you_will_be_redirected_shortly')}
          </Text>
        </View>
      </View>

      <View style={styles.linksRow}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() =>
            navigation.setParams({
              status: 'processing',
              successData: {
                amount: '₹4,200.00',
                date: '5th May 2026',
                time: '6:10 PM',
                transactionId: '#TXN789456123',
                paymentMethodMasked: '•••• 4532',
              },
            })
          }
        >
          <Text style={styles.linkText}>Payment Success</Text>
        </TouchableOpacity>

        <TouchableOpacity activeOpacity={0.8} onPress={() => {
          navigation.setParams({
            status: 'failed',
            failedData: {
              amount: '₹4,200.00',
              date: '5th May 2026',
              time: '6:10 PM',
              transactionId: '#TXN789456123',
              paymentMethodMasked: '•••• 4532',
              errorCode: '#ERR_CARD_DECLINED',
            },
          })
        }}>
          <Text style={styles.linkText}>Payment Failed</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default PaymentStep;

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: ScaleFont(30),
    paddingTop: ScaleFont(40),
    paddingBottom: ScaleFont(120),
  },
  headerSection: {
    flex: 1,
    justifyContent: 'center',
  },
  mainSection: {
    alignItems: 'center',
    marginBottom: ScaleFont(20),
  },
  spinnerWrap: {
    width: ScaleFont(48),
    height: ScaleFont(48),
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: ScaleFont(20),
  },
  title: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(18),
    color: AppColors.blue_003,
    marginBottom: ScaleFont(8),
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: AppColors.blue_003,
    textAlign: 'center',
    lineHeight: ScaleFont(18),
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
    marginBottom: ScaleFont(20),
    gap: ScaleFont(6),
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
  infoCard: {
    backgroundColor: AppColors.white_003,
    padding: ScaleFont(14),
    borderRadius: ScaleFont(14),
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
  bottomNoticeWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: AppColors.yellow_004,
    padding: ScaleFont(10),
    borderRadius: ScaleFont(6),
    marginHorizontal: ScaleFont(30),
    marginBottom: ScaleFont(40),
    gap: ScaleFont(6),
  },
  warningIcon: {
    marginTop: ScaleFont(3),
  },
  warningTextWrap: {
    flex: 1,
  },
  bottomTitle: {
    fontFamily: Fonts.PoppinsBold,
    fontSize: ScaleFont(12),
    color: AppColors.yellow_003,
  },
  bottomSubtitle: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: AppColors.yellow_003,
    marginTop: ScaleFont(2),
  },
  linksRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: ScaleFont(30),
    marginBottom: ScaleFont(20),
  },
  linkText: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(16),
    color: AppColors.blue_003,
    textDecorationLine: 'underline',
  },
});
