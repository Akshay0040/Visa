import React, { useState } from 'react';
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import { AppColors } from '../../common/Colors';
import BottomSheet from '../shared/BottomSheet';
import type { PdpAppointmentSlot } from '../../services/b2cTypes';
import {
  resolveSlotDetailLine,
  resolveSlotPriceLabel,
  resolveSlotValidityText,
  type AppointmentOptionView,
} from '../../utils/appointmentView';

type Props = {
  visible: boolean;
  onClose: () => void;
  slot?: PdpAppointmentSlot;
  optionView?: AppointmentOptionView;
  selectedCityId?: string;
  onSelectCity?: (slotId: string, cityId: string) => void;
  onApply?: () => void;
  onCalculateTravelers?: () => void;
};

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const DISCLAIMER =
  'Slots change frequently. Applying earlier increases the chance of securing an earlier appointment. Final confirmation comes within 24 hours.';

// Port of web appointment-availability-mobile-sheet.tsx using the shared
// BottomSheet. Lets the traveler pick an appointment city/date for the tapped
// slot. Apply is a no-op (booking unbuilt), matching web.
const AppointmentCitySheet: React.FC<Props> = ({
  visible,
  onClose,
  slot,
  optionView,
  selectedCityId,
  onSelectCity,
  onApply,
  onCalculateTravelers,
}) => {
  const [internalCityId, setInternalCityId] = useState<string | undefined>();
  const cities = slot?.Cities ?? [];

  const selectedCity =
    cities.find(city => city.Id === selectedCityId) ||
    cities.find(city => city.Id === internalCityId) ||
    cities.find(city => city.IsPrimary) ||
    cities[0];

  const title = `Select appointment for ${
    slot?.Title || optionView?.purposeTitle || 'appointment'
  }`;
  const priceLabel = resolveSlotPriceLabel(slot, optionView);
  const detailLine = resolveSlotDetailLine(slot, optionView);
  const validityText = resolveSlotValidityText(slot, optionView);
  const earliestLabel = selectedCity?.DateLabel || slot?.DateLabel || 'Live availability';
  const cityCount = cities.length;
  const canApply = cityCount > 0;

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={title}
      maxHeight={SCREEN_HEIGHT * 0.9}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.priceSummary}>
          <View style={styles.priceSummaryTop}>
            <View style={styles.flex1}>
              <Text style={styles.priceBig}>{priceLabel}</Text>
              {!!detailLine && <Text style={styles.priceDetail}>{detailLine}</Text>}
            </View>
            <View style={styles.liveBadge}>
              <Text style={styles.liveBadgeText}>Live availability</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.priceFootRow}>
            <View style={styles.earliestRow}>
              <MaterialIcons
                name="check-circle"
                size={ScaleFont(15)}
                color={AppColors.green_002}
              />
              <Text style={styles.earliestText} numberOfLines={1}>
                Earliest on {earliestLabel}
              </Text>
            </View>
            {!!validityText && (
              <View style={styles.validityBadge}>
                <Text style={styles.validityText}>{validityText}</Text>
              </View>
            )}
          </View>
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={onCalculateTravelers}
          style={styles.travelersPill}
        >
          <Text style={styles.travelersPillText}>
            Calculate for multiple travelers?
          </Text>
        </TouchableOpacity>

        {cities.length > 0 && (
          <View style={styles.citiesCard}>
            <View style={styles.citiesHeader}>
              <Text style={styles.citiesTitle}>Cities and dates</Text>
              <Text style={styles.citiesCount}>
                {cityCount} {cityCount === 1 ? 'city' : 'cities'}
              </Text>
            </View>

            <View style={styles.citiesGrid}>
              {cities.map(city => {
                const isSelected = city.Id === selectedCity?.Id;
                return (
                  <TouchableOpacity
                    key={city.Id}
                    activeOpacity={0.85}
                    onPress={() => {
                      if (slot?.Id && city.Id) onSelectCity?.(slot.Id, city.Id);
                      setInternalCityId(city.Id);
                    }}
                    style={[
                      styles.cityItem,
                      isSelected ? styles.cityItemSelected : styles.cityItemDefault,
                    ]}
                  >
                    <View style={styles.cityTopRow}>
                      <View style={styles.cityNameRow}>
                        <MaterialIcons
                          name="place"
                          size={ScaleFont(13)}
                          color={AppColors.blue_001}
                        />
                        <Text style={styles.cityName} numberOfLines={1}>
                          {city.Name}
                        </Text>
                      </View>
                      <MaterialIcons
                        name={isSelected ? 'check-circle' : 'radio-button-unchecked'}
                        size={ScaleFont(15)}
                        color={isSelected ? AppColors.purple_001 : AppColors.black_029}
                      />
                    </View>
                    <View style={styles.cityDateRow}>
                      <MaterialIcons
                        name="event"
                        size={ScaleFont(13)}
                        color={AppColors.blue_001}
                      />
                      <Text style={styles.cityDate}>
                        {city.DateLabel || slot?.DateLabel}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        <View style={styles.disclaimerRow}>
          <MaterialIcons
            name="info-outline"
            size={ScaleFont(12)}
            color={AppColors.black_011}
            style={styles.disclaimerIcon}
          />
          <Text style={styles.disclaimerText}>{DISCLAIMER}</Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          disabled={!canApply}
          onPress={onApply}
          style={[styles.applyButton, !canApply && styles.applyButtonDisabled]}
        >
          <Text style={styles.applyText}>{`Apply now with ${priceLabel}`}</Text>
        </TouchableOpacity>
      </ScrollView>
    </BottomSheet>
  );
};

export default AppointmentCitySheet;

const styles = StyleSheet.create({
  content: {
    gap: ScaleFont(16),
    paddingBottom: ScaleFont(8),
  },
  flex1: {
    flex: 1,
  },
  priceSummary: {
    borderRadius: ScaleFont(16),
    borderWidth: 1,
    borderColor: AppColors.blue_007,
    backgroundColor: AppColors.blue_036,
    paddingHorizontal: ScaleFont(16),
    paddingTop: ScaleFont(14),
    paddingBottom: ScaleFont(14),
  },
  priceSummaryTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: ScaleFont(12),
  },
  priceBig: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(19),
    color: AppColors.blue_003,
  },
  priceDetail: {
    marginTop: ScaleFont(8),
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    lineHeight: ScaleFont(18),
    color: AppColors.blue_003,
  },
  liveBadge: {
    backgroundColor: AppColors.blue_002,
    borderRadius: ScaleFont(100),
    paddingHorizontal: ScaleFont(11),
    paddingVertical: ScaleFont(6),
  },
  liveBadgeText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(11),
    color: AppColors.blue_003,
  },
  divider: {
    height: 1,
    backgroundColor: AppColors.blue_062,
    marginTop: ScaleFont(14),
  },
  priceFootRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: ScaleFont(10),
    marginTop: ScaleFont(12),
  },
  earliestRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(6),
    flexShrink: 1,
  },
  earliestText: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: AppColors.green_002,
    flexShrink: 1,
  },
  validityBadge: {
    backgroundColor: AppColors.blue_002,
    borderRadius: ScaleFont(100),
    paddingHorizontal: ScaleFont(10),
    paddingVertical: ScaleFont(5),
  },
  validityText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(11),
    color: AppColors.blue_003,
  },
  travelersPill: {
    borderRadius: ScaleFont(12),
    backgroundColor: AppColors.blue_044,
    paddingHorizontal: ScaleFont(14),
    paddingVertical: ScaleFont(10),
    alignItems: 'center',
  },
  travelersPillText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: AppColors.blue_001,
  },
  citiesCard: {
    borderRadius: ScaleFont(16),
    borderWidth: 1,
    borderColor: AppColors.blue_007,
    backgroundColor: AppColors.white,
    paddingHorizontal: ScaleFont(14),
    paddingVertical: ScaleFont(14),
  },
  citiesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  citiesTitle: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(13),
    color: AppColors.blue_003,
  },
  citiesCount: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: AppColors.black_011,
  },
  citiesGrid: {
    marginTop: ScaleFont(12),
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: ScaleFont(10),
  },
  cityItem: {
    width: '47%',
    flexGrow: 1,
    borderRadius: ScaleFont(14),
    borderWidth: 1,
    paddingHorizontal: ScaleFont(12),
    paddingVertical: ScaleFont(12),
  },
  cityItemDefault: {
    borderColor: AppColors.blue_007,
    backgroundColor: AppColors.white_007,
  },
  cityItemSelected: {
    borderColor: AppColors.purple_001,
    backgroundColor: AppColors.white_020,
  },
  cityTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: ScaleFont(8),
  },
  cityNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(6),
    flexShrink: 1,
  },
  cityName: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(13),
    color: AppColors.blue_003,
    flexShrink: 1,
  },
  cityDateRow: {
    marginTop: ScaleFont(10),
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(6),
  },
  cityDate: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: AppColors.green_002,
  },
  disclaimerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: ScaleFont(6),
    backgroundColor: AppColors.black_003,
    borderRadius: ScaleFont(10),
    padding: ScaleFont(12),
  },
  disclaimerIcon: {
    marginTop: ScaleFont(1),
  },
  disclaimerText: {
    flex: 1,
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    lineHeight: ScaleFont(17),
    color: AppColors.black_011,
  },
  applyButton: {
    height: ScaleFont(50),
    borderRadius: ScaleFont(10),
    backgroundColor: AppColors.blue_015,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyButtonDisabled: {
    backgroundColor: AppColors.blue_012,
  },
  applyText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(14),
    color: AppColors.white,
  },
});
