import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  Image,
  ActivityIndicator,
  Animated,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import { useTranslation } from 'react-i18next';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Images } from '../../assets/images';
import { AppColors } from '../../common/Colors';
import {
  getSkuDetails,
  toModalSku,
  toModalSkuFromPdpOption,
  unwrapSkuDetails,
} from '../../services/b2cService';
import type { PdpVisaOption } from '../../services/b2cTypes';
import { resolveStoredTravellerContext } from '../../utils/travellerContext';
import {
  formatEntryTypeLabel,
  formatProcessingType,
  formatPurposeLabel,
  formatStayDurationLabel,
  formatStayWindowLabel,
  formatValidityBadge,
  formatValidityValue,
  formatVisaModeLabel,
  isAdultTravelerType,
} from '../../utils/pdpDisplay';

interface VisaOption {
  id: string;
  label: string;
  value: string;
  available: boolean;
  disabled?: boolean;
  skuCode?: string;
}

interface VisaCategory {
  id: string;
  label: string;
  description: string;
  options: VisaOption[];
}

interface VisaDetails {
  price: string;
  visaType: string;
  getDate: string;
  validity: string;
  processingTime: string;
  stayValidity?: string;
  skuId?: string;
  skuCode?: string;
  purposeCode?: string;
  mode?: string;
  isPrimary?: boolean;
  inclusions?: unknown[];
  exclusions?: unknown[];
  validityValue?: string;
}

interface SkuResponse {
  entityId?: string;
  skuId: string;
  code: string;
  isoCode2: string;
  purposeCode: string;
  stayDuration: string;
  validity: string;
  entryType: string;
  mode: string;
  modeLabel?: string;
  purposeLabel?: string;
  stayDurationLabel?: string;
  validityLabel?: string;
  entryTypeLabel?: string;
  stayWindowLabel?: string;
  processingName?: string;
  processingLabel?: string;
  processingDays?: number;
  skuPricing: number;
  status: string;
  deliveryDate: string;
  stayWindow: string;
  isPrimary: boolean;
  currencyCode?: string;
  hasPrice?: boolean;
  inclusions?: unknown[];
  exclusions?: unknown[];
  setToastVisible?: (visible: boolean) => void;
  setToastMessage?: (message: string) => void;
}

interface Props {
  visible: boolean;
  onClose: () => void;
  currentVisa: VisaDetails;
  onVisaUpdate: (visa: VisaDetails) => void;
  currentSelections?: Record<string, string>;
  onShowToast?: () => void;
  countryName: string;
  isoCode2: string;
  entityId?: string;
  pdpOptions?: PdpVisaOption[];
  setToastVisible: (visible: boolean) => void;
  setToastMessage: (message: string) => void;
}

const skuFieldMap: Record<string, keyof SkuResponse> = {
  purpose: 'purposeCode',
  duration: 'stayDuration',
  validity: 'validity',
  entry: 'entryType',
  window: 'stayWindow',
};

const ShimmerPlaceholder: React.FC<{ width: number; height: number }> = ({
  width,
  height,
}) => {
  const animatedValue = new Animated.Value(0);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, []);

  const opacity = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return (
    <Animated.View
      style={[
        styles.shimmerBox,
        {
          width: ScaleFont(width),
          height: ScaleFont(height),
          opacity,
        },
      ]}
    />
  );
};

