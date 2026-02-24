import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { ScaleFont } from '../../../common/ScaleFonts';
import { Fonts } from '../../../common/Fonts';
import { Images } from '../../../assets/images';
import type { InsuranceOption } from '../../../screens/applicationProgress/types';
import { InsuranceOptionsList } from '../../../screens/applicationProgress/InsuranceOptionsList';
import { t } from 'i18next';
import { AppColors } from '../../../common/Colors';

type Props = {
  travelerName?: string;
  selectedId: string | null;
  onSelect: (id: string) => void;
};

const InsuranceStep: React.FC<Props> = ({ travelerName, selectedId, onSelect }) => {
  const options = useMemo<InsuranceOption[]>(
    () => [
      { id: 'opt-1', title: 'Insurance type', price: '₹1200 per person' },
      { id: 'opt-2', title: 'Insurance type', price: '₹1200 per person', recommended: true, defaultSelected: false },
      { id: 'opt-3', title: 'Insurance type', price: '₹1200 per person' },
      { id: 'opt-4', title: 'Insurance type', price: '₹1200 per person' },
      { id: 'opt-5', title: 'Insurance type', price: '₹1200 per person' },
    ],
    [],
  );

  return (
    <View style={styles.container}>

      <View style={styles.banner}>
        <Text style={styles.bannerText}>
          {t('insurance_helps_manage_risk_cover_unexpected_costs_keep_you_secure')}
        </Text>
        <Image source={Images.companyLogoIcon} style={styles.companyLogoImage} />
      </View>

      <InsuranceOptionsList
        variant="screen"
        options={options}
        selectedId={selectedId}
        onSelect={onSelect}
      />

      <View style={styles.bottomSpacer} />
    </View>
  );
};

export default InsuranceStep;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: ScaleFont(30),
    paddingTop: ScaleFont(10),
    paddingBottom: ScaleFont(10),
  },
  titleRow: {
    gap: ScaleFont(8),
    marginBottom: ScaleFont(14),
  },
  title: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(14),
    color: AppColors.blue_003,
  },
  travelerPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(6),
    backgroundColor: AppColors.blue_002,
    paddingHorizontal: ScaleFont(8),
    paddingVertical: ScaleFont(2),
    borderRadius: ScaleFont(6),
  },
  travelerIcon: {
    width: ScaleFont(10),
    height: ScaleFont(10),
    resizeMode: 'contain',
    tintColor: AppColors.blue_003,
  },
  travelerText: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: AppColors.blue_003,
  },
  banner: {
    backgroundColor: AppColors.blue_002,
    borderRadius: ScaleFont(12),
    padding: ScaleFont(10),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: ScaleFont(10),
    marginBottom: ScaleFont(14),
  },
  bannerText: {
    flex: 1,
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: AppColors.black_012,
  },
  companyLogoText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(10),
    color: AppColors.yellow_003,
  },
  sectionLabel: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(14),
    color: AppColors.blue_003,
    marginBottom: ScaleFont(12),
  },
  bottomSpacer: {
    height: ScaleFont(10),
  },
  companyLogoImage: {height: ScaleFont(8), width: ScaleFont(62), resizeMode: 'contain'},
});

