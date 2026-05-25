import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import { AppColors } from '../../common/Colors';
import type { PdpAppointmentSlot } from '../../services/b2cTypes';
import {
  resolveSlotPriceLabel,
  type AppointmentOptionView,
} from '../../utils/appointmentView';

type Props = {
  slot: PdpAppointmentSlot;
  optionView?: AppointmentOptionView;
  selected?: boolean;
  onPress: () => void;
};

// Port of web appointment-slot-card.tsx: a tappable appointment product row
// (e.g. "Business only ₹2100  ·  4 locations · Earliest on  ·  10 Mar 2026 Abu Dhabi").
const AppointmentSlotCard: React.FC<Props> = ({
  slot,
  optionView,
  selected,
  onPress,
}) => {
  const priceLabel = resolveSlotPriceLabel(slot, optionView);
  const availabilityAndTiming = [
    slot.AvailabilityLabel,
    slot.SubtitleLabel || 'Earliest on',
  ]
    .map(part => part?.trim())
    .filter(Boolean)
    .join(' · ');

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={[styles.card, selected ? styles.cardSelected : styles.cardDefault]}
    >
      <View style={styles.left}>
        <Text style={styles.title} numberOfLines={1}>
          {slot.Title}
        </Text>
        <Text style={styles.price} numberOfLines={1}>
          {priceLabel}
        </Text>
      </View>

      <View style={styles.right}>
        <View style={styles.availabilityPill}>
          <Text style={styles.availabilityText} numberOfLines={1}>
            {availabilityAndTiming || 'Earliest on'}
          </Text>
        </View>

        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <MaterialIcons
              name="event"
              size={ScaleFont(14)}
              color={AppColors.blue_001}
            />
            <Text style={styles.metaText} numberOfLines={1}>
              {slot.DateLabel}
            </Text>
          </View>
          {!!slot.LocationLabel && (
            <View style={styles.metaItem}>
              <MaterialIcons
                name="place"
                size={ScaleFont(14)}
                color={AppColors.blue_001}
              />
              <Text style={styles.metaText} numberOfLines={1}>
                {slot.LocationLabel}
              </Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default AppointmentSlotCard;

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    borderRadius: ScaleFont(16),
    borderWidth: 2,
    paddingHorizontal: ScaleFont(14),
    paddingVertical: ScaleFont(12),
  },
  cardDefault: {
    borderColor: AppColors.blue_007,
    backgroundColor: AppColors.white,
  },
  cardSelected: {
    borderColor: AppColors.purple_001,
    backgroundColor: AppColors.white_020,
  },
  left: {
    flexShrink: 1,
    paddingRight: ScaleFont(12),
    justifyContent: 'center',
    gap: ScaleFont(2),
  },
  title: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: AppColors.blue_003,
  },
  price: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(18),
    color: AppColors.blue_003,
  },
  right: {
    alignItems: 'flex-end',
    gap: ScaleFont(8),
  },
  availabilityPill: {
    backgroundColor: AppColors.blue_002,
    borderTopLeftRadius: ScaleFont(100),
    borderBottomLeftRadius: ScaleFont(100),
    borderTopRightRadius: ScaleFont(8),
    borderBottomRightRadius: ScaleFont(8),
    paddingVertical: ScaleFont(3),
    paddingLeft: ScaleFont(12),
    paddingRight: ScaleFont(12),
  },
  availabilityText: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(10),
    color: AppColors.blue_003,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    flexWrap: 'wrap',
    gap: ScaleFont(8),
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(4),
  },
  metaText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: AppColors.blue_001,
  },
});