const VisaSelectionModal: React.FC<Props> = ({
  visible,
  onClose,
  currentVisa,
  onVisaUpdate,
  currentSelections,
  onShowToast,
  countryName,
  isoCode2,
  entityId,
  pdpOptions = [],
  setToastVisible,
  setToastMessage,
}) => {
  const [selectedOptions, setSelectedOptions] = useState<
    Record<string, string>
  >({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showInfo, setShowInfo] = useState<string | null>(null);
  const [infoButtonPositions, setInfoButtonPositions] = useState<
    Record<string, number>
  >({});
  const { t } = useTranslation();
  const [previewVisa, setPreviewVisa] = useState<VisaDetails>(currentVisa);
  const [visaCategories, setVisaCategories] = useState<VisaCategory[]>([]);
  const [allSkuData, setAllSkuData] = useState<SkuResponse[]>([]);
  const [availableOptions, setAvailableOptions] = useState<Set<string>>(
    new Set(),
  );
  const initialSelectionsRef = useRef<Record<string, string> | null>(null);

  // Category descriptions
  const categoryDescriptions: Record<string, string> = {
    purpose: t('purpose'),
    duration: t('duration'),
    validity: t('validity'),
    entry: t('entry'),
    window: t('window'),
  };

  // Format delivery date
  const formatDeliveryDate = (dateString: string): string => {
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.toLocaleDateString('en-US', { month: 'short' });
    const year = date.getFullYear();
    return `${t('get_date')} ${day} ${month} ${year}`;
  };

  const hasSelectionChanged = (): boolean => {
    const initial = initialSelectionsRef.current;
    const current = selectedOptions;

    if (!initial) return true; // treat as changed if no initial

    // Compare all 5 keys
    const keys: (keyof typeof current)[] = [
      'purpose',
      'duration',
      'validity',
      'entry',
      'window',
    ];
    return keys.some(key => current[key] !== initial[key]);
  };

  const deliveryDateFromDays = (days?: number) => {
    if (!days || days <= 0) return undefined;
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date.toISOString();
  };

  const formatSkuPrice = (sku?: Pick<SkuResponse, 'skuPricing' | 'currencyCode' | 'hasPrice'>) => {
    if (!sku || sku.hasPrice === false || sku.skuPricing <= 0) {
      return 'Price unavailable';
    }
    if (sku.currencyCode === 'INR') {
      return `₹${sku.skuPricing}`;
    }
    return `${sku.currencyCode || ''} ${sku.skuPricing}`.trim();
  };

  const toSelectionsFromSku = (sku: SkuResponse) => ({
    purpose: sku.purposeCode,
    duration: sku.stayDuration,
    validity: sku.validity,
    entry: sku.entryType,
    window: sku.stayWindow,
    mode: sku.mode,
  });

  const toVisaDetailsFromSku = (sku: SkuResponse): VisaDetails => {
    const purpose = formatPurposeLabel(sku.purposeLabel, sku.purposeCode);
    const mode = formatVisaModeLabel(sku.modeLabel, sku.mode);
    const stayDuration = formatStayDurationLabel(
      sku.stayDurationLabel,
      sku.stayDuration,
    );
    const entryType = formatEntryTypeLabel(sku.entryTypeLabel, sku.entryType);
    const validityValue = formatValidityValue(sku.validityLabel, sku.validity);

    return {
      price: formatSkuPrice(sku),
      visaType: [
        [purpose, mode].filter(Boolean).join(' '),
        stayDuration,
        entryType,
      ].filter(Boolean).join(' • '),
      getDate: formatDeliveryDate(sku.deliveryDate),
      validity: formatValidityBadge(sku.validityLabel, sku.validity),
      validityValue,
      processingTime:
        sku.processingName ||
        formatProcessingType(sku.processingLabel, undefined) ||
        'Standard',
      stayValidity: formatStayWindowLabel(sku.stayWindowLabel, sku.stayWindow),
      skuId: sku.skuId,
      skuCode: sku.code,
      mode: sku.mode,
      purposeCode: sku.purposeCode,
      isPrimary: sku.isPrimary,
      inclusions: sku.inclusions || [],
      exclusions: sku.exclusions || [],
    };
  };

  const findPdpOptionForSku = (sku: SkuResponse) =>
    pdpOptions.find(
      option =>
        (sku.code && option.SkuCode === sku.code) ||
        (sku.skuId && option.SkuId === sku.skuId),
    );

  const enrichSkuFromPdpOption = (sku: SkuResponse): SkuResponse => {
    const option = findPdpOptionForSku(sku);
    if (!option) return sku;

    const processingDays =
      option.GetVisaDays ||
      option.ProcessingMaxDays ||
      option.ProcessingMinDays ||
      sku.processingDays;

    return {
      ...sku,
      purposeLabel: option.PurposeLabel || sku.purposeLabel,
      stayDurationLabel: option.StayDurationLabel || sku.stayDurationLabel,
      validityLabel: option.ValidityLabel || sku.validityLabel,
      entryTypeLabel: option.EntryTypeLabel || sku.entryTypeLabel,
      stayWindowLabel: option.StayWindowLabel || sku.stayWindowLabel,
      modeLabel: option.VisaModeLabel || sku.modeLabel,
      processingName: option.ProcessingName || sku.processingName,
      processingLabel: option.ProcessingLabel || sku.processingLabel,
      processingDays,
      skuPricing: option.Price ?? sku.skuPricing,
      currencyCode: option.CurrencyCode || sku.currencyCode,
      deliveryDate: deliveryDateFromDays(processingDays) || sku.deliveryDate,
      inclusions: option.Inclusions || sku.inclusions || [],
      exclusions: option.Exclusions || sku.exclusions || [],
    };
  };

  const selectLowestPricedSku = (skus: SkuResponse[]) => {
    const pricedSkus = skus.filter(sku => sku.hasPrice !== false && sku.skuPricing > 0);
    const candidates = pricedSkus.length > 0 ? pricedSkus : skus;
    return candidates.reduce(
      (min, sku) => (sku.skuPricing < min.skuPricing ? sku : min),
      candidates[0],
    );
  };

  const applySelectedSku = (sku: SkuResponse) => {
    const selections = toSelectionsFromSku(sku);
    setSelectedOptions(selections);
    setPreviewVisa(toVisaDetailsFromSku(sku));
    return selections;
  };

  const findSkuForCurrentVisa = (skus: SkuResponse[]) => {
    const currentCode = (
      currentVisa?.skuCode ||
      currentVisa?.skuId ||
      ''
    ).trim().toLowerCase();
    if (currentCode) {
      const matchedByCode = skus.find(
        sku =>
          sku.code.toLowerCase() === currentCode ||
          sku.skuId.toLowerCase() === currentCode,
      );
      if (matchedByCode) return matchedByCode;
    }

    if (currentSelections) {
      const matchedBySelection = skus.find(sku =>
        (!currentSelections.purpose || sku.purposeCode === currentSelections.purpose) &&
        (!currentSelections.duration || sku.stayDuration === currentSelections.duration) &&
        (!currentSelections.validity || sku.validity === currentSelections.validity) &&
        (!currentSelections.entry || sku.entryType === currentSelections.entry) &&
        (!currentSelections.window || sku.stayWindow === currentSelections.window),
      );
      if (matchedBySelection) return matchedBySelection;
    }

    return undefined;
  };

  const buildAvailableOptions = (skus: SkuResponse[], purposeCode?: string) => {
    const allOptions = new Set<string>();
    const scopedSkus = purposeCode
      ? skus.filter(sku => sku.purposeCode === purposeCode)
      : skus;

	    scopedSkus.forEach(sku => {
	      if (sku.purposeCode) allOptions.add(sku.purposeCode);
	      if (sku.stayDuration) allOptions.add(sku.stayDuration);
	      if (sku.validity) allOptions.add(sku.validity);
	      if (sku.entryType) allOptions.add(sku.entryType);
	      if (sku.stayWindow) allOptions.add(sku.stayWindow);
	    });

    return allOptions;
  };

  const matchSkuForSelection = (
    selection: Record<string, string>,
    preferredCategoryId?: string,
  ) => {
    if (allSkuData.length === 0) return undefined;

    const preferredField = preferredCategoryId
      ? skuFieldMap[preferredCategoryId]
      : undefined;
    const preferredValue = preferredCategoryId
      ? selection[preferredCategoryId]
      : undefined;

	    const candidates = allSkuData.filter(sku => {
	      if (sku.status.toUpperCase() !== 'ACTIVE') return false;
      if (selection.purpose && sku.purposeCode !== selection.purpose) return false;
      if (preferredField && preferredValue && sku[preferredField] !== preferredValue) {
        return false;
      }
      return true;
    });

    let best: { sku: SkuResponse; score: number } | undefined;
    candidates.forEach(sku => {
      const score = [
        ['purpose', sku.purposeCode],
        ['duration', sku.stayDuration],
        ['validity', sku.validity],
        ['entry', sku.entryType],
        ['window', sku.stayWindow],
      ].reduce(
        (total, [key, value]) => total + (selection[key] && selection[key] === value ? 1 : 0),
        0,
      );

      if (
        !best ||
        score > best.score ||
        (score === best.score && sku.skuPricing < best.sku.skuPricing)
      ) {
        best = { sku, score };
      }
    });

    return best?.sku;
  };

  // Fetch initial visa selection data - UPDATED
  const fetchVisaSelection = async () => {
    setLoading(true);
    setError(null);

    try {
      // Single source of truth: derive the selectable SKUs from the PDP
      // aggregate the PDP screen already fetched (mirrors web's
      // PdpView.options). No second /v1/visa/sku/details round-trip, and
      // child/infant fares can never enter selection. Fall back to
      // /v1/visa/sku/details only when the PDP aggregate carried no options.
      let activeSkus: SkuResponse[];
      if (pdpOptions.length > 0) {
        activeSkus = pdpOptions
          .map(option => toModalSkuFromPdpOption(option, isoCode2) as SkuResponse)
          .filter(sku => sku.status.toUpperCase() === 'ACTIVE');
      } else {
        const travellerContext = await resolveStoredTravellerContext();
        const response = await getSkuDetails({
          IsoCode2: isoCode2,
          Nationality: travellerContext.nationalityCode || '',
          Residency: travellerContext.residencyCode || '',
        });
        const details = unwrapSkuDetails(response);
        activeSkus = (details.Pricing?.Skus || [])
          .filter(sku => isAdultTravelerType(sku.TravelerType))
          .map(sku => toModalSku(sku, details) as SkuResponse)
          .map(enrichSkuFromPdpOption)
          .filter(sku => sku.status.toUpperCase() === 'ACTIVE');
      }
	      setAllSkuData(activeSkus);

	      const initialSku =
	        findSkuForCurrentVisa(activeSkus) ||
	        activeSkus.find(sku => sku.isPrimary) ||
	        activeSkus[0];

	      if (initialSku) {
	        const initialSelections = applySelectedSku(initialSku);
	        initialSelectionsRef.current = initialSelections;
	      } else {
	        // No SKUs at all
	        setSelectedOptions({});
        initialSelectionsRef.current = {};
      }

      // Build categories from active SKUs
	      buildCategoriesFromSkus(activeSkus);

	      setAvailableOptions(buildAvailableOptions(activeSkus, initialSku?.purposeCode));
    } catch (err: any) {
      console.error('Error fetching visa selection:', err);
      setError(err.message || 'Failed to load visa options');
    } finally {
      setLoading(false);
    }
  };

  // Build categories from SKU data
  const buildCategoriesFromSkus = (skus: SkuResponse[]) => {
    const purposeMap = new Map<string, string>();
    const durationMap = new Map<string, string>();
    const validityMap = new Map<string, string>();
    const entryMap = new Map<string, string>();
    const windowMap = new Map<string, string>();

	    skus.forEach(sku => {
	      if (sku.purposeCode) purposeMap.set(sku.purposeCode, formatPurposeLabel(sku.purposeLabel, sku.purposeCode));
	      if (sku.stayDuration) durationMap.set(sku.stayDuration, formatStayDurationLabel(sku.stayDurationLabel, sku.stayDuration));
	      if (sku.validity) validityMap.set(sku.validity, formatValidityValue(sku.validityLabel, sku.validity));
	      if (sku.entryType) entryMap.set(sku.entryType, formatEntryTypeLabel(sku.entryTypeLabel, sku.entryType));
	      if (sku.stayWindow) windowMap.set(sku.stayWindow, formatStayWindowLabel(sku.stayWindowLabel, sku.stayWindow));
	    });

    const categories: VisaCategory[] = [
      {
        id: 'purpose',
        label: t('visa_purpose'),
        description: categoryDescriptions.purpose,
        options: Array.from(purposeMap.entries()).map(([purpose, label], idx) => ({
          id: `purpose-${idx}`,
          label,
          value: purpose,
          available: true,
        })),
      },
      {
        id: 'duration',
        label: t('stay_duration'),
        description: categoryDescriptions.duration,
        options: Array.from(durationMap.entries()).map(([duration, label], idx) => ({
          id: `duration-${idx}`,
          label,
          value: duration,
          available: true,
        })),
      },
      {
        id: 'validity',
        label: t('validity_period'),
        description: categoryDescriptions.validity,
        options: Array.from(validityMap.entries()).map(([validity, label], idx) => ({
          id: `validity-${idx}`,
          label,
          value: validity,
          available: true,
        })),
      },
      {
        id: 'entry',
        label: t('entry_type'),
        description: categoryDescriptions.entry,
        options: Array.from(entryMap.entries()).map(([entry, label], idx) => ({
          id: `entry-${idx}`,
          label,
          value: entry,
          available: true,
        })),
      },
      {
        id: 'window',
        label: t('stay_window'),
        description: categoryDescriptions.window,
        options: Array.from(windowMap.entries()).map(([window, label], idx) => ({
          id: `window-${idx}`,
          label,
          value: window,
          available: true,
        })),
      },
    ].filter(category => category.options.length > 0);

    setVisaCategories(categories);
  };

	  // Handle option selection
	  const handleOptionSelect = (categoryId: string, optionValue: string) => {
	    if (categoryId === 'purpose') {
	      const purposeSpecificSkus = allSkuData.filter(
	        sku =>
	          sku.purposeCode === optionValue &&
	          sku.status.toUpperCase() === 'ACTIVE',
	      );
	      setAvailableOptions(buildAvailableOptions(allSkuData, optionValue));

	      if (purposeSpecificSkus.length > 0) {
	        applySelectedSku(selectLowestPricedSku(purposeSpecificSkus));
	        return;
	      } else {
	        setSelectedOptions({ purpose: optionValue });
	        setPreviewVisa({
	          price: 'Price unavailable',
	          visaType: `${optionValue} • Select options`,
	          getDate: 'Select all options',
	          validity: '--',
          processingTime: '3 days',
          stayValidity: '--',
          skuCode: '',
          mode: '',
        });
        return;
      }
    }

    // Get latest selections but update the current one
    const currentPurpose = selectedOptions.purpose;
    if (!currentPurpose) return; // No purpose yet; can't proceed

	    const skuField = skuFieldMap[categoryId];
	    if (!skuField) return; // invalid categoryId, safe exit

	    const nextSelection = {
	      ...selectedOptions,
	      [categoryId]: optionValue,
	    };
	    const matchingSku = matchSkuForSelection(nextSelection, categoryId);

	    if (matchingSku) {
	      applySelectedSku(matchingSku);
	    }
	  };

  // Get valid options considering available options from API
  const getValidOptions = (categoryId: string): VisaOption[] => {
    const category = visaCategories.find(cat => cat.id === categoryId);
    if (!category) return [];

    return category.options.map(option => ({
      ...option,
      disabled:
        categoryId === 'purpose' ? false : !availableOptions.has(option.value),
    }));
  };

  // Reset to initial state
  const resetToInitialState = () => {
    fetchVisaSelection();
  };

  // Initialize when modal opens
  useEffect(() => {
    if (visible) {
      fetchVisaSelection();
    }
  }, [visible]);

  const handleInfoPress = (categoryId: string) => {
    setShowInfo(showInfo === categoryId ? null : categoryId);
  };

  const handleDismissTooltip = () => {
    if (showInfo !== null) {
      setShowInfo(null);
    }
    return false;
  };

  const handleContinue = () => {
    onVisaUpdate(previewVisa);
    onClose();
    onShowToast?.();
    setToastVisible(true);
    setToastMessage(t('requirements_updated_toast'));
  };

  const handleRetry = () => {
    setError(null);
    fetchVisaSelection();
  };

  const renderCategory = (category: VisaCategory) => {
    const validOptions = getValidOptions(category.id);
    const selectedValue = selectedOptions[category.id];

    return (
      <View key={category.id} style={styles.categoryContainer}>
        <View style={styles.categoryHeader}>
          <Text style={styles.categoryLabel}>{category.label}</Text>
          <TouchableOpacity
            onPress={() => handleInfoPress(category.id)}
            onLayout={event => {
              const { x } = event.nativeEvent.layout;
              setInfoButtonPositions(prev => ({ ...prev, [category.id]: x }));
            }}
          >
            <Image
              source={Images.informationIcon}
              style={styles.infoIcon}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>

        {showInfo === category.id && (
          <View style={styles.tooltipContainer}>
            <View style={[styles.tooltipBox, { left: 50 }]}>
              <View
                style={[
                  styles.tooltipTopGap,
                  {
                    left:
                      (infoButtonPositions[category.id] || 0) -
                      50 +
                      ScaleFont(5),
                    width: ScaleFont(16),
                  },
                ]}
              />
              <Text style={styles.tooltipText}>{category.description}</Text>
            </View>

            <View
              style={[
                styles.tooltipArrowBorder,
                {
                  left: (infoButtonPositions[category.id] || 0) + ScaleFont(5),
                },
              ]}
            />

            <View
              style={[
                styles.tooltipArrow,
                {
                  left: (infoButtonPositions[category.id] || 0) + ScaleFont(6),
                },
              ]}
            />
          </View>
        )}

        <View style={styles.optionsContainer}>
          {validOptions.map(option => (
            <TouchableOpacity
              key={option.id}
              style={[
                styles.optionChip,
                option.disabled
                  ? styles.disabledChip
                  : selectedValue === option.value && styles.selectedChip,
              ]}
              onPress={() =>
                !option.disabled &&
                handleOptionSelect(category.id, option.value)
              }
              disabled={option.disabled}
            >
              <Text
                style={[
                  styles.optionText,
                  selectedValue === option.value &&
                    !option.disabled &&
                    styles.selectedOptionText,
                  option.disabled && styles.disabledOptionText,
                ]}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  const renderShimmer = () => (
    <View style={styles.shimmerContainer}>
      {[1, 2, 3, 4, 5].map(index => (
        <View key={index} style={styles.shimmerCategory}>
          <ShimmerPlaceholder width={100} height={16} />
          <View style={styles.shimmerOptionsRow}>
            <ShimmerPlaceholder width={80} height={32} />
            <ShimmerPlaceholder width={80} height={32} />
            <ShimmerPlaceholder width={80} height={32} />
          </View>
        </View>
      ))}
    </View>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <SafeAreaView
        style={styles.modalOverlay}
        onStartShouldSetResponderCapture={handleDismissTooltip}
      >
        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
          <Icon name="close" size={24} color={AppColors.black} />
        </TouchableOpacity>
        <View style={styles.modalContainer}>
          {/* Visa Details Card */}
          <View style={styles.visaDetailsCard}>
            <LinearGradient
              colors={[AppColors.blue_039, AppColors.white_018, AppColors.white]}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={styles.gradientTop}
            />
            <View style={styles.cardContent}>
              <View style={styles.priceRow}>
                <Text style={styles.priceText}>{previewVisa.price}</Text>
              </View>
              <Text style={styles.visaTypeText}>{previewVisa.visaType}</Text>
              {previewVisa.stayValidity && (
                <Text style={styles.subVisaInfoText}>
                  {previewVisa.stayValidity}
                </Text>
              )}

              <View style={styles.dottedDivider} />
              <View style={styles.bottomRow}>
                <View style={styles.getVisaRow}>
                  <Image
                    source={Images.productIcon}
                    style={styles.productIcon}
                    resizeMode="contain"
                  />
                  <Text style={styles.getVisaText}>{previewVisa.getDate}</Text>
                </View>
                {!!previewVisa.validity && (
                  <View style={styles.validityBadge}>
                    <Text style={styles.validityText}>
                      {previewVisa.validity}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          </View>

          <View style={styles.selectionTitleContainer}>
            <Text style={styles.selectionTitle} numberOfLines={2}>
              {t('select_visa_for')} {countryName}
            </Text>
            <TouchableOpacity
              onPress={resetToInitialState}
              style={styles.resetButton}
            >
              <Text style={styles.resetText}>{t('reset')}</Text>
            </TouchableOpacity>
          </View>

          {/* Content */}
          <ScrollView
            style={styles.content}
            showsVerticalScrollIndicator={false}
          >
            {error && (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{error}</Text>
                <TouchableOpacity
                  style={styles.retryButton}
                  onPress={handleRetry}
                >
                  <Text style={styles.retryButtonText}>{t('retry')}</Text>
                </TouchableOpacity>
              </View>
            )}

            {loading ? renderShimmer() : visaCategories.map(renderCategory)}
          </ScrollView>

          {/* Footer */}
          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.continueButton}
              onPress={handleContinue}
              disabled={false}
            >
              {loading ? (
                <ActivityIndicator color={AppColors.white} size="small" />
              ) : (
                <Text style={styles.continueButtonText}>{t('continue')}</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

export default VisaSelectionModal;

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: AppColors.black_066,
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: AppColors.white,
    borderTopLeftRadius: ScaleFont(30),
    borderTopRightRadius: ScaleFont(30),
    height: '90%',
    paddingTop: ScaleFont(30),
    paddingHorizontal: ScaleFont(10),
  },
  closeButton: {
    alignSelf: 'center',
    width: ScaleFont(35),
    height: ScaleFont(35),
    borderRadius: ScaleFont(20),
    backgroundColor: AppColors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: ScaleFont(10),
  },
  visaDetailsCard: {
    marginHorizontal: ScaleFont(20),
    marginBottom: ScaleFont(20),
    borderRadius: ScaleFont(12),
    borderWidth: ScaleFont(2),
    borderColor: AppColors.blue_007,
    overflow: 'hidden',
    position: 'relative',
  },
  gradientTop: {
    position: 'absolute',
    top: ScaleFont(0),
    left: ScaleFont(0),
    right: ScaleFont(0),
    height: '45%',
    zIndex: 0,
  },
  cardContent: {
    padding: ScaleFont(14),
    zIndex: 1,
    backgroundColor: 'transparent',
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceText: {
    fontSize: ScaleFont(20),
    color: AppColors.blue_004,
    fontFamily: Fonts.PoppinsSemiBold,
  },
  visaTypeText: {
    fontSize: ScaleFont(12),
    color: AppColors.blue_004,
    marginTop: ScaleFont(4),
    fontFamily: Fonts.PoppinsRegular,
  },
  subVisaInfoText: {
    fontSize: ScaleFont(12),
    color: AppColors.blue_003,
    fontFamily: Fonts.PoppinsRegular,
    marginTop: ScaleFont(2),
  },
  dottedDivider: {
    borderBottomColor: AppColors.blue_022,
    borderBottomWidth: ScaleFont(1),
    borderStyle: 'dashed',
    marginVertical: ScaleFont(10),
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  getVisaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  productIcon: {
    width: ScaleFont(16),
    height: ScaleFont(16),
  },
  getVisaText: {
    color: AppColors.green_002,
    marginLeft: ScaleFont(6),
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
  },
  validityBadge: {
    backgroundColor: AppColors.blue_040,
    marginLeft: ScaleFont(50),
    borderTopLeftRadius: ScaleFont(20),
    borderBottomLeftRadius: ScaleFont(20),
    paddingHorizontal: ScaleFont(15),
    paddingVertical: ScaleFont(6),
    alignSelf: 'flex-end',
  },
  validityText: {
    color: AppColors.blue_041,
    fontSize: ScaleFont(10),
    marginRight: ScaleFont(10),
    fontFamily: Fonts.PoppinsMedium,
  },
  selectionTitle: {
    flex: 1,
    marginRight: ScaleFont(10),
    fontSize: ScaleFont(16),
    fontFamily: Fonts.PoppinsSemiBold,
    color: AppColors.blue_004,
  },
  resetText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.blue_015,
  },
  resetButton: {
    flexShrink: 0,
  },
  selectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: ScaleFont(20),
    marginBottom: ScaleFont(15),
  },
  content: {
    flex: 1,
    paddingHorizontal: ScaleFont(20),
  },
  categoryContainer: {
    marginBottom: ScaleFont(15),
    position: 'relative',
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: ScaleFont(10),
  },
  categoryLabel: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.blue_003,
  },
  infoIcon: {
    width: ScaleFont(15),
    height: ScaleFont(15),
    marginLeft: ScaleFont(6),
    marginBottom: ScaleFont(1),
    tintColor: AppColors.blue_003,
  },
  tooltipContainer: {
    position: 'absolute',
    top: ScaleFont(28),
    zIndex: 10,
    alignItems: 'flex-start',
    marginRight: ScaleFont(50),
  },
  tooltipArrowBorder: {
    position: 'absolute',
    top: ScaleFont(-8),
    width: 0,
    height: 0,
    borderLeftWidth: ScaleFont(8),
    borderRightWidth: ScaleFont(8),
    borderBottomWidth: ScaleFont(8),
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: AppColors.blue_003,
    zIndex: 5,
  },
  tooltipArrow: {
    position: 'absolute',
    top: ScaleFont(-6.5),
    width: 0,
    height: 0,
    borderLeftWidth: ScaleFont(7),
    borderRightWidth: ScaleFont(7),
    borderBottomWidth: ScaleFont(7),
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: AppColors.white,
    zIndex: 6,
  },
  tooltipBox: {
    backgroundColor: AppColors.white,
    padding: ScaleFont(10),
    borderRadius: ScaleFont(8),
    borderWidth: ScaleFont(0.4),
    borderColor: AppColors.blue_003,
    zIndex: 3,
    position: 'relative',
    overflow: 'hidden',
  },
  tooltipTopGap: {
    position: 'absolute',
    top: -ScaleFont(0.4),
    height: ScaleFont(0.8),
    backgroundColor: AppColors.white,
    zIndex: 4,
  },
  tooltipText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.blue_003,
    lineHeight: ScaleFont(16),
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: ScaleFont(5),
  },
  optionChip: {
    paddingHorizontal: ScaleFont(10),
    height: ScaleFont(32),
    borderRadius: ScaleFont(10),
    borderWidth: ScaleFont(1),
    borderColor: AppColors.blue_007,
    borderStyle: 'solid', // <-- add this
    marginRight: ScaleFont(8),
    marginBottom: ScaleFont(8),
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  selectedChip: {
    backgroundColor: AppColors.blue_002,
    borderColor: AppColors.blue_015,
    borderWidth: ScaleFont(1),
    borderStyle: 'solid', // <-- add this
  },
  disabledChip: {
    backgroundColor: AppColors.black_003,
    borderColor: AppColors.blue_012,
    borderStyle: 'dashed',
    opacity: 0.6,
  },
  optionText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.blue_003,
    lineHeight: ScaleFont(14),
    textAlign: 'center',
  },
  selectedOptionText: {
    color: AppColors.blue_015,
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
  },
  disabledOptionText: {
    color: AppColors.black_004,
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
  },
  footer: {
    paddingTop: ScaleFont(10),
    paddingBottom: ScaleFont(20),
    backgroundColor: AppColors.white,
    paddingHorizontal: ScaleFont(20),
  },
  continueButton: {
    backgroundColor: AppColors.blue_015,
    paddingHorizontal: ScaleFont(32),
    paddingVertical: ScaleFont(12),
    borderRadius: ScaleFont(10),
    borderStartEndRadius: ScaleFont(10),
    borderEndEndRadius: ScaleFont(10),
    borderBottomWidth: ScaleFont(6),
    borderBottomColor: AppColors.blue_010,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledButton: {
    backgroundColor: AppColors.blue_012,
    borderBottomWidth: ScaleFont(6),
    borderBottomColor: AppColors.black_001,
  },
  continueButtonText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.white,
  },
  errorContainer: {
    backgroundColor: AppColors.red_008,
    padding: ScaleFont(12),
    borderRadius: ScaleFont(8),
    marginBottom: ScaleFont(16),
  },
  errorText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.red_009,
    textAlign: 'center',
    marginBottom: ScaleFont(8),
  },
  retryButton: {
    backgroundColor: AppColors.blue_015,
    paddingHorizontal: ScaleFont(16),
    paddingVertical: ScaleFont(8),
    borderRadius: ScaleFont(6),
    alignSelf: 'center',
  },
  retryButtonText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.white,
  },
  shimmerContainer: {
    marginBottom: ScaleFont(20),
  },
  shimmerCategory: {
    marginBottom: ScaleFont(20),
  },
  shimmerOptionsRow: {
    flexDirection: 'row',
    marginTop: ScaleFont(10),
    gap: ScaleFont(10),
  },
  shimmerBox: {
    backgroundColor: AppColors.white_001,
    borderRadius: ScaleFont(8),
  },
});
