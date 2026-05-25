import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import { AppColors } from '../../common/Colors';
import type {
  PdpAppointmentAvailability,
  PdpAppointmentSlot,
  PdpVisaOption,
} from '../../services/b2cTypes';
import {
  toAppointmentOptionView,
  type AppointmentOptionView,
} from '../../utils/appointmentView';
import AppointmentSlotCard from './AppointmentSlotCard';

type Props = {
  availability: PdpAppointmentAvailability;
  activeOption?: PdpVisaOption | null;
  fallbackOptions?: PdpVisaOption[];
  activeSlotId?: string;
  onSelectSlot: (slot: PdpAppointmentSlot) => void;
  onSelectFallbackOption?: (option: PdpVisaOption) => void;
  onApply?: () => void;
};

const DISCLAIMER =
  'Slots change frequently. Applying earlier increases the chance of securing an earlier appointment. Final confirmation comes within 24 hours.';

const optionKey = (option: PdpVisaOption) =>
  option.SkuCode || option.SkuId || option.Title || '';

// Port of web appointment-availability-mobile.tsx. Renders the appointment slot
// list, or — when no slots are available — an empty-state banner plus a fallback
// "we'll book when slots open" option card. No-op Apply, matching web.
const AppointmentAvailabilityCard: React.FC<Props> = ({
  availability,
  activeOption,
  fallbackOptions = [],
  activeSlotId,
  onSelectSlot,
  onSelectFallbackOption,
  onApply,
}) => {
  const slots = availability.Slots || [];
  const showEmptyState = slots.length === 0;
  const fallbackView = toAppointmentOptionView(activeOption);
  const fallbackPickerOptions = fallbackOptions.length > 1 ? fallbackOptions : [];

  return (
    <View style={styles.section}>
      <View style={styles.card}>
        <View style={styles.headerWrap}>
          <Text style={styles.title}>
            {availability.Title || 'Appointment availability'}
          </Text>
          <Text style={styles.subtitle}>
            {availability.Subtitle || 'Choose an appointment slot before you continue.'}
          </Text>
        </View>

        <View style={styles.body}>
          {showEmptyState ? (
            <View style={styles.emptyState}>
              <View style={styles.emptyHeaderRow}>
                <MaterialIcons
                  name="event"
                  size={ScaleFont(17)}
                  color={AppColors.blue_003}
                  style={styles.emptyIcon}
                />
                <View style={styles.flex1}>
                  <Text style={styles.emptyTitle}>
                    {availability.EmptyStateLabel || 'Appointments are currently limited'}
                  </Text>
                  <Text style={styles.emptySub}>
                    No active VFS slots are visible right now. Appointment
                    availability opens periodically and fills quickly.
                  </Text>
                </View>
              </View>

              {fallbackView ? (
                <FallbackOptionCard
                  view={fallbackView}
                  pickerOptions={fallbackPickerOptions}
                  activeKey={optionKey(activeOption as PdpVisaOption)}
                  onSelectFallbackOption={onSelectFallbackOption}
                  onApply={onApply}
                />
              ) : null}
            </View>
          ) : (
            <View style={styles.slotList}>
              {slots.map(slot => (
                <AppointmentSlotCard
                  key={slot.Id || slot.Title}
                  slot={slot}
                  optionView={fallbackView}
                  selected={slot.Id === activeSlotId}
                  onPress={() => onSelectSlot(slot)}
                />
              ))}
            </View>
          )}
        </View>

        <View style={styles.footer}>
          <View style={styles.disclaimerRow}>
            <MaterialIcons
              name="info-outline"
              size={ScaleFont(12)}
              color={AppColors.black_011}
              style={styles.disclaimerIcon}
            />
            <Text style={styles.disclaimerText}>{DISCLAIMER}</Text>
          </View>
        </View>
      </View>
    </View>
  );
};

type FallbackProps = {
  view: AppointmentOptionView;
  pickerOptions: PdpVisaOption[];
  activeKey: string;
  onSelectFallbackOption?: (option: PdpVisaOption) => void;
  onApply?: () => void;
};

