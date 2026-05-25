import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import { AppColors } from '../../common/Colors';
import type { PdpOtherVisaOption } from '../../services/b2cTypes';

type Props = {
  title?: string;
  subtitle?: string;
  options: PdpOtherVisaOption[];
  onSelectOption?: (option: PdpOtherVisaOption) => void;
};

const monthMap: Record<string, number> = {
  jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
  jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
};

// Date helpers ported verbatim from web other-visa-options-section.tsx.
const parseDisplayDate = (value: string | undefined) => {
  const next = value?.trim();
  if (!next) return undefined;
  const match = next.match(/^(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})$/);
  if (!match) return undefined;
  const day = Number(match[1]);
  const month = monthMap[match[2].toLowerCase()];
  const year = Number(match[3]);
  if (!Number.isFinite(day) || month === undefined || !Number.isFinite(year)) {
    return undefined;
  }
  return new Date(Date.UTC(year, month, day));
};

const daysUntil = (date: Date | undefined) => {
  if (!date) return undefined;
  const now = new Date();
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const targetUtc = Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
  );
  return Math.round((targetUtc - todayUtc) / 86400000);
};

const formatRelativeLabel = (value: string | undefined) => {
  const diff = daysUntil(parseDisplayDate(value));
  if (diff === undefined) return 'Live availability';
  if (diff <= 0) return 'Today';
  return `In ${diff} day${diff === 1 ? '' : 's'}`;
};

const flagUri = (option: PdpOtherVisaOption) => {
  const next = option.Flag?.trim();
  if (next && /^https?:\/\//i.test(next)) return next;
  return `https://flagcdn.com/w80/${(option.CountryCode2 || '').toLowerCase()}.png`;
};

// Port of web other-visa-options-section.tsx. Navigation is lifted to an
// onSelectOption callback so the component stays pure/testable; the screen wires
// it to CountryScreen navigation.
const OtherVisaOptionsSection: React.FC<Props> = ({
  title = 'Other visa options',
  subtitle,
  options,
  onSelectOption,
}) => {
  if (options.length === 0) return null;

  return (
    <View style={styles.section}>
      <View style={styles.card}>
        <Text style={styles.title}>{title}</Text>
        {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}

        <View style={styles.list}>
          {options.map(option => (
            <TouchableOpacity
              key={
                option.CountryCode2 +
                '-' +
                (option.VisaLabel || option.DateLabel || option.LocationLabel || '')
              }
              activeOpacity={0.85}
              onPress={() => onSelectOption?.(option)}
              style={styles.optionCard}
            >
              <View style={styles.optionTop}>
                <View style={styles.nameRow}>
                  <Image
                    source={{ uri: flagUri(option) }}
                    style={styles.flag}
                    resizeMode="cover"
                  />
                  <Text style={styles.countryName} numberOfLines={1}>
                    {option.CountryName}
                  </Text>
                </View>
                {!!option.AvailabilityLabel && (
                  <View style={styles.availBadge}>
                    <Text style={styles.availText} numberOfLines={1}>
                      {option.AvailabilityLabel} · Earliest at
                    </Text>
                  </View>
                )}
              </View>

              <View style={styles.metaRow}>
                <View style={styles.relPill}>
                  <Text style={styles.relText}>
                    {formatRelativeLabel(option.DateLabel)}
                  </Text>
                </View>
                <View style={styles.metaIcons}>
                  <View style={styles.metaItem}>
                    <MaterialIcons
                      name="event"
                      size={ScaleFont(13)}
                      color={AppColors.blue_001}
                    />
                    <Text style={styles.metaText}>
                      {option.DateLabel || 'Earliest on'}
                    </Text>
                  </View>
                  <View style={styles.metaItem}>
                    <MaterialIcons
                      name="place"
                      size={ScaleFont(13)}
                      color={AppColors.blue_001}
                    />
                    <Text style={styles.metaText} numberOfLines={1}>
                      {option.LocationLabel || 'Live availability'}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.bottomRow}>
                <Text style={styles.visaLabel} numberOfLines={1}>
                  {option.VisaLabel || 'Tourism, Business & Short stay'}
                </Text>
                {!!option.EligibilityLabel && (
                  <Text style={styles.eligibility} numberOfLines={1}>
                    {option.EligibilityLabel}
                  </Text>
                )}
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );
};

export default OtherVisaOptionsSection;

const styles = StyleSheet.create({
  section: {
    paddingHorizontal: ScaleFont(28),
    paddingVertical: ScaleFont(10),
  },
  card: {
    borderRadius: ScaleFont(18),
    borderWidth: 2,
    borderColor: AppColors.blue_007,
    backgroundColor: AppColors.white,
    padding: ScaleFont(18),
  },
  title: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(15),
    color: AppColors.blue_003,
  },
  subtitle: {
    marginTop: ScaleFont(4),
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    lineHeight: ScaleFont(17),
    color: AppColors.black_045,
  },
  list: {
    marginTop: ScaleFont(16),
    gap: ScaleFont(12),
  },
  optionCard: {
    borderRadius: ScaleFont(18),
    borderWidth: 1,
    borderColor: AppColors.blue_075,
    backgroundColor: AppColors.white,
    paddingHorizontal: ScaleFont(14),
    paddingVertical: ScaleFont(12),
  },
  optionTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: ScaleFont(12),
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(8),
    flexShrink: 1,
  },
  flag: {
    width: ScaleFont(22),
    height: ScaleFont(22),
    borderRadius: ScaleFont(11),
    backgroundColor: AppColors.blue_002,
  },
  countryName: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(16),
    color: AppColors.blue_003,
    flexShrink: 1,
  },
  availBadge: {
    backgroundColor: AppColors.blue_002,
    borderRadius: ScaleFont(100),
    paddingHorizontal: ScaleFont(10),
    paddingVertical: ScaleFont(5),
  },
  availText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(11),
    color: AppColors.blue_003,
  },
  metaRow: {
    marginTop: ScaleFont(12),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: ScaleFont(10),
  },
  relPill: {
    backgroundColor: AppColors.green_001,
    borderRadius: ScaleFont(8),
    paddingHorizontal: ScaleFont(10),
    paddingVertical: ScaleFont(7),
  },
  relText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(11),
    color: AppColors.green_002,
  },
  metaIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(12),
    flexShrink: 1,
    justifyContent: 'flex-end',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(5),
    flexShrink: 1,
  },
  metaText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(13),
    color: AppColors.blue_001,
    flexShrink: 1,
  },
  divider: {
    height: 1,
    backgroundColor: AppColors.blue_076,
    marginTop: ScaleFont(14),
  },
  bottomRow: {
    marginTop: ScaleFont(12),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: ScaleFont(12),
  },
  visaLabel: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(13),
    color: AppColors.blue_003,
    flexShrink: 1,
  },
  eligibility: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(13),
    color: AppColors.blue_003,
    flexShrink: 0,
  },
});
