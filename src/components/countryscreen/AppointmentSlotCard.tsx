import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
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

// Magenta -> blue gradient used for the selected card border (Figma 15507:15518).
const SELECTED_BORDER = [AppColors.purple_001, AppColors.blue_001];
// Subtle light-blue -> white fill behind the selected card.
const SELECTED_FILL = [AppColors.blue_080, AppColors.white];

// Port of web appointment-slot-card.tsx: a tappable appointment product row
// (e.g. "Business only ₹2100  ·  4 locations · Earliest on  ·  10 Mar 2026 Abu Dhabi").
// Selected = gradient border + gradient fill; unselected = flat light-grey fill.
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

  const content = (
    <View style={styles.row}>
      <View style={styles.left}>
        <Text
          style={styles.title}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.85}
        >
          {slot.Title}
        </Text>
        <Text
          style={styles.price}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.8}
        >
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
              size={ScaleFont(13)}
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
                size={ScaleFont(13)}
                color={AppColors.blue_001}
              />
              <Text style={styles.metaText} numberOfLines={1}>
                {slot.LocationLabel}
              </Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );

  return (
    <TouchableOpacity activeOpacity={0.85} onPress={onPress}>
      {selected ? (
        <LinearGradient
          colors={SELECTED_BORDER}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.gradientBorder}
        >
          <LinearGradient
            colors={SELECTED_FILL}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={styles.selectedInner}
          >
            {content}
          </LinearGradient>
        </LinearGradient>
      ) : (
        <View style={styles.unselected}>{content}</View>
      )}
    </TouchableOpacity>
  );
};

export default AppointmentSlotCard;

const styles = StyleSheet.create({
  gradientBorder: {
    borderRadius: ScaleFont(16),
    padding: ScaleFont(2),
  },
  selectedInner: {
    borderRadius: ScaleFont(14),
    paddingHorizontal: ScaleFont(14),
    paddingVertical: ScaleFont(12),
  },
  unselected: {
    borderRadius: ScaleFont(16),
    backgroundColor: AppColors.blue_007,
    paddingHorizontal: ScaleFont(16),
    paddingVertical: ScaleFont(14),
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  left: {
    flexShrink: 1,
    paddingRight: ScaleFont(8),
    justifyContent: 'center',
    gap: ScaleFont(2),
  },
  title: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(11),
    color: AppColors.blue_003,
  },
  price: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(15),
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
    fontSize: ScaleFont(11),
    color: AppColors.blue_001,
  },
});
