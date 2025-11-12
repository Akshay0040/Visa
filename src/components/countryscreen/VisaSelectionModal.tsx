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
import ApiService from '../../services/ApiService';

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
  skuCode?: string;
  mode?: string;
}

interface SkuResponse {
  entityId: string;
  skuId: string;
  code: string;
  isoCode2: string;
  purposeCode: string;
  stayDuration: string;
  validity: string;
  entryType: string;
  mode: string;
  skuPricing: number;
  status: string;
  deliveryDate: string;
  stayWindow: string;
  isPrimary: boolean;
  setToastVisible: (visible: boolean) => void;
  setToastMessage: (message: string) => void;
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
  entityId: string;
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
  setToastVisible,
  setToastMessage,
}) => {
  const [selectedOptions, setSelectedOptions] = useState<
    Record<string, string>
  >({});
  const [loading, setLoading] = useState(false);
  const [fetchingOptions, setFetchingOptions] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showInfo, setShowInfo] = useState<string | null>(null);
  const [infoButtonPositions, setInfoButtonPositions] = useState<
    Record<string, number>
  >({});
  const { t } = useTranslation();
  const [previewVisa, setPreviewVisa] = useState<VisaDetails>(currentVisa);
  const [visaCategories, setVisaCategories] = useState<VisaCategory[]>([]);
  const [allSkuData, setAllSkuData] = useState<SkuResponse[]>([]);
  const [selectedSkuCode, setSelectedSkuCode] = useState<string>('');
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

  // Build SKU code from selections - find exact match or construct
  const buildSkuCode = (selections: Record<string, string>): string => {
    // First try to find exact matching SKU from all data
    const matchingSku = allSkuData.find(sku => {
      return (
        sku.purposeCode === selections.purpose &&
        sku.stayDuration === selections.duration &&
        sku.entryType === selections.entry &&
        sku.validity === selections.validity &&
        sku.stayWindow === selections.window
      );
    });

    if (matchingSku) {
      return matchingSku.code;
    }

    // If no exact match, try partial matches to find closest SKU
    const partialMatch = allSkuData.find(sku => {
      return (
        sku.purposeCode === selections.purpose &&
        sku.stayDuration === selections.duration &&
        sku.entryType === selections.entry
      );
    });

    if (partialMatch) {
      return partialMatch.code;
    }

    // Fallback: construct SKU code (though this shouldn't happen with proper data)
    const purposeMap: Record<string, string> = {
      'Tourist Visa': 'TOUR',
      'Business Visa': 'BUSI',
      'Medical Visa': 'MEDI',
      'Transit Visa': 'TRAN',
      'Student Visa': 'STUDT',
    };

    const entryMap: Record<string, string> = {
      'Single Entry': 'SINGL',
      'Multiple Entry': 'MULTI',
    };

    const durationMap: Record<string, string> = {
      '14 Days': '14D',
      '30 Days': '30D',
      '90 Days': '90D',
      '180 Days': '180D',
    };

    const purpose = purposeMap[selections.purpose] || 'TOUR';
    const duration = durationMap[selections.duration] || '30D';
    const entry = entryMap[selections.entry] || 'SINGL';

    return `${isoCode2}_${purpose}_${duration}_${entry}_003`;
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

  // Fetch initial visa selection data - UPDATED
  const fetchVisaSelection = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await ApiService.request<{
        context: any;
        response: SkuResponse[];
        error: any;
      }>(
        `v1/sku/visaselection?entityId=68df7149872198361965b962&isoCode2=${isoCode2}`,
        {},
        'GET',
      );

      if (response.error) {
        throw new Error(response.error.message || 'Failed to fetch visa data');
      }

      const activeSkus = response.response.filter(
        sku => sku.status === 'ACTIVE',
      );
      setAllSkuData(activeSkus);

      // Find primary SKU
      const primarySku = activeSkus.find(sku => sku.isPrimary);

      if (primarySku) {
        // Set initial selections from primary SKU
        const initialSelections = {
          purpose: primarySku.purposeCode,
          duration: primarySku.stayDuration,
          validity: primarySku.validity,
          entry: primarySku.entryType,
          window: primarySku.stayWindow,
        };

        setSelectedOptions(initialSelections);
        initialSelectionsRef.current = initialSelections;
        setSelectedSkuCode(primarySku.code);

        // Update preview visa
        const visaDetails: VisaDetails = {
          price: `₹${primarySku.skuPricing}`,
          visaType: `${primarySku.purposeCode} ${primarySku.mode} • ${primarySku.stayDuration} • ${primarySku.entryType}`,
          getDate: formatDeliveryDate(primarySku.deliveryDate),
          validity: primarySku.validity,
          processingTime: '3 days',
          stayValidity: primarySku.stayWindow,
          skuCode: primarySku.code,
          mode: primarySku.mode,
        };

        setPreviewVisa(visaDetails);
      } else if (activeSkus.length > 0) {
        // Fallback to first SKU
        const fallbackSku = activeSkus[0];
        const fallbackSelections = {
          purpose: fallbackSku.purposeCode,
          duration: fallbackSku.stayDuration,
          validity: fallbackSku.validity,
          entry: fallbackSku.entryType,
          window: fallbackSku.stayWindow,
        };
        setSelectedOptions(fallbackSelections);
        initialSelectionsRef.current = fallbackSelections;
        setSelectedSkuCode(fallbackSku.code);
        // ... update preview as needed
      } else {
        // No SKUs at all
        setSelectedOptions({});
        initialSelectionsRef.current = {};
      }

      // Build categories from active SKUs
      buildCategoriesFromSkus(activeSkus);

      // Set available options based on the primary SKU's purposeCode
      const allOptions = new Set<string>();
      if (primarySku) {
        const purposeSpecificSkus = activeSkus.filter(
          sku => sku.purposeCode === primarySku.purposeCode,
        );

        purposeSpecificSkus.forEach(sku => {
          allOptions.add(sku.purposeCode);
          allOptions.add(sku.stayDuration);
          allOptions.add(sku.validity);
          allOptions.add(sku.entryType);
          allOptions.add(sku.stayWindow);
        });
      } else {
        // Fallback: if no primary SKU, add all options
        activeSkus.forEach(sku => {
          allOptions.add(sku.purposeCode);
          allOptions.add(sku.stayDuration);
          allOptions.add(sku.validity);
          allOptions.add(sku.entryType);
          allOptions.add(sku.stayWindow);
        });
      }

      setAvailableOptions(allOptions);
    } catch (err: any) {
      console.error('Error fetching visa selection:', err);
      setError(err.message || 'Failed to load visa options');
    } finally {
      setLoading(false);
    }
  };

  // Build categories from SKU data
  const buildCategoriesFromSkus = (skus: SkuResponse[]) => {
    const purposeSet = new Set<string>();
    const durationSet = new Set<string>();
    const validitySet = new Set<string>();
    const entrySet = new Set<string>();
    const windowSet = new Set<string>();

    skus.forEach(sku => {
      purposeSet.add(sku.purposeCode);
      durationSet.add(sku.stayDuration);
      validitySet.add(sku.validity);
      entrySet.add(sku.entryType);
      windowSet.add(sku.stayWindow);
    });

    const categories: VisaCategory[] = [
      {
        id: 'purpose',
        label: t('visa_purpose'),
        description: categoryDescriptions.purpose,
        options: Array.from(purposeSet).map((purpose, idx) => ({
          id: `purpose-${idx}`,
          label: purpose,
          value: purpose,
          available: true,
        })),
      },
      {
        id: 'duration',
        label: t('stay_duration'),
        description: categoryDescriptions.duration,
        options: Array.from(durationSet).map((duration, idx) => ({
          id: `duration-${idx}`,
          label: duration,
          value: duration,
          available: true,
        })),
      },
      {
        id: 'validity',
        label: t('validity_period'),
        description: categoryDescriptions.validity,
        options: Array.from(validitySet).map((validity, idx) => ({
          id: `validity-${idx}`,
          label: validity,
          value: validity,
          available: true,
        })),
      },
      {
        id: 'entry',
        label: t('entry_type'),
        description: categoryDescriptions.entry,
        options: Array.from(entrySet).map((entry, idx) => ({
          id: `entry-${idx}`,
          label: entry,
          value: entry,
          available: true,
        })),
      },
      {
        id: 'window',
        label: t('stay_window'),
        description: categoryDescriptions.window,
        options: Array.from(windowSet).map((window, idx) => ({
          id: `window-${idx}`,
          label: window,
          value: window,
          available: true,
        })),
      },
    ];

    setVisaCategories(categories);
  };

  // Fetch visa by SKU code - CORRECTED
  const fetchVisaBySku = async (skuCode: string) => {
    try {
      const response = await ApiService.request<{
        context: any;
        response: SkuResponse[];
        error: any;
      }>(`v1/sku/visaselectionbycode?skucode=${skuCode}`, {}, 'GET', true);

      if (response.error) {
        throw new Error(
          response.error.message || 'Failed to fetch visa details',
        );
      }

      // Filter only ACTIVE status SKUs
      const activeSkus = response.response.filter(
        sku => sku.status === 'ACTIVE',
      );

      // Find primary SKU if exists
      const primarySku = activeSkus.find(sku => sku.isPrimary);

      // If primary SKU exists, auto-select its options
      if (primarySku) {
        const autoSelections = {
          purpose: primarySku.purposeCode,
          duration: primarySku.stayDuration,
          validity: primarySku.validity,
          entry: primarySku.entryType,
          window: primarySku.stayWindow,
        };
        setSelectedOptions(autoSelections);
        setSelectedSkuCode(primarySku.code);
      }

      // Update available options based on the selected purposeCode
      const selectedPurpose =
        primarySku?.purposeCode || activeSkus[0]?.purposeCode;

      const newAvailableOptions = new Set<string>();

      // Add options from SKUs that match the selected purposeCode
      if (selectedPurpose) {
        const purposeSpecificSkus = allSkuData.filter(
          sku => sku.purposeCode === selectedPurpose && sku.status === 'ACTIVE',
        );

        purposeSpecificSkus.forEach(sku => {
          newAvailableOptions.add(sku.purposeCode);
          newAvailableOptions.add(sku.stayDuration);
          newAvailableOptions.add(sku.validity);
          newAvailableOptions.add(sku.entryType);
          newAvailableOptions.add(sku.stayWindow);
        });
      }

      // If no options were found for the selected purpose, fallback to all active options
      if (newAvailableOptions.size === 0) {
        activeSkus.forEach(sku => {
          newAvailableOptions.add(sku.purposeCode);
          newAvailableOptions.add(sku.stayDuration);
          newAvailableOptions.add(sku.validity);
          newAvailableOptions.add(sku.entryType);
          newAvailableOptions.add(sku.stayWindow);
        });
      }

      setAvailableOptions(newAvailableOptions);

      // Update preview with primary SKU or first active SKU
      const displaySku = primarySku || activeSkus[0];

      if (displaySku) {
        const visaDetails: VisaDetails = {
          price: `₹${displaySku.skuPricing}`,
          visaType: `${displaySku.purposeCode} • ${displaySku.stayDuration} • ${displaySku.entryType}`,
          getDate: formatDeliveryDate(displaySku.deliveryDate),
          validity: displaySku.validity,
          processingTime: '3 days',
          stayValidity: displaySku.stayWindow,
          skuCode: displaySku.code,
          mode: displaySku.mode,
        };

        setPreviewVisa(visaDetails);
      }
    } catch (err: any) {
      console.error('Error fetching visa by SKU:', err);
    }
  };

  // Handle option selection
  const handleOptionSelect = (categoryId: string, optionValue: string) => {
    if (categoryId === 'purpose') {
      // Existing code: when purpose changes, auto-select the lowest priced SKU for that purpose
      const purposeSpecificSkus = allSkuData.filter(
        sku => sku.purposeCode === optionValue && sku.status === 'ACTIVE',
      );
      const newAvailableOptions = new Set<string>();
      purposeSpecificSkus.forEach(sku => {
        newAvailableOptions.add(sku.purposeCode);
        newAvailableOptions.add(sku.stayDuration);
        newAvailableOptions.add(sku.validity);
        newAvailableOptions.add(sku.entryType);
        newAvailableOptions.add(sku.stayWindow);
      });
      setAvailableOptions(newAvailableOptions);

      if (purposeSpecificSkus.length > 0) {
        const minPricingSku = purposeSpecificSkus.reduce(
          (min, sku) => (sku.skuPricing < min.skuPricing ? sku : min),
          purposeSpecificSkus[0],
        );
        const cheapestSelections = {
          purpose: minPricingSku.purposeCode,
          duration: minPricingSku.stayDuration,
          validity: minPricingSku.validity,
          entry: minPricingSku.entryType,
          window: minPricingSku.stayWindow,
        };
        setSelectedOptions(cheapestSelections);
        setSelectedSkuCode(minPricingSku.code);
        setPreviewVisa({
          price: `₹${minPricingSku.skuPricing}`,
          visaType: `${minPricingSku.purposeCode} • ${minPricingSku.stayDuration} • ${minPricingSku.entryType}`,
          getDate: formatDeliveryDate(minPricingSku.deliveryDate),
          validity: minPricingSku.validity,
          processingTime: '3 days',
          stayValidity: minPricingSku.stayWindow,
          skuCode: minPricingSku.code,
          mode: minPricingSku.mode,
        });
        return;
      } else {
        setSelectedOptions({ purpose: optionValue });
        setSelectedSkuCode('');
        setPreviewVisa({
          price: '₹--',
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

    const matchingSkus = allSkuData.filter(
      sku =>
        sku.status === 'ACTIVE' &&
        sku.purposeCode === currentPurpose &&
        sku[skuField] === optionValue,
    );

    if (matchingSkus.length > 0) {
      // Out of these, pick the SKU with the lowest price
      const minPricingSku = matchingSkus.reduce(
        (min, sku) => (sku.skuPricing < min.skuPricing ? sku : min),
        matchingSkus[0],
      );

      // Use all its option values for new selections
      const newSelections = {
        purpose: minPricingSku.purposeCode,
        duration: minPricingSku.stayDuration,
        validity: minPricingSku.validity,
        entry: minPricingSku.entryType,
        window: minPricingSku.stayWindow,
      };
      setSelectedOptions(newSelections);
      setSelectedSkuCode(minPricingSku.code);

      setPreviewVisa({
        price: `₹${minPricingSku.skuPricing}`,
        visaType: `${minPricingSku.purposeCode} • ${minPricingSku.stayDuration} • ${minPricingSku.entryType}`,
        getDate: formatDeliveryDate(minPricingSku.deliveryDate),
        validity: minPricingSku.validity,
        processingTime: '3 days',
        stayValidity: minPricingSku.stayWindow,
        skuCode: minPricingSku.code,
        mode: minPricingSku.mode,
      });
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

  const handleContinue = () => {
    onVisaUpdate(previewVisa);
    onClose();
    onShowToast?.();
    setToastVisible(true);
    setToastMessage(t('requirements_updated_toast'));
  };

  const isContinueEnabled = !loading && hasSelectionChanged();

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
              source={require('../../assets/info.png')}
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
      <View style={styles.modalOverlay}>
        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
          <Icon name="close" size={24} color="#000000" />
        </TouchableOpacity>
        <View style={styles.modalContainer}>
          {/* Visa Details Card */}
          <View style={styles.visaDetailsCard}>
            <LinearGradient
              colors={['#E9F3FF', '#F7FBFF', '#FFFFFF']}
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
                    source={require('../../assets/product_icon.png')}
                    style={styles.productIcon}
                    resizeMode="contain"
                  />
                  <Text style={styles.getVisaText}>{previewVisa.getDate}</Text>
                </View>
                <View style={styles.validityBadge}>
                  <Text style={styles.validityText}>
                    {previewVisa.validity}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.selectionTitleContainer}>
            <Text style={styles.selectionTitle}>
              {t('select_visa_for')} {countryName}
            </Text>
            <TouchableOpacity onPress={resetToInitialState}>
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
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={styles.continueButtonText}>{t('continue')}</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default VisaSelectionModal;

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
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
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: ScaleFont(10),
  },
  visaDetailsCard: {
    marginHorizontal: ScaleFont(20),
    marginBottom: ScaleFont(20),
    borderRadius: ScaleFont(12),
    borderWidth: ScaleFont(2),
    borderColor: '#F2F2F8',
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
    padding: ScaleFont(16),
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
    color: '#003669',
    fontFamily: Fonts.PoppinsSemiBold,
  },
  visaTypeText: {
    fontSize: ScaleFont(12),
    color: '#003669',
    marginTop: ScaleFont(4),
    fontFamily: Fonts.PoppinsRegular,
  },
  subVisaInfoText: {
    fontSize: ScaleFont(12),
    color: '#00366B',
    fontFamily: Fonts.PoppinsRegular,
    marginTop: ScaleFont(2),
  },
  dottedDivider: {
    borderBottomColor: '#C7D7E6',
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
    color: '#07A654',
    marginLeft: ScaleFont(6),
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
  },
  validityBadge: {
    backgroundColor: '#E8F1FF',
    marginLeft: ScaleFont(50),
    borderTopLeftRadius: ScaleFont(20),
    borderBottomLeftRadius: ScaleFont(20),
    paddingHorizontal: ScaleFont(15),
    paddingVertical: ScaleFont(6),
    alignSelf: 'flex-end',
  },
  validityText: {
    color: '#003366',
    fontSize: ScaleFont(10),
    marginRight: ScaleFont(10),
    fontFamily: Fonts.PoppinsMedium,
  },
  selectionTitle: {
    fontSize: ScaleFont(16),
    fontFamily: Fonts.PoppinsSemiBold,
    color: '#003669',
  },
  resetText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
    color: '#0080FF',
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
    color: '#00366B',
  },
  infoIcon: {
    width: ScaleFont(15),
    height: ScaleFont(15),
    marginLeft: ScaleFont(6),
    marginBottom: ScaleFont(1),
    tintColor: '#00366B',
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
    borderBottomColor: '#00366B',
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
    borderBottomColor: '#fff',
    zIndex: 6,
  },
  tooltipBox: {
    backgroundColor: '#FFFFFF',
    padding: ScaleFont(10),
    borderRadius: ScaleFont(8),
    borderWidth: ScaleFont(0.4),
    borderColor: '#00366B',
    zIndex: 3,
    position: 'relative',
    overflow: 'hidden',
  },
  tooltipTopGap: {
    position: 'absolute',
    top: -ScaleFont(0.4),
    height: ScaleFont(0.8),
    backgroundColor: '#FFFFFF',
    zIndex: 4,
  },
  tooltipText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: '#00366B',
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
    borderColor: '#F2F2F8',
    borderStyle: 'solid', // <-- add this
    marginRight: ScaleFont(8),
    marginBottom: ScaleFont(8),
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  selectedChip: {
    backgroundColor: '#E6F2FF',
    borderColor: '#0080FF',
    borderWidth: ScaleFont(1),
    borderStyle: 'solid', // <-- add this
  },
  disabledChip: {
    backgroundColor: '#EAEAEB',
    borderColor: '#BDBFC1',
    borderStyle: 'dashed',
    opacity: 0.6,
  },
  optionText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: '#00366B',
    lineHeight: ScaleFont(14),
    textAlign: 'center',
  },
  selectedOptionText: {
    color: '#0080FF',
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
  },
  disabledOptionText: {
    color: '#9D9FA3',
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
  },
  footer: {
    paddingTop: ScaleFont(10),
    paddingBottom: ScaleFont(20),
    backgroundColor: '#FFFFFF',
    paddingHorizontal: ScaleFont(20),
  },
  continueButton: {
    backgroundColor: '#0080FF',
    paddingHorizontal: ScaleFont(32),
    paddingVertical: ScaleFont(12),
    borderRadius: ScaleFont(10),
    borderStartEndRadius: ScaleFont(10),
    borderEndEndRadius: ScaleFont(10),
    borderBottomWidth: ScaleFont(6),
    borderBottomColor: '#0868cfff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledButton: {
    backgroundColor: '#BDBFC1',
    borderBottomWidth: ScaleFont(6),
    borderBottomColor: '#0000001c',
  },
  continueButtonText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: '#fff',
  },
  errorContainer: {
    backgroundColor: '#FFEBEE',
    padding: ScaleFont(12),
    borderRadius: ScaleFont(8),
    marginBottom: ScaleFont(16),
  },
  errorText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: '#D32F2F',
    textAlign: 'center',
    marginBottom: ScaleFont(8),
  },
  retryButton: {
    backgroundColor: '#0080FF',
    paddingHorizontal: ScaleFont(16),
    paddingVertical: ScaleFont(8),
    borderRadius: ScaleFont(6),
    alignSelf: 'center',
  },
  retryButtonText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
    color: '#FFFFFF',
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
    backgroundColor: '#E0E0E0',
    borderRadius: ScaleFont(8),
  },
});
