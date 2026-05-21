import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Modal,
  Dimensions,
  ScrollView,
  Image,
  Platform,
  I18nManager,
  TouchableWithoutFeedback,
} from 'react-native';
import { Fonts } from '../../common/Fonts';
import { ScaleFont } from '../../common/ScaleFonts';
import visaInfo from '../../data/visaInfo.json';
import LinearGradient from 'react-native-linear-gradient';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigations/AppNavigator';
import ChatbotLauncher from './ChatbotLauncher';
import StickyApplyNowBarSkeleton from '../skeletons/StickyApplyNowBarSkeleton';
import Svg, {
  Text as SvgText,
  Defs,
  Rect,
  LinearGradient as SvgLinearGradient,
  Stop,
  Circle,
  RadialGradient,
} from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Images } from '../../assets/images';
import { AppColors } from '../../common/Colors';
const { width: screenWidth } = Dimensions.get('window');

export interface ProcessingOption {
  id: string;
  type: string;
  price: string;
  deliveryTime: string;
  icon: string | null;
}

interface StickyApplyNowBarProps {
  optionsCount?: number;
  onOptionSelect?: (option: ProcessingOption) => void;
  onApplyNow?: () => void;
  hideChatbotLauncher?: boolean;
  isPrimary?: boolean;
  hasVisaData?: boolean;
  loading?: boolean;
  processingOptions?: ProcessingOption[];
  selectedOptionId?: string;
}

type StickyApplyNowBarNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'ApplicationScreen' | 'RequestCallbackScreen'
>;

