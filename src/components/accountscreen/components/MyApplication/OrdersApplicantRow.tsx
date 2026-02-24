import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, I18nManager } from 'react-native';
import { ScaleFont } from '../../../../common/ScaleFonts';
import { Fonts } from '../../../../common/Fonts';
import { Images } from '../../../../assets/images';
import type { OrdersApplicant } from './types';
import { getStatusColor } from './utils';
import { AppColors } from '../../../../common/Colors';

type Props = {
  applicant: OrdersApplicant;
  onPress?: () => void;
};

const OrdersApplicantRow: React.FC<Props> = ({ applicant, onPress }) => {
  return (
    <TouchableOpacity activeOpacity={0.8} onPress={onPress} style={styles.row}>
      <View style={styles.rowLeft}>
        <View style={styles.rowIconWrap}>
          <Image source={Images.userIcon} style={styles.rowUserIcon} />
        </View>
        <View style={styles.rowTextCol}>
          <Text style={styles.rowName}>{applicant?.name || ''}</Text>
          <Text
            style={[
              styles.rowStatus,
              { color: getStatusColor(applicant?.statusVariant || '') },
            ]}
          >
            {applicant?.statusText || ''}
          </Text>
        </View>
      </View>

      <Image
        source={Images.rightChevronIcon}
        style={[
          styles.rowChevron,
          I18nManager.isRTL && { transform: [{ scaleX: -1 }] },
        ]}
      />
    </TouchableOpacity>
  );
};

export default OrdersApplicantRow;

const styles = StyleSheet.create({
  row: {
    backgroundColor: AppColors.black_052,
    borderRadius: ScaleFont(10),
    padding: ScaleFont(10),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(8),
    flex: 1,
    paddingRight: ScaleFont(10),
  },
  rowIconWrap: {
    backgroundColor: AppColors.white,
    borderWidth: ScaleFont(1.5),
    borderColor: AppColors.blue_007,
    borderRadius: ScaleFont(999),
    padding: ScaleFont(10),
    justifyContent: 'center',
    alignItems: 'center',
  },
  rowUserIcon: {
    width: ScaleFont(18),
    height: ScaleFont(18),
    resizeMode: 'contain',
    tintColor: AppColors.blue_003,
  },
  rowTextCol: {
    flex: 1,
    justifyContent: 'center',
  },
  rowName: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: AppColors.blue_003,
    textAlign: 'left',
  },
  rowStatus: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    marginTop: ScaleFont(2),
    textAlign: 'left',
  },
  rowChevron: {
    width: ScaleFont(10),
    height: ScaleFont(10),
    resizeMode: 'contain',
    tintColor: AppColors.blue_003,
  },
});

