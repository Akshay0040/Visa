import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  Image,
  ActivityIndicator,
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
}

interface Props {
  visible: boolean;
  onClose: () => void;
  currentVisa: VisaDetails;
  onVisaUpdate: (visa: VisaDetails) => void;
}

const VisaSelectionModal: React.FC<Props> = ({
  visible,
  onClose,
  currentVisa,
  onVisaUpdate,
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
  
  // Load data from mock data file
  const visaCategories: VisaCategory[] = visaSelectionMockData.visaCategories;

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

    // Update visa details immediately
    const updatedVisa = calculateVisaDetails(newSelections);
    onVisaUpdate(updatedVisa);
  };

  const handleInfoPress = (categoryId: string) => {
    setShowInfo(showInfo === categoryId ? null : categoryId);
  };

  // const handleContinue = () => {
  //   setLoading(true);
  //   setError(null);

  //   // Simulate API call with error handling
  //   setTimeout(() => {
  //     // Simulate random API failure for testing
  //     if (Math.random() < 0.1) {
  //       // 10% chance of failure
  //       setError('Unable to fetch visa details. Please try again.');
  //       setLoading(false);
  //     } else {
  //       setLoading(false);
  //       onClose();
  //     }
  //   }, 500);
  // };

  const handleContinue = () => {
    onClose();             // just close modal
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
          <View
            style={[
              styles.tooltipContainer,
              // { width: ScaleFont(280) }, // keeps box width same
            ]}
          >
            {/* Tooltip Box shifted to right with 20px padding from screen */}
            <View style={[styles.tooltipBox, { left: 50 }]}>
              {/* White gap to hide border where triangle connects */}
              <View style={[
                styles.tooltipTopGap,
                { 
                  left: (infoButtonPositions[category.id] || 0) - 50 + ScaleFont(5),
                  width: ScaleFont(16)
                }
              ]} />
              
              <Text style={styles.tooltipText}>{category.description}</Text>
            </View>

            {/* Triangle Border */}
            <View
              style={[
                styles.tooltipArrowBorder,
                {
                  left: (infoButtonPositions[category.id] || 0) + ScaleFont(5),
                },
              ]}
            />

            {/* Inner White Triangle */}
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

        <View style={styles.optionsContainer} key={`${category.id}-${JSON.stringify(selectedOptions)}`}>
          {validOptions.map(option => (
            <TouchableOpacity
              key={`${option.id}-${option.disabled}`}
              style={[
                styles.optionChip,
                selectedValue === option.value && !option.disabled && styles.selectedChip,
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
                  selectedValue === option.value && !option.disabled && styles.selectedOptionText,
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

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
          {/* <Text style={styles.closeButtonText}>✕</Text> */}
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
                <Text style={styles.priceText}>{currentVisa.price}</Text>
              </View>
              <Text style={styles.visaTypeText}>{currentVisa.visaType}</Text>
              <View style={styles.dottedDivider} />
              <View style={styles.bottomRow}>
                <View style={styles.getVisaRow}>
                  <Image
                    source={require('../../assets/product_icon.png')}
                    style={styles.productIcon}
                    resizeMode="contain"
                  />
                  <Text style={styles.getVisaText}>{currentVisa.getDate}</Text>
                </View>
                <View style={styles.validityBadge}>
                  <Text style={styles.validityText}>
                    {currentVisa.validity}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* Selection Title */}
          <Text style={styles.selectionTitle}>{t('select_visa_for')} Germany</Text>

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
                  <Text style={styles.retryButtonText}>Retry</Text>
                </TouchableOpacity>
              </View>
            )}

            {loading && (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#4A90E2" />
                <Text style={styles.loadingText}>Fetching visa details...</Text>
              </View>
            )}

            {!loading && visaCategories.map(renderCategory)}
            {/* Footer */}
            <View style={styles.footer}>
              <TouchableOpacity style={styles.continueButton} onPress={handleContinue}>
                <Text style={styles.continueButtonText}>Continue</Text>
              </TouchableOpacity>
              {/* <TouchableOpacity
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
                  <Text style={styles.continueButtonText}>Continue</Text>
                )}
              </TouchableOpacity> */}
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
  tooltipBorderLeft: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: ScaleFont(0.4),
    backgroundColor: '#00366B',
  },
  tooltipBorderRight: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: ScaleFont(0.4),
    backgroundColor: '#00366B',
  },
  tooltipBorderBottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: ScaleFont(0.4),
    backgroundColor: '#00366B',
  },
  tooltipBorderTopLeft: {
    position: 'absolute',
    left: 0,
    top: 0,
    height: ScaleFont(0.4),
    backgroundColor: '#00366B',
  },
  tooltipBorderTopRight: {
    position: 'absolute',
    top: 0,
    right: 0,
    height: ScaleFont(0.4),
    backgroundColor: '#00366B',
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
    backgroundColor: '#CCCCCC',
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
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: ScaleFont(40),
  },
  loadingText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsRegular,
    color: '#666666',
    marginTop: ScaleFont(12),
  },
});