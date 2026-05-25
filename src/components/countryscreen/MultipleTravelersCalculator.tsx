import React, { useEffect, useMemo, useState } from 'react';
import {
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { Fonts } from '../../common/Fonts';
import { ScaleFont } from '../../common/ScaleFonts';
import { AppColors } from '../../common/Colors';
import { Images } from '../../assets/images';
import type { PdpTravelerPrice, PdpVisaOption } from '../../services/b2cTypes';
import { buildVisaAttributeLine } from '../../utils/pdpDisplay';

type Props = {
  option?: PdpVisaOption | null;
  // Optional controlled mode: when `open` is provided the sheet visibility is
  // driven externally (used by the appointment city sheet's travelers pill).
  // `showTrigger={false}` hides the built-in "Calculate…" pill so the component
  // becomes a headless, externally-opened modal. Omitting all three keeps the
  // original self-contained behavior.
  open?: boolean;
  onClose?: () => void;
  showTrigger?: boolean;
};

type TravelerRow = {
  id: string;
  type: string;
  label: string;
  ageLabel?: string;
  price: number;
  currencyCode: string;
  isRepresentative?: boolean;
};

const formatAmount = (amount: number, currencyCode = 'INR') => {
  if (currencyCode === 'INR') return `₹${amount.toLocaleString()}`;
  return `${currencyCode} ${amount.toLocaleString()}`;
};

const formatTravelerLabel = (traveler: PdpTravelerPrice) => {
  const raw = traveler.Label || traveler.TravelerType || '';
  switch (raw.trim().toUpperCase()) {
    case 'ADT':
    case 'ADULT':
      return 'Adult';
    case 'CHD':
    case 'CHILD':
      return 'Child';
    case 'INF':
    case 'INFANT':
      return 'Infant';
    default:
      return raw || 'Traveler';
  }
};

const toRows = (option?: PdpVisaOption | null): TravelerRow[] => {
  const travelers = option?.TravelerPrices || [];
  const source =
    travelers.length > 0
      ? travelers
      : option
        ? [
            {
              SkuId: option.SkuId,
              SkuCode: option.SkuCode,
              TravelerType: 'ADT',
              Label: 'Adult',
              Price: option.Price,
              CurrencyCode: option.CurrencyCode,
              IsRepresentative: true,
            },
          ]
        : [];

  const seen = new Set<string>();
  return source
    .map((traveler, index) => {
      const id =
        traveler.SkuId ||
        traveler.SkuCode ||
        traveler.TravelerType ||
        `traveler-${index}`;
      return {
        id,
        type: traveler.TravelerType || id,
        label: formatTravelerLabel(traveler),
        ageLabel: traveler.AgeLabel,
        price: traveler.Price || 0,
        currencyCode: traveler.CurrencyCode || option?.CurrencyCode || 'INR',
        isRepresentative: traveler.IsRepresentative,
      };
    })
    .filter(row => {
      if (seen.has(row.id)) return false;
      seen.add(row.id);
      return true;
    });
};

const initialCounts = (rows: TravelerRow[]) =>
  rows.reduce<Record<string, number>>((acc, row, index) => {
    const isAdult = row.type.toUpperCase() === 'ADT' || /adult/i.test(row.label);
    acc[row.id] = index === 0 || row.isRepresentative || isAdult ? (rows.length > 1 ? 2 : 1) : 0;
    return acc;
  }, {});

const MultipleTravelersCalculator: React.FC<Props> = ({
  option,
  open,
  onClose,
  showTrigger = true,
}) => {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);
  const rows = useMemo(() => toRows(option), [option]);
  const [counts, setCounts] = useState<Record<string, number>>(() =>
    initialCounts(rows),
  );

  useEffect(() => {
    setCounts(initialCounts(rows));
  }, [rows]);

  if (!option || rows.length === 0) {
    return null;
  }

  const sheetVisible = open !== undefined ? open : visible;
  const openSheet = () => setVisible(true);
  const closeSheet = () => {
    if (open !== undefined) onClose?.();
    else setVisible(false);
  };

  const totalAmount = rows.reduce(
    (sum, row) => sum + row.price * (counts[row.id] || 0),
    0,
  );
  const travelerCount = rows.reduce((sum, row) => sum + (counts[row.id] || 0), 0);
  const currencyCode = rows[0]?.currencyCode || option.CurrencyCode || 'INR';
  const visaLine = buildVisaAttributeLine(option);

  const updateCount = (rowId: string, delta: number) => {
    setCounts(current => ({
      ...current,
      [rowId]: Math.max(0, (current[rowId] || 0) + delta),
    }));
  };

  return (
    <View style={showTrigger ? styles.container : undefined}>
      {showTrigger && (
        <TouchableOpacity
          style={styles.cta}
          activeOpacity={0.85}
          onPress={openSheet}
        >
          <Image source={Images.userIcon} style={styles.ctaIcon} resizeMode="contain" />
          <Text style={styles.ctaText}>Calculate for multiple travelers?</Text>
        </TouchableOpacity>
      )}

      <Modal
        visible={sheetVisible}
        transparent
        animationType="slide"
        onRequestClose={closeSheet}
      >
        <View style={styles.overlay}>
          <TouchableOpacity
            style={styles.scrim}
            activeOpacity={1}
            onPress={closeSheet}
          />
          <View style={styles.sheet}>
            <View style={styles.handle} />
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.sheetContent}
            >
              <Text style={styles.title}>Calculate for multiple travelers?</Text>

              <View style={styles.summaryPill}>
                <Image
                  source={Images.visaTypeIcon}
                  style={styles.summaryIcon}
                  resizeMode="contain"
                />
                <Text style={styles.summaryText}>{visaLine}</Text>
              </View>

              {rows.map(row => (
                <View key={row.id} style={styles.travelerRow}>
                  <View style={styles.travelerCopy}>
                    <Text style={styles.travelerLabel}>{row.label}</Text>
                    {!!row.ageLabel && (
                      <Text style={styles.travelerAge}>{row.ageLabel}</Text>
                    )}
                    <Text style={styles.travelerPrice}>
                      {formatAmount(row.price, row.currencyCode)}
                    </Text>
                  </View>
                  <View style={styles.stepper}>
                    <TouchableOpacity
                      style={[
                        styles.stepperButton,
                        (counts[row.id] || 0) === 0 && styles.stepperButtonDisabled,
                      ]}
                      disabled={(counts[row.id] || 0) === 0}
                      onPress={() => updateCount(row.id, -1)}
                    >
                      <Text style={styles.stepperSymbol}>-</Text>
                    </TouchableOpacity>
                    <Text style={styles.stepperCount}>{counts[row.id] || 0}</Text>
                    <TouchableOpacity
                      style={styles.stepperButton}
                      onPress={() => updateCount(row.id, 1)}
                    >
                      <Text style={styles.stepperSymbol}>+</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}

              <View style={styles.totalRow}>
                <View>
                  <Text style={styles.totalLabel}>Total amount</Text>
                  <Text style={styles.totalSubLabel}>
                    {travelerCount} {travelerCount === 1 ? 'traveler' : 'travelers'}
                  </Text>
                </View>
                <Text style={styles.totalAmount}>
                  {formatAmount(totalAmount, currencyCode)}
                </Text>
              </View>

              <Text style={styles.note}>
                This estimate is only for calculation. Your selected visa remains unchanged.
              </Text>

              <TouchableOpacity
                style={styles.doneButton}
                activeOpacity={0.85}
                onPress={closeSheet}
              >
                <Text style={styles.doneText}>{t('got_it')}</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default MultipleTravelersCalculator;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: ScaleFont(28),
    marginTop: ScaleFont(-2),
    marginBottom: ScaleFont(8),
  },
  cta: {
    borderWidth: 1,
    borderColor: AppColors.blue_015,
    borderRadius: ScaleFont(12),
    paddingVertical: ScaleFont(12),
    paddingHorizontal: ScaleFont(14),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.white,
  },
  ctaIcon: {
    width: ScaleFont(18),
    height: ScaleFont(18),
    marginRight: ScaleFont(8),
    tintColor: AppColors.blue_015,
  },
  ctaText: {
    fontSize: ScaleFont(13),
    lineHeight: ScaleFont(18),
    color: AppColors.blue_015,
    fontFamily: Fonts.PoppinsMedium,
  },
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: AppColors.black_066,
  },
  sheet: {
    backgroundColor: AppColors.white,
    borderTopLeftRadius: ScaleFont(28),
    borderTopRightRadius: ScaleFont(28),
    maxHeight: '86%',
    paddingTop: ScaleFont(10),
  },
  handle: {
    alignSelf: 'center',
    width: ScaleFont(46),
    height: ScaleFont(4),
    borderRadius: ScaleFont(4),
    backgroundColor: AppColors.black_030,
    marginBottom: ScaleFont(12),
  },
  sheetContent: {
    paddingHorizontal: ScaleFont(24),
    paddingBottom: ScaleFont(28),
  },
  title: {
    fontSize: ScaleFont(20),
    lineHeight: ScaleFont(28),
    color: AppColors.blue_003,
    fontFamily: Fonts.PoppinsSemiBold,
    textAlign: 'center',
    marginBottom: ScaleFont(16),
  },
  summaryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: ScaleFont(18),
    backgroundColor: AppColors.blue_009,
    borderWidth: 1,
    borderColor: AppColors.blue_007,
    padding: ScaleFont(12),
    marginBottom: ScaleFont(18),
  },
  summaryIcon: {
    width: ScaleFont(22),
    height: ScaleFont(22),
    marginRight: ScaleFont(10),
  },
  summaryText: {
    flex: 1,
    fontSize: ScaleFont(12),
    lineHeight: ScaleFont(18),
    color: AppColors.blue_003,
    fontFamily: Fonts.PoppinsRegular,
  },
  travelerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: ScaleFont(14),
    borderBottomWidth: 1,
    borderBottomColor: AppColors.blue_007,
  },
  travelerCopy: {
    flex: 1,
    paddingRight: ScaleFont(16),
  },
  travelerLabel: {
    fontSize: ScaleFont(15),
    color: AppColors.blue_003,
    fontFamily: Fonts.PoppinsMedium,
  },
  travelerAge: {
    marginTop: ScaleFont(2),
    fontSize: ScaleFont(11),
    color: AppColors.black_011,
    fontFamily: Fonts.PoppinsRegular,
  },
  travelerPrice: {
    marginTop: ScaleFont(4),
    fontSize: ScaleFont(13),
    color: AppColors.blue_015,
    fontFamily: Fonts.PoppinsSemiBold,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: ScaleFont(22),
    borderWidth: 1,
    borderColor: AppColors.blue_007,
    overflow: 'hidden',
  },
  stepperButton: {
    width: ScaleFont(34),
    height: ScaleFont(34),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.blue_009,
  },
  stepperButtonDisabled: {
    opacity: 0.45,
  },
  stepperSymbol: {
    fontSize: ScaleFont(18),
    color: AppColors.blue_003,
    fontFamily: Fonts.PoppinsSemiBold,
  },
  stepperCount: {
    minWidth: ScaleFont(34),
    textAlign: 'center',
    fontSize: ScaleFont(14),
    color: AppColors.blue_003,
    fontFamily: Fonts.PoppinsMedium,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: ScaleFont(18),
    padding: ScaleFont(16),
    borderRadius: ScaleFont(16),
    backgroundColor: AppColors.blue_009,
  },
  totalLabel: {
    fontSize: ScaleFont(13),
    color: AppColors.black_011,
    fontFamily: Fonts.PoppinsRegular,
  },
  totalSubLabel: {
    marginTop: ScaleFont(2),
    fontSize: ScaleFont(12),
    color: AppColors.blue_003,
    fontFamily: Fonts.PoppinsMedium,
  },
  totalAmount: {
    fontSize: ScaleFont(18),
    color: AppColors.blue_015,
    fontFamily: Fonts.PoppinsSemiBold,
  },
  note: {
    marginTop: ScaleFont(12),
    fontSize: ScaleFont(11),
    lineHeight: ScaleFont(16),
    color: AppColors.black_011,
    fontFamily: Fonts.PoppinsRegular,
    textAlign: 'center',
  },
  doneButton: {
    marginTop: ScaleFont(18),
    borderRadius: ScaleFont(12),
    backgroundColor: AppColors.blue_015,
    paddingVertical: ScaleFont(13),
    alignItems: 'center',
  },
  doneText: {
    fontSize: ScaleFont(14),
    color: AppColors.white,
    fontFamily: Fonts.PoppinsSemiBold,
  },
});