const FallbackOptionCard: React.FC<FallbackProps> = ({
  view,
  pickerOptions,
  activeKey,
  onSelectFallbackOption,
  onApply,
}) => (
  <View style={styles.fallbackCard}>
    <Text style={styles.fallbackTitle}>{view.purposeTitle}</Text>

    {pickerOptions.length > 0 ? (
      <View style={styles.pickerGrid}>
        {pickerOptions.map(option => {
          const oView = toAppointmentOptionView(option);
          const selected = optionKey(option) === activeKey;
          return (
            <TouchableOpacity
              key={optionKey(option)}
              activeOpacity={0.85}
              onPress={() => onSelectFallbackOption?.(option)}
              style={[
                styles.pickerItem,
                selected ? styles.pickerItemSelected : styles.pickerItemDefault,
              ]}
            >
              <Text style={styles.pickerLabel} numberOfLines={1}>
                {oView?.purposeTitle}
              </Text>
              <Text style={styles.pickerPrice} numberOfLines={1}>
                {oView?.priceLabel}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    ) : null}

    <View style={styles.priceBlock}>
      <Text style={styles.priceBig}>{view.priceLabel}</Text>
      {!!view.detailLine && <Text style={styles.priceDetail}>{view.detailLine}</Text>}

      <View style={styles.dashedDivider} />

      <View style={styles.priceFootRow}>
        <View style={styles.bookRow}>
          <MaterialIcons
            name="event"
            size={ScaleFont(14)}
            color={AppColors.green_002}
          />
          <Text style={styles.bookText}>We will book when slots open</Text>
        </View>
        {!!view.validityText && (
          <View style={styles.validityBadge}>
            <Text style={styles.validityText}>{view.validityText}</Text>
          </View>
        )}
      </View>
    </View>

    {onApply ? (
      <TouchableOpacity style={styles.applyButton} activeOpacity={0.85} onPress={onApply}>
        <Text style={styles.applyText}>{`Apply now with ${view.priceLabel}`}</Text>
      </TouchableOpacity>
    ) : null}
  </View>
);

export default AppointmentAvailabilityCard;

const styles = StyleSheet.create({
  section: {
    paddingHorizontal: ScaleFont(28),
    paddingVertical: ScaleFont(10),
    marginVertical: ScaleFont(10),
  },
  card: {
    backgroundColor: AppColors.white,
    borderRadius: ScaleFont(20),
    borderWidth: 2,
    borderColor: AppColors.blue_007,
    overflow: 'hidden',
    paddingTop: ScaleFont(20),
  },
  headerWrap: {
    paddingHorizontal: ScaleFont(20),
    gap: ScaleFont(6),
  },
  title: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(16),
    color: AppColors.blue_003,
  },
  subtitle: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    lineHeight: ScaleFont(18),
    color: AppColors.black_011,
  },
  body: {
    marginTop: ScaleFont(20),
    paddingHorizontal: ScaleFont(20),
    gap: ScaleFont(12),
  },
  slotList: {
    gap: ScaleFont(12),
  },
  emptyState: {
    backgroundColor: AppColors.white_047,
    borderRadius: ScaleFont(14),
    padding: ScaleFont(14),
  },
  emptyHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: ScaleFont(9),
  },
  emptyIcon: {
    marginTop: ScaleFont(2),
  },
  flex1: {
    flex: 1,
  },
  emptyTitle: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(13),
    color: AppColors.blue_003,
  },
  emptySub: {
    marginTop: ScaleFont(4),
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    lineHeight: ScaleFont(17),
    color: AppColors.black_011,
  },
  fallbackCard: {
    marginTop: ScaleFont(14),
    borderRadius: ScaleFont(16),
    borderWidth: 1,
    borderColor: AppColors.blue_007,
    backgroundColor: AppColors.white,
    paddingHorizontal: ScaleFont(14),
    paddingTop: ScaleFont(12),
    paddingBottom: ScaleFont(14),
  },
  fallbackTitle: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(15),
    color: AppColors.blue_003,
  },
  pickerGrid: {
    marginTop: ScaleFont(12),
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: ScaleFont(10),
  },
  pickerItem: {
    width: '47%',
    flexGrow: 1,
    borderRadius: ScaleFont(14),
    borderWidth: 1,
    paddingHorizontal: ScaleFont(12),
    paddingVertical: ScaleFont(12),
  },
  pickerItemDefault: {
    borderColor: AppColors.blue_007,
    backgroundColor: AppColors.white_007,
  },
  pickerItemSelected: {
    borderColor: AppColors.purple_001,
    backgroundColor: AppColors.white_020,
  },
  pickerLabel: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: AppColors.blue_003,
  },
  pickerPrice: {
    marginTop: ScaleFont(3),
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(16),
    color: AppColors.blue_003,
  },
  priceBlock: {
    marginTop: ScaleFont(10),
    borderRadius: ScaleFont(14),
    borderWidth: 1,
    borderColor: AppColors.blue_007,
    backgroundColor: AppColors.blue_036,
    paddingHorizontal: ScaleFont(14),
    paddingTop: ScaleFont(12),
    paddingBottom: ScaleFont(14),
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
  dashedDivider: {
    width: '100%',
    height: 1,
    backgroundColor: AppColors.blue_062,
    marginVertical: ScaleFont(12),
  },
  priceFootRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: ScaleFont(10),
  },
  bookRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(6),
    flexShrink: 1,
  },
  bookText: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: AppColors.green_002,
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
  applyButton: {
    marginTop: ScaleFont(12),
    height: ScaleFont(50),
    borderRadius: ScaleFont(10),
    backgroundColor: AppColors.blue_015,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(14),
    color: AppColors.white,
  },
  footer: {
    marginTop: ScaleFont(20),
    paddingHorizontal: ScaleFont(20),
    paddingBottom: ScaleFont(18),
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
});