const StickyApplyNowBar: React.FC<StickyApplyNowBarProps> = ({
  optionsCount = 2,
  onOptionSelect,
  onApplyNow,
  hideChatbotLauncher,
  isPrimary = false,
  hasVisaData = false,
  loading = false,
  processingOptions,
  selectedOptionId,
}) => {
  const navigation = useNavigation<StickyApplyNowBarNavigationProp>();

  const { i18n } = useTranslation();
  const currentLanguage = i18n.language; // e.g., 'en', 'ar'

  const fallbackOptions: ProcessingOption[] =
    currentLanguage === 'ar'
      ? (visaInfo.processingOptionsAR as ProcessingOption[]) || []
      : (visaInfo.processingOptions as ProcessingOption[]) || [];
  const initialOptions =
    processingOptions && processingOptions.length > 0
      ? processingOptions
      : fallbackOptions;

  const [options, setOptions] = useState<ProcessingOption[]>(initialOptions);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [applyContainerHeight, setApplyContainerHeight] = useState(0);
  const { t } = useTranslation();

  const safeAreaInsets = useSafeAreaInsets();

  const visibleOptions = options.slice(0, optionsCount);

  useEffect(() => {
    setOptions(initialOptions);
    setSelectedOption(null);
  }, [processingOptions, currentLanguage]);

  // Set the B2C-selected SKU by default, then fall back to express/first option.
  useEffect(() => {
    if (options.length > 0) {
      const selectedFromPdp = selectedOptionId
        ? options.find(option => option.id === selectedOptionId)
        : undefined;
      const expressVisa = options.find(
        option => option.id === 'express' || option.type.toLowerCase().includes('express')
      );
      const defaultOption = selectedFromPdp || expressVisa || options[0];
      if (defaultOption) {
        if (selectedFromPdp && selectedOption !== selectedFromPdp.id) {
          setSelectedOption(selectedFromPdp.id);
          return;
        }

        const currentSelectedExists = selectedOption && options.find(opt => opt.id === selectedOption);
        if (!currentSelectedExists) {
          setSelectedOption(defaultOption.id);
        }
      }
    }
  }, [options, currentLanguage, selectedOptionId, selectedOption]);

  const handleOptionSelect = (option: ProcessingOption) => {
    setSelectedOption(option.id);
    onOptionSelect?.(option);
  };

  const handleApplyNow = () => {
    if (selectedOption) {
      const option = options.find(opt => opt.id === selectedOption);
      if (option) onOptionSelect?.(option);
    }
    onApplyNow?.();
  };

  const openModal = () => setIsModalVisible(true);
  const closeModal = () => setIsModalVisible(false);

  const renderRadioButton = (isSelected: boolean) => (
    <View
      style={[
        styles.radioButton,
        isSelected
          ? styles.radioButtonSelected
          : { borderColor: AppColors.black_029, backgroundColor: AppColors.black_030 },
      ]}
    >
      {isSelected && <View style={styles.radioButtonInner} />}
    </View>
  );

  const renderIcon = (iconUrl: string | null) => {
    if (!iconUrl) return null;
    return (
      <Image
        source={{ uri: iconUrl }}
        style={styles.optionIconImage}
        resizeMode="contain"
      />
    );
  };

  const renderSingleOption = () => {
    const option = visibleOptions[0];
    
    // If no visa data, show only "Request a call back" button
    if (!hasVisaData) {
      return (
        <View>
          <TouchableOpacity
            style={styles.applyNowButton}
            onPress={() => {
              navigation.navigate('RequestCallbackScreen', { visaAvailable: false });
            }}
          >
            <Text style={styles.applyNowButtonText}>
              {t('Request a call back')}
            </Text>
          </TouchableOpacity>
        </View>
      );
    }
    
    // If has data but not primary, show only "Request a call back" button
    if (!isPrimary) {
      return (
        <View>
          <TouchableOpacity
            style={styles.applyNowButton}
            onPress={() => {
              navigation.navigate('RequestCallbackScreen', { visaAvailable: false });
            }}
          >
            <Text style={styles.applyNowButtonText}>
              {t('Request a call back')}
            </Text>
          </TouchableOpacity>
        </View>
      );
    }
    
    // If isPrimary is true, show both buttons
    return (
      <View>
        <Text style={styles.optionDeliveryTime}>{option.deliveryTime}</Text>
        <View style={styles.buttonsRow}>
          <TouchableOpacity
            style={[styles.applyNowButton, styles.applyNowButtonInRow]}
            onPress={() => {
              handleApplyNow();
              navigation.navigate('ApplicationScreen');
            }}
          >
            <Text style={styles.applyNowButtonText}>
              {t('apply_now_with')} {option.price}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.requestButton}
            onPress={() => {
              navigation.navigate('RequestCallbackScreen', { visaAvailable: true });
            }}
          >
            <Image
              source={Images.requestIcon}
              style={styles.requestButtonIcon}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderTwoOptions1 = () => (
    <View style={styles.twoOptionsContainer}>
      <View style={styles.headerRow}>
        <Text style={styles.headerLeftText}>{t('Choose processing speed')}</Text>
        {options.length > 2 && (
          <TouchableOpacity onPress={openModal}>
            <Text style={styles.headerRightText}>{t('view_all')}</Text>
          </TouchableOpacity>
        )}
      </View>
      <View style={styles.optionsRow}>
        {visibleOptions.map(option => (
          <TouchableOpacity
            key={option.id}
            activeOpacity={0.8}
            onPress={() => handleOptionSelect(option)}
          >
            <LinearGradient
              colors={
                selectedOption === option.id
                  ? [AppColors.purple_008, AppColors.blue_053]
                  : [AppColors.white_023, AppColors.white_023]
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[
                styles.optionCard,
                selectedOption === option.id && { padding: ScaleFont(1) },
              ]}
            >
              {selectedOption === option.id ? (
                <LinearGradient
                  colors={[AppColors.purple_007, AppColors.blue_052, AppColors.purple_007]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.optionCardInner}
                >
                  <View style={{ flex: 1 }}>
                    <View style={styles.optionHeader}>
                      <LinearGradient
                        colors={[AppColors.purple_008, AppColors.blue_053]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.checkIconGradientBorder}
                      >
                        <View style={styles.checkIconInner}>
                          <Text
                            style={{
                              color: AppColors.purple_008,
                              fontSize: ScaleFont(8),
                              fontWeight: 'bold',
                            }}
                          >
                            ✓
                          </Text>
                        </View>
                      </LinearGradient>
                      <Text style={styles.optionType}>{option.type}</Text>
                      {renderIcon(option.icon)}
                    </View>
                    <View style={styles.optionDetails}>
                      <Text style={styles.optionPrice}>{option.price}</Text>
                      <Text style={styles.optionDeliveryTime}>
                        {option.deliveryTime}
                      </Text>
                    </View>
                  </View>
                </LinearGradient>
              ) : (
                <View style={styles.optionCardInner}>
                  <View style={styles.optionHeader}>
                    {renderRadioButton(false)}
                    <Text style={styles.optionType}>{option.type}</Text>
                    {renderIcon(option.icon)}
                  </View>
                  <View style={styles.optionDetails}>
                    <Text style={styles.optionPrice}>{option.price}</Text>
                    <Text style={styles.optionDeliveryTime}>
                      {option.deliveryTime}
                    </Text>
                  </View>
                </View>
              )}
            </LinearGradient>
          </TouchableOpacity>
        ))}
      </View>

      {/* Show "Request a call back" button if no visa data or not primary, regardless of selection */}
      {(!hasVisaData || !isPrimary) && (
        <TouchableOpacity
          style={styles.proceedButton}
          onPress={() => {
            navigation.navigate('RequestCallbackScreen', { visaAvailable: false });
          }}
        >
          <Text style={styles.proceedButtonText}>
            {t('Request a call back')}
          </Text>
        </TouchableOpacity>
      )}

      {/* Show both buttons only if isPrimary is true AND an option is selected */}
      {selectedOption && hasVisaData && isPrimary && (
        <View style={styles.buttonsRow}>
          <TouchableOpacity
            style={styles.requestButton}
            onPress={() => {
              navigation.navigate('RequestCallbackScreen', { visaAvailable: true });
            }}
          >
            <Image
              source={Images.requestIcon}
              style={styles.requestButtonIcon}
              resizeMode="contain"
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.proceedButton, styles.proceedButtonInRow]}
            onPress={() => {
              handleApplyNow();
              navigation.navigate('ApplicationScreen');
            }}
          >
            <Text style={styles.proceedButtonText}>
              {t('apply_now_with')}{' '}
              {options.find(opt => opt.id === selectedOption)?.price}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  const renderTwoOptions = () => (
    <View style={styles.twoOptionsContainer}>
      <View style={styles.headerRow}>
        <Text style={styles.headerLeftText}>{t('Choose processing speed')}</Text>
        {options.length > 2 && (
          <TouchableOpacity onPress={openModal}>
            <Text style={styles.headerRightText}>{t('view_all')}</Text>
          </TouchableOpacity>
        )}
      </View>
      <View style={styles.optionsRow}>
        {visibleOptions.map(option => (
          <TouchableOpacity
            key={option.id}
            activeOpacity={0.8}
            onPress={() => handleOptionSelect(option)}
          >
            {selectedOption === option.id ? (
              <View style={styles.optionCard}>
                <Svg
                  width="100%"
                  height="100%"
                  viewBox={`0 0 ${(screenWidth - ScaleFont(75)) / 2} 90`}
                  //  viewBox={`0 0 ${(screenWidth - ScaleFont(75)) / 2} ${newHeight}`}
                  style={StyleSheet.absoluteFillObject}
                  preserveAspectRatio="none"
                >
                  <Defs>
                    <SvgLinearGradient
                      id={`borderGradient-${option.id}`}
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="0%"
                    >
                      <Stop offset="0%" stopColor={AppColors.purple_008} />
                      <Stop offset="100%" stopColor={AppColors.blue_053} />
                    </SvgLinearGradient>
                    <SvgLinearGradient
                      id={`bgGradient-${option.id}`}
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="100%"
                    >
                      <Stop offset="0%" stopColor={AppColors.purple_007} />
                      <Stop offset="50%" stopColor={AppColors.blue_052} />
                      <Stop offset="100%" stopColor={AppColors.purple_007} />
                    </SvgLinearGradient>
                  </Defs>
                  {/* Outer border with gradient */}
                  <Rect
                    x="0"
                    y="0"
                    width={(screenWidth - ScaleFont(75)) / 2}
                    height="80"
                    rx={ScaleFont(8)}
                    fill={`url(#borderGradient-${option.id})`}
                  />
                  {/* Inner background */}
                  <Rect
                    x={ScaleFont(1)}
                    y={ScaleFont(1)}
                    width={(screenWidth - ScaleFont(75)) / 2 - ScaleFont(2)}
                    height={80 - ScaleFont(2)}
                    rx={ScaleFont(7)}
                    fill={`url(#bgGradient-${option.id})`}
                  />
                </Svg>
                <View
                  style={[
                    styles.optionCardInner,
                    styles.optionCardInnerPadding,
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <View style={styles.optionHeader}>
                      {/* Check icon with SVG gradient border */}
                      <View style={styles.checkIconWrapper}>
                        <Svg width={ScaleFont(16)} height={ScaleFont(16)}>
                          <Defs>
                            <SvgLinearGradient
                              id={`checkBorderGradient-${option.id}`}
                              x1="0%"
                              y1="0%"
                              x2="100%"
                              y2="0%"
                            >
                              <Stop offset="0%" stopColor={AppColors.purple_008} />
                              <Stop offset="100%" stopColor={AppColors.blue_053} />
                            </SvgLinearGradient>
                          </Defs>
                          {/* Outer circle with gradient */}
                          <Circle
                            cx={ScaleFont(8)}
                            cy={ScaleFont(8)}
                            r={ScaleFont(7.5)}
                            fill={`url(#checkBorderGradient-${option.id})`}
                          />
                          {/* Inner circle */}
                          <Circle
                            cx={ScaleFont(8)}
                            cy={ScaleFont(8)}
                            r={ScaleFont(6.5)}
                            fill={AppColors.purple_007}
                          />
                        </Svg>
                        <Text style={styles.checkIconText}>✓</Text>
                      </View>
                      <Text style={styles.optionType}>{option.type}</Text>
                      {renderIcon(option.icon)}
                    </View>
                    <View style={styles.optionDetails}>
                      <Text style={styles.optionPrice}>{option.price}</Text>
                      <Text style={styles.optionDeliveryTime}>
                        {option.deliveryTime}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
            ) : (
              <View style={[styles.optionCard, styles.optionCardUnselected]}>
                <View
                  style={[
                    styles.optionCardInner,
                    styles.optionCardInnerPadding,
                  ]}
                >
                  <View style={styles.optionHeader}>
                    {renderRadioButton(false)}
                    <Text style={styles.optionType}>{option.type}</Text>
                    {renderIcon(option.icon)}
                  </View>
                  <View style={styles.optionDetails}>
                    <Text style={styles.optionPrice}>{option.price}</Text>
                    <Text style={styles.optionDeliveryTime}>
                      {option.deliveryTime}
                    </Text>
                  </View>
                </View>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>

      {/* Show "Request a call back" button if no visa data or not primary, regardless of selection */}
      {(!hasVisaData || !isPrimary) && (
        <TouchableOpacity
          style={styles.proceedButton}
          onPress={() => {
            navigation.navigate('RequestCallbackScreen', { visaAvailable: false });
          }}
        >
          <Text style={styles.proceedButtonText}>
            {t('Request a call back')}
          </Text>
        </TouchableOpacity>
      )}

      {/* Show both buttons only if isPrimary is true AND an option is selected */}
      {selectedOption && hasVisaData && isPrimary && (
        <View style={styles.buttonsRow}>
          <TouchableOpacity
            style={[styles.proceedButton, styles.proceedButtonInRow]}
            onPress={() => {
              handleApplyNow();
              navigation.navigate('ApplicationScreen');
            }}
          >
            <Text style={styles.proceedButtonText}>
              {t('apply_now_with')}{' '}
              {options.find(opt => opt.id === selectedOption)?.price}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.requestButton}
            onPress={() => {
              navigation.navigate('RequestCallbackScreen', { visaAvailable: true });
            }}
          >
            <Image
              source={Images.requestIcon}
              style={styles.requestButtonIcon}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
  const renderMultipleOptions = () => (
    <View style={styles.multipleOptionsContainer}>
      <TouchableOpacity style={styles.seeAllButton} onPress={openModal}>
        <Text style={styles.seeAllButtonText}>{t('see_all_options')}</Text>
      </TouchableOpacity>
    </View>
  );

  const renderModal1 = () => (
    <Modal
      visible={isModalVisible}
      transparent
      animationType="slide"
      onRequestClose={closeModal}
    >
      <View style={styles.modalOverlay}>
        <TouchableOpacity style={styles.closeButton} onPress={closeModal}>
          <Text style={styles.closeButtonText}>✕</Text>
        </TouchableOpacity>
        <View style={styles.modalContainer}>
          <ScrollView style={styles.modalContent}>
            <View style={styles.modalOptionsGrid}>
              {options.map(option => (
                <TouchableOpacity
                  key={option.id}
                  activeOpacity={0.8}
                  onPress={() => {
                    handleOptionSelect(option);

                    setOptions(prev => {
                      const expressVisa = prev.find(o =>
                        o.type.toLowerCase().includes('express'),
                      );

                      // Filter out duplicates: selected + express visa
                      const filtered = prev.filter(
                        o => o.id !== option.id && o.id !== expressVisa?.id,
                      );

                      // Build new ordered array
                      let ordered: ProcessingOption[] = [];

                      // If selected is express, still keep it second
                      if (option.type.toLowerCase().includes('express')) {
                        // Pick one item to stay first (previous first, or fallback)
                        const firstOption = filtered[0] || option;
                        ordered = [
                          firstOption,
                          option,
                          ...filtered.filter(o => o.id !== firstOption.id),
                        ];
                      } else {
                        ordered = [option];
                        if (expressVisa) ordered.push(expressVisa);
                        ordered = [...ordered, ...filtered];
                      }

                      return ordered;
                    });

                    closeModal();
                  }}
                >
                  <LinearGradient
                    colors={
                      selectedOption === option.id
                        ? [AppColors.purple_008, AppColors.blue_053]
                        : [AppColors.white_023, AppColors.white_023]
                    }
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={[
                      styles.optionCardModal,
                      selectedOption === option.id && { padding: ScaleFont(1) },
                    ]}
                  >
                    {selectedOption === option.id ? (
                      <LinearGradient
                        colors={[AppColors.purple_007, AppColors.blue_052, AppColors.purple_007]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.optionCardInner}
                      >
                        <View style={{ flex: 1 }}>
                          <View style={styles.optionHeader}>
                            <LinearGradient
                              colors={[AppColors.purple_008, AppColors.blue_053]}
                              start={{ x: 0, y: 0 }}
                              end={{ x: 1, y: 0 }}
                              style={styles.checkIconGradientBorder}
                            >
                              <View style={styles.checkIconInner}>
                                <Text
                                  style={{
                                    color: AppColors.purple_008,
                                    fontSize: ScaleFont(8),
                                    fontWeight: 'bold',
                                  }}
                                >
                                  ✓
                                </Text>
                              </View>
                            </LinearGradient>
                            <Text style={styles.optionType}>{option.type}</Text>
                            {renderIcon(option.icon)}
                          </View>
                          <View style={styles.optionDetails}>
                            <Text style={styles.optionPrice}>
                              {option.price}
                            </Text>
                            <Text style={styles.optionDeliveryTime}>
                              {option.deliveryTime}
                            </Text>
                          </View>
                        </View>
                      </LinearGradient>
                    ) : (
                      <View style={styles.optionCardInner}>
                        <View style={styles.optionHeader}>
                          {renderRadioButton(false)}
                          <Text style={styles.optionType}>{option.type}</Text>
                          {renderIcon(option.icon)}
                        </View>
                        <View style={styles.optionDetails}>
                          <Text style={styles.optionPrice}>{option.price}</Text>
                          <Text style={styles.optionDeliveryTime}>
                            {option.deliveryTime}
                          </Text>
                        </View>
                      </View>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
  const renderModal = () => (
    <Modal
      visible={isModalVisible}
      transparent
      animationType="none"
      onRequestClose={closeModal}
    >
      <TouchableWithoutFeedback onPress={closeModal}>
        <View style={styles.modalOverlay}>
          <TouchableOpacity style={styles.closeButton} onPress={closeModal}>
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
          <View style={styles.modalContainer}>
            <ScrollView style={styles.modalContent}>
              <View style={styles.modalOptionsGrid}>
                {options.map(option => (
                  <TouchableOpacity
                    key={option.id}
                    activeOpacity={0.8}
                    onPress={() => {
                      handleOptionSelect(option);

                      setOptions(prev => {
                        const expressVisa = prev.find(o =>
                          o.type.toLowerCase().includes('express'),
                        );

                        const filtered = prev.filter(
                          o => o.id !== option.id && o.id !== expressVisa?.id,
                        );

                        let ordered: ProcessingOption[] = [];

                        if (option.type.toLowerCase().includes('express')) {
                          const firstOption = filtered[0] || option;
                          ordered = [
                            firstOption,
                            option,
                            ...filtered.filter(o => o.id !== firstOption.id),
                          ];
                        } else {
                          ordered = [option];
                          if (expressVisa) ordered.push(expressVisa);
                          ordered = [...ordered, ...filtered];
                        }

                        return ordered;
                      });

                      closeModal();
                    }}
                  >
                    {selectedOption === option.id ? (
                      <View style={styles.optionCardModal}>
                        <Svg
                          width="100%"
                          height="100%"
                          viewBox={`0 0 ${(screenWidth - ScaleFont(75)) / 2} 80`}
                          style={StyleSheet.absoluteFillObject}
                          preserveAspectRatio="none"
                        >
                          <Defs>
                            <SvgLinearGradient
                              id={`modalBorderGradient-${option.id}`}
                              x1="0%"
                              y1="0%"
                              x2="100%"
                              y2="0%"
                            >
                              <Stop offset="0%" stopColor={AppColors.purple_008} />
                              <Stop offset="100%" stopColor={AppColors.blue_053} />
                            </SvgLinearGradient>
                            <SvgLinearGradient
                              id={`modalBgGradient-${option.id}`}
                              x1="0%"
                              y1="0%"
                              x2="100%"
                              y2="100%"
                            >
                              <Stop offset="0%" stopColor={AppColors.purple_007} />
                              <Stop offset="50%" stopColor={AppColors.blue_052} />
                              <Stop offset="100%" stopColor={AppColors.purple_007} />
                            </SvgLinearGradient>
                          </Defs>
                          {/* Outer border with gradient */}
                          <Rect
                            x="0"
                            y="0"
                            width={(screenWidth - ScaleFont(75)) / 2}
                            height="80"
                            rx={ScaleFont(8)}
                            fill={`url(#modalBorderGradient-${option.id})`}
                          />
                          {/* Inner background */}
                          <Rect
                            x={ScaleFont(1)}
                            y={ScaleFont(1)}
                            width={
                              (screenWidth - ScaleFont(75)) / 2 - ScaleFont(2)
                            }
                            height={80 - ScaleFont(2)}
                            rx={ScaleFont(7)}
                            fill={`url(#modalBgGradient-${option.id})`}
                          />
                        </Svg>
                        <View
                          style={[
                            styles.optionCardInner,
                            styles.optionCardInnerPadding,
                          ]}
                        >
                          <View style={{ flex: 1 }}>
                            <View style={styles.optionHeader}>
                              {/* Check icon with SVG gradient border */}
                              <View style={styles.checkIconWrapper}>
                                <Svg width={ScaleFont(16)} height={ScaleFont(16)}>
                                  <Defs>
                                    <SvgLinearGradient
                                      id={`modalCheckBorderGradient-${option.id}`}
                                      x1="0%"
                                      y1="0%"
                                      x2="100%"
                                      y2="0%"
                                    >
                                      <Stop offset="0%" stopColor={AppColors.purple_008} />
                                      <Stop offset="100%" stopColor={AppColors.blue_053} />
                                    </SvgLinearGradient>
                                  </Defs>
                                  {/* Outer circle with gradient */}
                                  <Circle
                                    cx={ScaleFont(8)}
                                    cy={ScaleFont(8)}
                                    r={ScaleFont(7.5)}
                                    fill={`url(#modalCheckBorderGradient-${option.id})`}
                                  />
                                  {/* Inner circle */}
                                  <Circle
                                    cx={ScaleFont(8)}
                                    cy={ScaleFont(8)}
                                    r={ScaleFont(6.5)}
                                    fill={AppColors.purple_007}
                                  />
                                </Svg>
                                <Text style={styles.checkIconText}>✓</Text>
                              </View>
                              <Text style={styles.optionType}>{option.type}</Text>
                              {renderIcon(option.icon)}
                            </View>
                            <View style={styles.optionDetails}>
                              <Text style={styles.optionPrice}>
                                {option.price}
                              </Text>
                              <Text style={styles.optionDeliveryTime}>
                                {option.deliveryTime}
                              </Text>
                            </View>
                          </View>
                        </View>
                      </View>
                    ) : (
                      <View
                        style={[
                          styles.optionCardModal,
                          styles.optionCardUnselected,
                        ]}
                      >
                        <View
                          style={[
                            styles.optionCardInner,
                            styles.optionCardInnerPadding,
                          ]}
                        >
                          <View style={styles.optionHeader}>
                            {renderRadioButton(false)}
                            <Text style={styles.optionType}>{option.type}</Text>
                            {renderIcon(option.icon)}
                          </View>
                          <View style={styles.optionDetails}>
                            <Text style={styles.optionPrice}>{option.price}</Text>
                            <Text style={styles.optionDeliveryTime}>
                              {option.deliveryTime}
                            </Text>
                          </View>
                        </View>
                      </View>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );

  const renderContent = () => {
    if (visibleOptions.length === 1) return renderSingleOption();
    else if (visibleOptions.length === 2) return renderTwoOptions();
    else return renderMultipleOptions();
  };

  // Show skeleton while loading
  if (loading) {
    return (
      <View style={styles.container}>
        {hideChatbotLauncher === false && (
          <View
            style={[
              styles.chatbotWrapper,
              { bottom: applyContainerHeight + ScaleFont(20) + safeAreaInsets.bottom },
            ]}
          >
            <ChatbotLauncher fromLauncher={true} />
          </View>
        )}
        <StickyApplyNowBarSkeleton />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {hideChatbotLauncher === false && (
        <View
          style={[
            styles.chatbotWrapper,
            { bottom: applyContainerHeight + ScaleFont(20) + safeAreaInsets.bottom },
          ]}
        >
          <ChatbotLauncher fromLauncher={true} />
        </View>
      )}
      <View
        style={styles.applyContainer}
        onLayout={event => {
          const { height } = event.nativeEvent.layout;
          setApplyContainerHeight(height);
        }}
      >
        {renderContent()}
        {renderModal()}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: AppColors.white,
    borderWidth: ScaleFont(1),
    borderColor: AppColors.blue_002,
    paddingHorizontal: ScaleFont(28),
    paddingVertical: ScaleFont(16),
    paddingBottom: ScaleFont(20),
  },
  twoOptionsContainer: {
    alignItems: 'center',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: ScaleFont(12),
  },
  headerLeftText: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: AppColors.blue_003,
  },
  headerRightText: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: AppColors.blue_001,
  },
  optionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  optionCard: {
    borderRadius: ScaleFont(8),
    // width: (screenWidth - ScaleFont(75)) / 2,
    height: 70,
    // maxHeight:75,
    position: 'relative',
  },
  optionCardUnselected: {
    backgroundColor: AppColors.white_023,
  },
  optionCardInner: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  optionCardInnerPadding: {
    paddingHorizontal: ScaleFont(8),
    paddingVertical: ScaleFont(8),
  },
  checkIconWrapper: {
    width: ScaleFont(16),
    height: ScaleFont(16),
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkIconText: {
    position: 'absolute',
    color: AppColors.purple_008,
    fontSize: ScaleFont(9),
    fontWeight: 'bold',
    top: Platform.OS === 'ios' ? ScaleFont(1) : ScaleFont(0),
    textAlign: 'center',
  },
  optionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionType: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: AppColors.blue_003,
    marginLeft: ScaleFont(8),
    flex: 1,
  },
  optionDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginLeft: ScaleFont(22),
    marginTop: ScaleFont(4),
  },
  optionPrice: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: AppColors.blue_003,
    marginRight: ScaleFont(12),
  },
  optionDeliveryTime: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(10),
    color: AppColors.green_002,
    textAlign: 'center',
  },
  seeMoreButton: {
    paddingTop: ScaleFont(10),
  },
  seeMoreButtonText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: AppColors.blue_015,
  },
  buttonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: ScaleFont(10),
    marginTop: ScaleFont(8),
    marginBottom: -ScaleFont(10),
  },
  requestButton: {
    flex: 0,
    paddingVertical: ScaleFont(12),
    borderRadius: ScaleFont(10),
    borderWidth: ScaleFont(1),
    borderColor: AppColors.blue_012,
    backgroundColor: AppColors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderStartEndRadius: ScaleFont(10),
    borderEndEndRadius: ScaleFont(10),
    borderBottomWidth: ScaleFont(6),
    borderBottomColor: AppColors.blue_012,
    paddingHorizontal: ScaleFont(16),
    minWidth: ScaleFont(60),
  },
  requestButtonIcon: {
    width: ScaleFont(25),
    height: ScaleFont(25),
  },
  proceedButton: {
    width: '100%',
    backgroundColor: AppColors.blue_015,
    paddingHorizontal: ScaleFont(32),
    paddingVertical: ScaleFont(12),
    borderRadius: ScaleFont(10),
    marginBottom: -ScaleFont(10),
    marginTop: ScaleFont(8),
    borderStartEndRadius: ScaleFont(10),
    borderEndEndRadius: ScaleFont(10),
    borderBottomWidth: ScaleFont(6),
    borderBottomColor: AppColors.blue_010,
  },
  proceedButtonInRow: {
    flex: 1,
    marginTop: 0,
    marginBottom: 0,
  },
  proceedButtonText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(14),
    color: AppColors.white,
    textAlign: 'center',
  },
  chatbotWrapper: {
    position: 'absolute',
    right: ScaleFont(10),
    zIndex: 1000,
  },
  applyContainer: {
    position: 'relative',
    backgroundColor: 'transparent',
  },
  // optionPrice: {
  //   fontFamily: Fonts.PoppinsMedium,
  //   fontSize: ScaleFont(12),
  //   color: '#00366B',
  //   marginRight: ScaleFont(12),
  // },
  // optionDeliveryTime: {
  //   fontFamily: Fonts.PoppinsRegular,
  //   fontSize: ScaleFont(10),
  //   color: '#07A654',
  //   textAlign: 'center',
  // },
  applyNowButton: {
    backgroundColor: AppColors.blue_015,
    paddingHorizontal: ScaleFont(32),
    paddingVertical: ScaleFont(12),
    borderRadius: ScaleFont(10),
    marginTop: ScaleFont(8),
    borderStartEndRadius: ScaleFont(10),
    borderEndEndRadius: ScaleFont(10),
    borderBottomWidth: ScaleFont(6),
    borderBottomColor: AppColors.blue_010,
  },
  applyNowButtonInRow: {
    flex: 1,
    marginTop: 0,
  },
  applyNowButtonText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(14),
    color: AppColors.white,
    textAlign: 'center',
  },
  // twoOptionsContainer: { alignItems: 'center' },
  // optionsRow: {
  //   flexDirection: 'row',
  //   justifyContent: 'space-between',
  //   width: '100%',
  // },
  // optionCard: {
  //   borderRadius: ScaleFont(8),
  //   width: (screenWidth - ScaleFont(75)) / 2,
  // },
  optionCardModal: {
    borderRadius: ScaleFont(8),
    width: (screenWidth - ScaleFont(75)) / 2,
  },
  // optionCardInner: {
  //   borderRadius: ScaleFont(7),
  //   paddingHorizontal: Platform.OS === 'ios' ? ScaleFont(1) : ScaleFont(8),
  //   paddingVertical: Platform.OS === 'ios' ? ScaleFont(1) : ScaleFont(8),
  //   backgroundColor: '#F8F9FA',
  // },
  checkIconGradientBorder: {
    width: ScaleFont(16),
    height: ScaleFont(16),
    borderRadius: ScaleFont(8),
    padding: ScaleFont(0.5),
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkIconInner: {
    width: ScaleFont(13),
    height: ScaleFont(13),
    borderRadius: ScaleFont(6.5),
    backgroundColor: AppColors.purple_007,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // optionHeader: {
  //   flexDirection: 'row',
  //   alignItems: 'center',
  // },
  // optionType: {
  //   fontFamily: Fonts.PoppinsRegular,
  //   fontSize: ScaleFont(12),
  //   color: '#00366B',
  //   marginLeft: ScaleFont(8),
  // },
  // optionDetails: {
  //   flexDirection: 'row',
  //   alignItems: 'center',
  //   justifyContent: 'space-between',
  //   marginLeft: ScaleFont(22),
  // },
  // proceedButton: {
  //   width: '100%',
  //   backgroundColor: '#0080FF',
  //   paddingHorizontal: ScaleFont(32),
  //   paddingVertical: ScaleFont(12),
  //   borderRadius: ScaleFont(10),
  //   marginBottom: ScaleFont(10),
  //   marginTop: ScaleFont(8),
  //   borderStartEndRadius: ScaleFont(10),
  //   borderEndEndRadius: ScaleFont(10),
  //   borderBottomWidth: ScaleFont(6),
  //   borderBottomColor: '#0868cfff',
  // },
  // proceedButtonText: {
  //   fontFamily: Fonts.PoppinsMedium,
  //   fontSize: ScaleFont(14),
  //   color: '#FFFFFF',
  //   textAlign: 'center',
  // },
  // seeMoreButton: { paddingTop: ScaleFont(10) },
  // seeMoreButtonText: {
  //   fontFamily: Fonts.PoppinsMedium,
  //   fontSize: ScaleFont(12),
  //   color: '#0080FF',
  // },
  multipleOptionsContainer: { alignItems: 'center' },
  seeAllButton: {
    backgroundColor: AppColors.blue_015,
    paddingHorizontal: ScaleFont(32),
    paddingVertical: ScaleFont(12),
    borderRadius: ScaleFont(25),
  },
  seeAllButtonText: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(16),
    color: AppColors.white,
  },
  radioButton: {
    width: ScaleFont(14),
    height: ScaleFont(14),
    borderRadius: ScaleFont(10),
    borderWidth: ScaleFont(1),
    borderColor: AppColors.black_033,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioButtonSelected: { borderColor: AppColors.blue_015 },
  radioButtonInner: {
    width: ScaleFont(10),
    height: ScaleFont(10),
    borderRadius: ScaleFont(5),
    backgroundColor: AppColors.blue_015,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: AppColors.black_066,
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: AppColors.white,
    borderTopLeftRadius: ScaleFont(30),
    borderTopRightRadius: ScaleFont(30),
    maxHeight: '80%',
    paddingTop: ScaleFont(30),
    paddingBottom: ScaleFont(25),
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
  closeButtonText: {
    fontFamily: Fonts.PoppinsBold,
    fontSize: ScaleFont(16),
    color: AppColors.black,
  },
  modalContent: { paddingHorizontal: ScaleFont(28) },
  modalOptionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: ScaleFont(20),
    marginStart: Platform.OS === 'ios' && I18nManager.isRTL ? 10 : 0,
  },
  optionIconImage: {
    width: ScaleFont(18),
    height: ScaleFont(18),
    marginLeft: ScaleFont(6),
  },
});

export default StickyApplyNowBar;
