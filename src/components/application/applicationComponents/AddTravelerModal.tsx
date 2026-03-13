import React, { useEffect, useMemo, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Image,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { ScaleFont } from '../../../common/ScaleFonts';
import { Fonts } from '../../../common/Fonts';
import { Images } from '../../../assets/images';
import { t } from 'i18next';
import { AppColors } from '../../../common/Colors';
import { trackEvent } from '../../../analytics/tracker';
import { EventConstants } from '../../../common/EventsConstant';

export type TravelerType = 'adult' | 'child' | 'senior_citizen';

// Used by parents to decide whether to open this modal.
export const DEFAULT_TRAVELER_TYPES: TravelerType[] = [
  'adult',
  'child',
  'senior_citizen',
];

export interface TravelerTypeOption {
  id: TravelerType;
  title: string;
  subtitle: string;
  priceText: string;
  icon: any;
  accessibilityLabel?: string;
}

const { height: WINDOW_HEIGHT } = Dimensions.get('window');

interface AddTravelerModalProps {
  visible: boolean;
  onClose: () => void;

  // Selection callbacks (preferred)
  onSelectAdult?: () => void;
  onSelectChild?: () => void;
  onSelectSeniorCitizen?: () => void;

  // Backward-compatible fallback
  onSelect?: (type: TravelerType) => void;

  // Optional content (defaults match Figma)
  countryName?: string;
  subtitleLeft?: string; // e.g. "Tourist e-Visa"
  subtitleMiddle?: string; // e.g. "30 days stay"
  subtitleRight?: string; // e.g. "Single entry"
  subtitleBottom?: string; // e.g. "90 days within 180 days (rolling)"
  guaranteedText?: string; // e.g. "Get on 11 Oct 2025"
  validityText?: string; // e.g. "Validity: 60 days"

  // Dynamic traveler types
  travelerOptions?: TravelerTypeOption[];
  fetchTravelerOptions?: () => Promise<TravelerTypeOption[]>;
  adultPriceText?: string; // e.g. "₹2600" (used for defaults)
  childPriceText?: string; // e.g. "₹1600" (used for defaults)
  seniorPriceText?: string; // e.g. "₹--" (used for defaults)
}

const AddTravelerModal: React.FC<AddTravelerModalProps> = ({
  visible,
  onClose,
  onSelectAdult,
  onSelectChild,
  onSelectSeniorCitizen,
  onSelect,
  countryName = 'Germany',
  subtitleLeft = 'Tourist e-Visa',
  subtitleMiddle = '30 days stay',
  subtitleRight = 'Single entry',
  subtitleBottom = '90 days within 180 days (rolling)',
  guaranteedText = 'Get on 11 Oct 2025',
  validityText = 'Validity: 60 days',
  travelerOptions,
  fetchTravelerOptions,
  adultPriceText = '₹2600',
  childPriceText = '₹1600',
  seniorPriceText = '₹3000',
}) => {
  const defaultOptions = useMemo<TravelerTypeOption[]>(
    () => [
      {
        id: 'adult',
        title: 'Adult',
        subtitle: '(18 years+)',
        priceText: adultPriceText,
        icon: Images.adultUserIcon,
        accessibilityLabel: 'Add adult traveler',
      },
      {
        id: 'child',
        title: 'Child',
        subtitle: '(0 to 18 years)',
        priceText: childPriceText,
        icon: Images.childUserIcon,
        accessibilityLabel: 'Add child traveler',
      },
      {
        id: 'senior_citizen',
        title: 'Senior citizen',
        subtitle: '(60 years+)',
        priceText: seniorPriceText,
        icon: Images.adultUserIcon,
        accessibilityLabel: 'Add senior citizen traveler',
      },
    ],
    [adultPriceText, childPriceText, seniorPriceText],
  );

  const [options, setOptions] = useState<TravelerTypeOption[]>(
    travelerOptions ?? defaultOptions,
  );

  useEffect(() => {
    setOptions(travelerOptions ?? defaultOptions);
  }, [travelerOptions, defaultOptions]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      if (!visible || !fetchTravelerOptions) return;
      try {
        const remote = await fetchTravelerOptions() ?? [];
        if (!cancelled && Array.isArray(remote) && remote.length > 0) {
          setOptions(remote);
        }
      } catch (e) {
        console.log('[load] Error loading traveler options:', e);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [visible, fetchTravelerOptions]);

  const handleSelect = async (type: TravelerType) => {
    if (type === 'adult') onSelectAdult?.();
    if (type === 'child') onSelectChild?.();
    if (type === 'senior_citizen') onSelectSeniorCitizen?.();
    const params = {
      sku_id: 1234567890,
      amount: 500,
      currency: 'INR',
      application_id: 1234567890,
      destination: countryName,
      type: type,
    };
    await trackEvent(EventConstants.VISA_TRAVELER_TYPE_SELECT, params);
    onSelect?.(type);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />

        <View style={styles.content}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Close"
          >
            <Icon name="close" size={ScaleFont(24)} color={AppColors.black} />
          </TouchableOpacity>

          <View style={styles.sheet}>
            <View style={styles.summaryCard}>
              <LinearGradient
                colors={[AppColors.green_004, AppColors.blue_016, AppColors.blue_017, AppColors.blue_018]}
                start={{ x: 0, y: 0.4 }}
                end={{ x: 1, y: 0.6 }}
                style={StyleSheet.absoluteFill}
              />
              <LinearGradient
                colors={[AppColors.black_056, AppColors.white]}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={styles.summaryFade}
              />

              <View style={styles.summaryInner}>
                <Text style={styles.countryName}>{countryName}</Text>

                <View style={styles.subtitlesRow}>
                  <Text style={styles.subtitleText}>{subtitleLeft}</Text>
                  <View style={styles.dot} />
                  <Text style={styles.subtitleText}>{subtitleMiddle}</Text>
                  <View style={styles.dot} />
                  <Text style={styles.subtitleText}>{subtitleRight}</Text>
                  <Text style={styles.subtitleText}>{subtitleBottom}</Text>
                </View>

                <View style={styles.dashedDivider} />

                <View style={styles.summaryBottomRow}>
                  <View style={styles.guaranteeRow}>
                    <Image
                      source={Images.productIcon}
                      style={styles.productIcon}
                      resizeMode="contain"
                    />
                    <Text style={styles.guaranteeText}>{guaranteedText}</Text>
                  </View>

                  <View style={styles.validityPill}>
                    <Text style={styles.validityText}>{validityText}</Text>
                  </View>
                </View>
              </View>
            </View>

            <Text style={styles.title}>{t('add_traveler')}</Text>

            <FlatList
              data={options}
              keyExtractor={item => item.id}
              numColumns={2}
              contentContainerStyle={styles.cardsGrid}
              columnWrapperStyle={styles.cardsRow}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.travelerCard}
                  onPress={() => handleSelect(item.id)}
                  accessibilityRole="button"
                  accessibilityLabel={item.accessibilityLabel ?? item.title}
                >
                  <View style={styles.cardTopRow}>
                    <Image
                      source={item.icon}
                      style={styles.userIcon}
                      resizeMode="contain"
                    />
                    <View style={styles.cardTitleBlock}>
                      <Text style={styles.cardTitle}>{item.title}</Text>
                      <Text style={styles.cardSubtitle}>{item.subtitle}</Text>
                    </View>
                  </View>

                  <View style={styles.cardDivider} />

                  <View style={styles.cardBottomRow}>
                    <Text style={styles.priceText}>{item.priceText}</Text>
                    <Image
                      source={Images.rightChevronIcon}
                      style={styles.chevron}
                      resizeMode="contain"
                    />
                  </View>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default AddTravelerModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: AppColors.black_050,
  },
  content: {
    alignItems: 'center',
  },
  closeButton: {
    backgroundColor: AppColors.white,
    borderRadius: ScaleFont(100),
    padding: ScaleFont(10),
    marginBottom: ScaleFont(10),
  },
  sheet: {
    width: '100%',
    backgroundColor: AppColors.white,
    borderTopLeftRadius: ScaleFont(30),
    borderTopRightRadius: ScaleFont(30),
    padding: ScaleFont(30),
    paddingBottom: ScaleFont(30),
    maxHeight: WINDOW_HEIGHT * 0.6,
  },
  summaryCard: {
    width: '100%',
    borderWidth: ScaleFont(2),
    borderColor: AppColors.blue_007,
    borderRadius: ScaleFont(12),
    overflow: 'hidden',
    paddingVertical: ScaleFont(14),
  },
  summaryFade: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: ScaleFont(12),
    opacity: 1,
  },
  summaryInner: {
    paddingHorizontal: ScaleFont(14),
  },
  countryName: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(20),
    color: AppColors.blue_003,
    textAlign: 'left',
  },
  subtitlesRow: {
    marginTop: ScaleFont(6),
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: ScaleFont(8),
    alignItems: 'center',
  },
  subtitleText: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: AppColors.blue_003,
  },
  dot: {
    width: ScaleFont(3),
    height: ScaleFont(3),
    borderRadius: ScaleFont(3),
    backgroundColor: AppColors.blue_003,
  },
  dashedDivider: {
    marginTop: ScaleFont(12),
    borderBottomWidth: ScaleFont(1),
    borderBottomColor: AppColors.blue_022,
    borderStyle: 'dashed',
  },
  summaryBottomRow: {
    marginTop: ScaleFont(12),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  guaranteeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(8),
    flexShrink: 1,
  },
  productIcon: {
    width: ScaleFont(16),
    height: ScaleFont(16),
  },
  guaranteeText: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: AppColors.green_002,
  },
  validityPill: {
    backgroundColor: AppColors.blue_002,
    paddingVertical: ScaleFont(4),
    paddingLeft: ScaleFont(12),
    paddingRight: ScaleFont(14),
    borderTopLeftRadius: ScaleFont(100),
    borderBottomLeftRadius: ScaleFont(100),
    marginRight: -ScaleFont(14),
  },
  validityText: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(10),
    color: AppColors.blue_003,
  },
  title: {
    marginTop: ScaleFont(20),
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(16),
    color: AppColors.blue_003,
    textAlign: 'left',
    width: '100%',
  },
  cardsGrid: {
    paddingTop: ScaleFont(20),
  },
  cardsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: ScaleFont(20),
  },
  travelerCard: {
    width: '47%',
    backgroundColor: AppColors.black_057,
    borderRadius: ScaleFont(14),
    paddingHorizontal: ScaleFont(12),
    paddingVertical: ScaleFont(10),
    gap: ScaleFont(10),
    marginBottom: ScaleFont(20),
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(10),
  },
  userIcon: {
    width: ScaleFont(26),
    height: ScaleFont(26),
  },
  cardTitleBlock: {
    gap: ScaleFont(3),
  },
  cardTitle: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(14),
    color: AppColors.blue_003,
  },
  cardSubtitle: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(10),
    color: AppColors.black_011,
  },
  cardDivider: {
    height: ScaleFont(1),
    backgroundColor: AppColors.blue_007,
    width: '100%',
  },
  cardBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  priceText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(14),
    color: AppColors.blue_003,
  },
  chevron: {
    width: ScaleFont(7),
    height: ScaleFont(12),
    tintColor: AppColors.blue_003,
  },
});

