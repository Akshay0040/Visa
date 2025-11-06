import React, { useEffect, useState } from 'react';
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
import visaSelectionMockData from '../../data/visaSelectionMockData.json';
import { useTranslation } from 'react-i18next';
import Icon from 'react-native-vector-icons/MaterialIcons';

interface VisaOption {
  id: string;
  label: string;
  value: string;
  available: boolean;
  disabled?: boolean;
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
}

interface Props {
  visible: boolean;
  onClose: () => void;
  currentVisa: VisaDetails;
  onVisaUpdate: (visa: VisaDetails) => void;
  currentSelections?: Record<string, string>;
  onShowToast?: () => void;
  countryName: string
}

// NEW: Shimmer Component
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
  countryName
}) => {
  const [selectedOptions, setSelectedOptions] = useState<
    Record<string, string>
  >({
    purpose: 'tourist',
    duration: '30',
    validity: '60',
    entry: 'single',
    window: '90',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showInfo, setShowInfo] = useState<string | null>(null);
  const [infoButtonPositions, setInfoButtonPositions] = useState<
    Record<string, number>
  >({});
  const { t } = useTranslation();
  const [previewVisa, setPreviewVisa] = useState<VisaDetails>(currentVisa);

  // Load data from mock data file
  const visaCategories: VisaCategory[] = visaSelectionMockData.visaCategories;

  // NEW: Parse current visa to extract selections
  const parseVisaToSelections = (visa: VisaDetails): Record<string, string> => {
    const defaultSelections = {
      purpose: 'tourist',
      duration: '30',
      validity: '60',
      entry: 'single',
      window: '90',
    };

    // If currentSelections are provided, use them directly
    if (currentSelections) {
      return currentSelections;
    }

    // Otherwise, try to parse from visaType string
    const visaTypeLower = visa.visaType.toLowerCase();
    const validityMatch = visa.validity.match(/\d+/);

    // Extract purpose
    if (visaTypeLower.includes('tourist')) {
      defaultSelections.purpose = 'tourist';
    } else if (visaTypeLower.includes('business')) {
      defaultSelections.purpose = 'business';
    } else if (visaTypeLower.includes('medical')) {
      defaultSelections.purpose = 'medical';
    } else if (visaTypeLower.includes('transit')) {
      defaultSelections.purpose = 'transit';
    }

    // Extract duration
    const durationMatch = visaTypeLower.match(/(\d+)\s*days/);
    if (durationMatch) {
      defaultSelections.duration = durationMatch[1];
    }

    // Extract entry type
    if (visaTypeLower.includes('single')) {
      defaultSelections.entry = 'single';
    } else if (visaTypeLower.includes('multiple')) {
      defaultSelections.entry = 'multiple';
    }

    // Extract validity
    if (validityMatch) {
      defaultSelections.validity = validityMatch[0];
    }

    return defaultSelections;
  };

  // Pricing and details logic based on mock data
  const calculateVisaDetails = (
    options: Record<string, string>,
  ): VisaDetails => {
    const { basePrice, modifiers, processingTimes } =
      visaSelectionMockData.pricingRules;
    let price = basePrice;

    // Apply price modifiers from mock data
    Object.entries(modifiers).forEach(([category, categoryModifiers]) => {
      const selectedValue = options[category];
      if (
        selectedValue &&
        categoryModifiers[selectedValue as keyof typeof categoryModifiers] !==
          undefined
      ) {
        price +=
          categoryModifiers[selectedValue as keyof typeof categoryModifiers];
      }
    });

    const processingDays =
      (processingTimes as any)[options.purpose] || processingTimes.default;
    const getDate = new Date();
    getDate.setDate(getDate.getDate() + processingDays);

    const validWindowOptions = getValidOptions('window', options);
    const stayWindowOption = validWindowOptions.find(
      opt => opt.value === options.window && !opt.disabled,
    );

    return {
      price: `₹${price}`,
      visaType: `${
        options.purpose.charAt(0).toUpperCase() + options.purpose.slice(1)
      } e-Visa • ${options.duration} days • ${
        options.entry.charAt(0).toUpperCase() + options.entry.slice(1)
      } Entry`,
      getDate: `Get on ${getDate.getDate()} ${getDate.toLocaleDateString(
        'en-US',
        { month: 'short' },
      )} ${getDate.getFullYear()}`,
      validity: `Validity: ${options.validity} days`,
      processingTime: `${processingDays} days`,
      stayValidity: stayWindowOption ? stayWindowOption.label : '',
    };
  };

  // Filter valid combinations based on mock data availability
  const getValidOptions = (
    categoryId: string,
    currentSelections: Record<string, string>,
  ): VisaOption[] => {
    const category = visaCategories.find(cat => cat.id === categoryId);
    if (!category) return [];

    return category.options.map(option => {
      // Check if option is available in mock data
      const isAvailable = option.available;

      // Additional business logic for valid combinations
      let disabled = !isAvailable;

      if (
        categoryId === 'duration' &&
        currentSelections.purpose === 'transit' &&
        option.value !== '14'
      ) {
        disabled = true;
      }
      if (
        categoryId === 'entry' &&
        currentSelections.purpose === 'transit' &&
        option.value === 'multiple'
      ) {
        disabled = true;
      }
      if (
        categoryId === 'duration' &&
        currentSelections.purpose === 'tourist' &&
        option.value === '90'
      ) {
        disabled = true;
      }
      if (
        categoryId === 'validity' &&
        currentSelections.duration === '14' &&
        option.value === '180'
      ) {
        disabled = true;
      }
      if (
        categoryId === 'window' &&
        currentSelections.duration === '14' &&
        option.value === '90'
      ) {
        disabled = true;
      }
      if (
        categoryId === 'window' &&
        currentSelections.purpose === 'transit' &&
        option.value !== '30'
      ) {
        disabled = true;
      }

      return { ...option, disabled };
    });
  };

  const handleOptionSelect = (categoryId: string, optionValue: string) => {
    const newSelections = { ...selectedOptions, [categoryId]: optionValue };
    setSelectedOptions(newSelections);

    // Update modal's top card preview instantly
    const updatedVisa = calculateVisaDetails(newSelections);
    setPreviewVisa(updatedVisa);
  };

  const resetToInitialState = () => {
    const initialSelections = parseVisaToSelections(currentVisa);
    setSelectedOptions(initialSelections);
    setPreviewVisa(currentVisa);
  };

  // UPDATED: Initialize with current visa selections when modal opens
  useEffect(() => {
    if (visible) {
      const initialSelections = parseVisaToSelections(currentVisa);
      setSelectedOptions(initialSelections);
      setPreviewVisa(currentVisa);
    }
  }, [visible, currentVisa]);

  const handleInfoPress = (categoryId: string) => {
    setShowInfo(showInfo === categoryId ? null : categoryId);
  };

  const handleContinue = () => {
    setLoading(true);
    const updatedVisa = calculateVisaDetails(selectedOptions);

    // Update parent VisaInfoCard
    onVisaUpdate(updatedVisa);

    setTimeout(() => {
      setLoading(false);
      onClose();
      onShowToast?.(); 
    }, 1200);
  };

  const handleRetry = () => {
    setError(null);
    handleContinue();
  };

  const renderCategory = (category: VisaCategory) => {
    const validOptions = getValidOptions(category.id, selectedOptions);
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

        <View
          style={styles.optionsContainer}
          key={`${category.id}-${JSON.stringify(selectedOptions)}`}
        >
          {validOptions.map(option => (
            <TouchableOpacity
              key={`${option.id}-${option.disabled}`}
              style={[
                styles.optionChip,
                selectedValue === option.value &&
                  !option.disabled &&
                  styles.selectedChip,
                option.disabled && styles.disabledChip,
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

  // NEW: Render shimmer effect
  const renderShimmer = () => (
    <View style={styles.shimmerContainer}>
      {[1, 2, 3, 4].map(index => (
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
          {/* Visa Details Card - matches VisaInfoCard design exactly */}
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
              {previewVisa.stayValidity ? (
                <Text style={styles.subVisaInfoText}>
                  {previewVisa.stayValidity}
                </Text>
              ) : null}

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

            {/* NEW: Show shimmer when loading */}
            {loading ? renderShimmer() : visaCategories.map(renderCategory)}

            {/* Footer */}
            <View style={styles.footer}>
              <TouchableOpacity
                style={[
                  styles.continueButton,
                  loading && styles.disabledButton,
                ]}
                onPress={handleContinue}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={styles.continueButtonText}>{t('continue')}</Text>
                )}
              </TouchableOpacity>
            </View>
          </ScrollView>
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
    height: '80%',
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
  closeButtonText: {
    fontFamily: Fonts.PoppinsBold,
    fontSize: ScaleFont(16),
    color: '#000000',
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
    paddingBottom: ScaleFont(20),
    backgroundColor: '#FFFFFF',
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
    backgroundColor: '#86bdfc',
    borderBottomColor: '#6aa8f7',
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
  // NEW: Shimmer styles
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
  subVisaInfoText: {
    fontSize: ScaleFont(12),
    color: '#00366B',
    fontFamily: Fonts.PoppinsRegular,
    marginTop: ScaleFont(2),
  },
});
