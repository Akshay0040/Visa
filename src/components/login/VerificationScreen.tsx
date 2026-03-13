import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet as VS_StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Dimensions,
  Image,
  FlatList,
  I18nManager,
} from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScaleFont } from '../../common/ScaleFonts';
import { useTranslation } from 'react-i18next';
import { Fonts } from '../../common/Fonts';
import { countryCodes } from 'react-native-country-codes-picker';
import { getVerifiedRegistration } from '../../utils/registrationStorage';
import { parsePhoneNumber, isValidPhoneNumber } from 'libphonenumber-js';
import { getUserData } from '../../utils/onBoardStorage';
import { Images } from '../../assets/images';
import { AppColors } from '../../common/Colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { trackEvent } from '../../analytics/tracker';
import { EventConstants } from '../../common/EventsConstant';


const { width: vWidth, height: vHeight } = Dimensions.get('window');
// const ScaleFont = (size: number) => (vWidth / 375) * size;
// const ScaleFont = (size: number) => (vHeight / 812) * size;

interface VerificationHeaderProps {
  onBack?: () => void;
}

const VerificationHeader: React.FC<VerificationHeaderProps> = ({ onBack }) => {
  const navigation = useNavigation();
  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  return (
    <View style={vStyles.header}>
      <TouchableOpacity style={vStyles.backButton} onPress={handleBack}>
        {/* <Text style={vStyles.backArrow}>←</Text> */}
        <Image
          source={Images.backArrowBlackIcon}
          // style={vStyles.backarrowImage}
          style={[vStyles.backarrowImage, I18nManager.isRTL && { transform: [{ scaleX: -1 }] },]}
          resizeMode="contain"
        />
      </TouchableOpacity>

      <View style={vStyles.logoSection}>
        <Image
          source={Images.logoIcon}
          style={vStyles.logoImage}
          resizeMode="contain"
        />
      </View>
    </View>
  );
};

interface InfoBoxConfig {
  icon?: string | number | React.ReactNode;
  iconType?: 'emoji' | 'image' | 'asset' | 'text';
  title: string;
  description: string;
}

type VerificationScreenRouteProp = RouteProp<{
  VerificationScreen: {
    mode?: 'registration' | 'login';
    inputType?: 'phone' | 'email' | 'phoneOrEmail';
    defaultValue?: string;
    infoBox?: InfoBoxConfig;
    fromApplicationScreen?: boolean;
  };
}, 'VerificationScreen'>;

interface VerificationScreenProps {
  infoBox?: InfoBoxConfig;
  inputType?: 'phone' | 'email' | 'phoneOrEmail';
  defaultValue?: string;
  onSendCode?: (value: string, inputType: 'phone' | 'email') => void;
  onBack?: () => void;
  mode?: 'registration' | 'login';
}

export const VerificationScreen: React.FC<VerificationScreenProps> = ({
  infoBox: propInfoBox,
  inputType: propInputType,
  defaultValue: propDefaultValue,
  onSendCode: propOnSendCode,
  onBack: propOnBack,
  mode: propMode,
}) => {
  const route = useRoute<VerificationScreenRouteProp>();
  const navigation = useNavigation<NativeStackNavigationProp<any>>();
  const { t , i18n} = useTranslation();
  const isRTL = i18n.language === 'ar';

  // Get values from route params or props (route params take precedence)
  const mode = route?.params?.mode || propMode || 'registration';
  const routeInputType = route?.params?.inputType;
  const routeDefaultValue = route?.params?.defaultValue;
  const routeInfoBox = route?.params?.infoBox;
  const fromApplicationScreen = route?.params?.fromApplicationScreen || false;

  // ✅ Override inputType based on mode:
  // - registration: use phone by default, but allow email if explicitly provided (for welcome back flow)
  // - login: use provided inputType (email or phone) if specified, otherwise allow both
  // - When fromApplicationScreen is true, allow BOTH phone and email (phoneOrEmail mode)
  const inputType = mode === 'registration' 
    ? (routeInputType || propInputType || 'phone') // Allow email in registration mode if explicitly provided (for welcome back flow)
    : mode === 'login' 
      ? (fromApplicationScreen ? 'phoneOrEmail' : (routeInputType || propInputType || 'phoneOrEmail')) // Use provided inputType in login mode
      : (routeInputType || propInputType || 'phoneOrEmail');
  const defaultValue = routeDefaultValue || propDefaultValue || '';

  // Default info boxes for each mode
  const defaultRegistrationInfoBox: InfoBoxConfig = {
    icon: Images.happyEmojiIcon,
    iconType: 'asset',
    title: t('registration_title'),
    description: t('registration_description'),
  };

  const defaultLoginInfoBox: InfoBoxConfig = {
    icon: Images.saveEmojiIcon,
    iconType: 'asset',
    title: t('login_title'),
    description: t('login_description'),
  };

  const infoBox = routeInfoBox || propInfoBox || (mode === 'registration' ? defaultRegistrationInfoBox : defaultLoginInfoBox);

  const [value, setValue] = useState(defaultValue);
  const [fullName, setFullName] = useState('');
  const [selectedCountryCode, setSelectedCountryCode] = useState('+91');
  const [selectedCountryFlag, setSelectedCountryFlag] = useState('🇮🇳');
  const [selectedCountryCodeISO, setSelectedCountryCodeISO] = useState('IN');
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [defaultCountryCode, setDefaultCountryCode] = useState('+971');
  const [defaultCountryFlag, setDefaultCountryFlag] = useState('🇦🇪');
  const [activeCountryCode, setActiveCountryCode] = useState<string | null>(null);
  const [activeCountryFlag, setActiveCountryFlag] = useState<string | null>(null);

  // Get flag URL from country code
  const getFlagUrl = (countryCode: string) => {
    if (!countryCode) return '';
    return `https://flagcdn.com/w80/${countryCode.toLowerCase()}.png`;
  };

  /**
   * Helper function to detect if input is email or phone
   * Uses libphonenumber-js for proper phone number detection
   */
  const getInputType = (value: string): 'email' | 'phone' => {
    if (!value.trim()) return 'phone'; // default to phone

    // Check if it's an email first
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (emailRegex.test(value.trim())) return 'email';

    // If not email, assume it's a phone number
    return 'phone';
  };

  /**
   * Update country badge based on input value
   * Similar to LoginMainScreen's updateCountryBadge function
   */
  const updateCountryBadge = (value: string) => {
    const trimmedValue = value.trim();
    const inputType = getInputType(trimmedValue);

    if (inputType === 'email') {
      setActiveCountryCode(null);
      setActiveCountryFlag(null);
      setShowCountryPicker(false);
      return;
    }

    const digitsOnly = trimmedValue.replace(/\D/g, '');

    if (digitsOnly.length <= 2) {
      setActiveCountryCode(null);
      setActiveCountryFlag(null);
      setShowCountryPicker(false);
      return;
    }

    if (trimmedValue.startsWith('+')) {
      const match = trimmedValue.match(/^\+\d{1,4}/);
      if (match) {
        const countryCode = match[0];
        // Find the country from countryCodes
        const matchedCountry = countryCodes.find(
          (country) => country.dial_code === countryCode
        );
        if (matchedCountry) {
          setActiveCountryCode(countryCode);
          setActiveCountryFlag(matchedCountry.flag || null);
          setSelectedCountryCode(countryCode);
          setSelectedCountryFlag(matchedCountry.flag || '');
          setSelectedCountryCodeISO(matchedCountry.code || 'IN');
        } else {
          setActiveCountryCode(countryCode);
          setActiveCountryFlag(null);
        }
        setShowCountryPicker(false);
        return;
      }
    }

    setActiveCountryCode(defaultCountryCode);
    setActiveCountryFlag(defaultCountryFlag);
    setSelectedCountryCode(defaultCountryCode);
    setSelectedCountryFlag(defaultCountryFlag);
    // Find ISO code for default country
    const defaultCountry = countryCodes.find(
      (country) => country.dial_code === defaultCountryCode
    );
    if (defaultCountry) {
      setSelectedCountryCodeISO(defaultCountry.code || 'IN');
    }
  };

  // Filter countries based on search query
  const filteredCountries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return countryCodes;

    return countryCodes.filter((country) => {
      const nameMatch = country.name?.en?.toLowerCase().includes(query);
      const dialMatch = country.dial_code?.includes(query);
      const codeMatch = country.code?.toLowerCase().includes(query);
      return nameMatch || dialMatch || codeMatch;
    });
  }, [searchQuery]);

  const handleCountrySelect = (item: any) => {
    if (item?.dial_code) {
      setDefaultCountryCode(item.dial_code);
      setActiveCountryCode(item.dial_code);
      setSelectedCountryCode(item.dial_code);
    }
    if (item?.flag) {
      setDefaultCountryFlag(item.flag);
      setActiveCountryFlag(item.flag);
      setSelectedCountryFlag(item.flag);
    } else {
      setActiveCountryFlag(null);
    }
    setSelectedCountryCodeISO(item.code || 'IN');
    setShowCountryPicker(false);
    setSearchQuery('');
  };

  const renderCountryItem = ({ item }: any) => (
    <TouchableOpacity
      style={vStyles.countryItem}
      onPress={() => handleCountrySelect(item)}
    >
      <Text style={vStyles.countryFlag}>{item.flag}</Text>
      <Text style={vStyles.countryNameText} numberOfLines={1}>
        {item.name?.en || item.name}
      </Text>
      <Text style={vStyles.dialCodeText}>{item.dial_code}</Text>
    </TouchableOpacity>
  );

  // Handler to trim spaces from phone number while typing
  const handlePhoneNumberChange = (text: string) => {
    // Remove all spaces from the input
    const trimmedText = text.replace(/\s/g, '');
    setValue(trimmedText);
    updateCountryBadge(trimmedText);
  };

  // Handler for login mode input (can be email or phone)
  const handleLoginInputChange = (text: string) => {
    // Check if it looks like a phone number (contains only digits, spaces, +, -, ())
    // If it's likely a phone number, trim spaces
    const phonePattern = /^[\d\s+\-()]*$/;
    if (phonePattern.test(text) && !text.includes('@')) {
      // Looks like a phone number, remove spaces
      const trimmedText = text.replace(/\s/g, '');
      setValue(trimmedText);
      updateCountryBadge(trimmedText);
    } else {
      // Likely email or mixed, allow spaces but don't trim (for email addresses)
      setValue(text);
      updateCountryBadge(text);
    }
  };
  
  // ✅ Helper function to detect if input is email or phone
  const detectInputType = (val: string): 'phone' | 'email' => {
    if (!val.trim()) return 'email'; // default to email if empty
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (emailRegex.test(val)) return 'email';
    // Check if it's a phone number (digits only, minimum 10 digits, optionally starts with +)
    const phoneRegex = /^\+?[0-9]{10,15}$/;
    if (phoneRegex.test(val.replace(/[\s-()]/g, ''))) return 'phone';
    return 'email'; // default to email
  };

  // ✅ Validation function to check if input is valid
  const isValidInput = (val: string): boolean => {
    if (!val.trim()) return false;
    
    // Determine the actual input type being used
    let actualInputType: 'phone' | 'email';
    if (mode === 'registration') {
      // For registration mode, use inputType from route params if available, otherwise selectedInputType
      actualInputType = (inputType === 'email' || inputType === 'phone') ? inputType : selectedInputType;
    } else if (mode === 'login') {
      // For login mode, auto-detect or use provided inputType
      actualInputType = inputType !== 'phoneOrEmail' ? (inputType as 'phone' | 'email') : detectInputType(val);
    } else {
      // For other modes, use inputType or selectedInputType
      actualInputType = (inputType === 'email' || inputType === 'phone') ? inputType : selectedInputType;
    }
    
    // Validate based on actual input type
    let isInputValid = false;
    if (actualInputType === 'email') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      isInputValid = emailRegex.test(val);
    } else {
      // Phone validation
      const phoneRegex = /^\+?[0-9]{10,15}$/;
      isInputValid = phoneRegex.test(val.replace(/[\s-()]/g, ''));
    }
    
    // For registration and login modes (welcome back flow), also require full name
    // But skip full name validation when fromApplicationScreen is true
    if (mode === 'registration' || (mode === 'login' && !fromApplicationScreen)) {
      const isFullNameValid = fullName.trim().length > 0;
      return isInputValid && isFullNameValid;
    }
    
    return isInputValid;
  };

  // ✅ Set initial selectedInputType based on mode
  // For registration mode: use inputType from route params if explicitly set (for welcome back flow), otherwise default to phone
  // For login mode, default to email but allow toggle
  const initialInputType = mode === 'registration' 
    ? ((inputType === 'email' || inputType === 'phone') ? inputType : 'phone')
    : mode === 'login' 
      ? 'email' // Default to email for login mode
      : (inputType === 'phone' ? 'phone' : 'email');
  const [selectedInputType, setSelectedInputType] = useState<'phone' | 'email'>(initialInputType);

  // Fetch default country code from user data (similar to LoginMainScreen)
  useEffect(() => {
    const fetchLocalizedData = async () => {
      try {
        const storedData = await getUserData();
        if (storedData?.residency?.code) {
          const residencyCode = storedData.residency.code.toUpperCase();
          const matchedCountry = countryCodes.find(
            (country) => country.code === residencyCode
          );

          if (matchedCountry?.dial_code) {
            setDefaultCountryCode(matchedCountry.dial_code);
            setDefaultCountryFlag(matchedCountry.flag);
            setSelectedCountryCode(matchedCountry.dial_code);
            setSelectedCountryFlag(matchedCountry.flag);
            setSelectedCountryCodeISO(matchedCountry.code || 'IN');
          }
        }
      } catch (error) {
        console.warn('Failed to load residency country code', error);
      }
    };

    fetchLocalizedData();
  }, []);

  // Update country badge when value changes or default country changes
  useEffect(() => {
    if (value.trim()) {
      updateCountryBadge(value);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultCountryCode, defaultCountryFlag]);

  // ✅ Update selectedInputType when mode changes or value changes (for login mode auto-detection)
  useEffect(() => {
    if (mode === 'registration') {
      // For registration mode, use inputType from route params if explicitly set (for welcome back flow), otherwise default to phone
      if (inputType === 'email' || inputType === 'phone') {
        setSelectedInputType(inputType);
      } else {
        setSelectedInputType('phone');
      }
    } else if (mode === 'login') {
      // Auto-detect input type based on what user enters (works for both regular login and fromApplicationScreen)
      const detectedType = detectInputType(value);
      setSelectedInputType(detectedType);
    }
  }, [mode, value, inputType]);

  // ✅ For registration: only phone, for login: respect inputType if specified, otherwise auto-detect
  const isPhoneOrEmail = inputType === 'phoneOrEmail';
  const isEmail = mode === 'login'
    ? (inputType === 'email' || (isPhoneOrEmail && detectInputType(value) === 'email'))
    : (inputType === 'email' || (isPhoneOrEmail && selectedInputType === 'email'));
  const isPhone = mode === 'login'
    ? (inputType === 'phone' || (isPhoneOrEmail && detectInputType(value) === 'phone'))
    : (inputType === 'phone' || (isPhoneOrEmail && selectedInputType === 'phone'));

  const label = mode === 'login' 
    ? (isPhoneOrEmail ? t('label_phone_or_email') : (isEmail ? t('label_email') : t('label_phone')))
    : isPhoneOrEmail
      ? t('label_phone_or_email')
      : isEmail
        ? t('label_email')
        : t('label_phone');

  // ✅ For login mode: use specific placeholder if inputType is specified, otherwise flexible
  const placeholder = mode === 'login' 
    ? (isPhoneOrEmail ? 'Enter email or phone number' : (isEmail ? 'Harsh@gmail.com' : '9325451346'))
    : (isEmail ? 'Harsh@gmail.com' : '9325451346');
  const keyboardType = mode === 'login' 
    ? (isPhoneOrEmail ? 'default' : (isEmail ? 'email-address' : 'phone-pad'))
    : (isEmail ? 'email-address' : 'phone-pad');

  const handleSendCode = async () => {
    if (!isValidInput(value)) {
      return;
    }

    const params = {
      auth_method: 'email/phone',
      entry_method: 'visa_apply',
    };
    await trackEvent(EventConstants.VISA_AUTH_OTP_REQUESTED, params);
    
    // ✅ Determine final input type based on mode
    // For registration mode: use inputType from route params if explicitly set (for welcome back flow), otherwise selectedInputType
    // For login mode: use inputType if specified, otherwise auto-detect
    const finalInputType = mode === 'login' 
      ? (inputType !== 'phoneOrEmail' ? inputType : detectInputType(value)) // Use inputType if specified, otherwise auto-detect
      : ((inputType === 'email' || inputType === 'phone') ? inputType : selectedInputType); // Use route inputType if explicitly set, otherwise selectedInputType

    // For phone input, prepend country code
    let finalValue = value;
    if (finalInputType === 'phone' && !value.startsWith('+')) {
      // Use activeCountryCode if available (detected from input), otherwise use selectedCountryCode
      const countryCodeToUse = activeCountryCode || selectedCountryCode;
      finalValue = `${countryCodeToUse}${value}`;
    }

    if (propOnSendCode) {
      propOnSendCode(finalValue, finalInputType);
    } else {
      // ✅ Check if we're in registration mode and the opposite input type was already verified
      // If yes, this means we're completing the second verification, so pass fromLoginDetails: true
      let fromLoginDetails = false;
      if (mode === 'registration') {
        const verifiedData = await getVerifiedRegistration();
        if (verifiedData) {
          // If we're verifying phone and email was already verified, or vice versa
          // This means we're completing the registration, so navigate to DashBoard after OTP
          if ((finalInputType === 'phone' && verifiedData.inputType === 'email') ||
              (finalInputType === 'email' && verifiedData.inputType === 'phone')) {
            fromLoginDetails = true;
          }
        }
      }

      // Navigate to OTP screen
      navigation.navigate('OTPVerificationScreen', {
        email: finalValue,
        inputType: finalInputType,
        fromApplicationScreen: fromApplicationScreen,
        fromLoginDetails: fromLoginDetails, // ✅ Pass this flag if completing registration
        fromLogin: mode === 'login', // ✅ Pass this flag if in login mode
      });
    }
  };

  const renderInfoIcon = () => {
    if (!infoBox.icon) return null;

    if (infoBox.iconType === 'emoji' && typeof infoBox.icon === 'string') {
      return <Text style={vStyles.infoIcon}>{infoBox.icon}</Text>;
    } else if (infoBox.iconType === 'image' && typeof infoBox.icon === 'string') {
      return <Image source={{ uri: infoBox.icon }} style={vStyles.infoIconImage} />;
    } else if (infoBox.iconType === 'asset' && typeof infoBox.icon === 'number') {
      return <Image source={infoBox.icon} style={vStyles.infoIconImage} />;
    } else if (React.isValidElement(infoBox.icon)) {
      return infoBox.icon;
    } else {
      return <Text style={vStyles.infoIcon}>{infoBox.icon}</Text>;
    }
  };


  return (
    <SafeAreaView style={vStyles.container}>
      <StatusBar barStyle="dark-content" />
      <VerificationHeader onBack={propOnBack} />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={vStyles.flex}>
        <ScrollView
          contentContainerStyle={vStyles.scrollContent}
          showsVerticalScrollIndicator={false}
           keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag">

            

          {/* Info Box */}
          <View style={vStyles.infoBox}>
            {renderInfoIcon()}
            <View style={vStyles.infoTextContainer}>
              <Text style={vStyles.infoTitle}>{infoBox.title}</Text>
              <Text style={vStyles.infoDescription}>{infoBox.description}</Text>
            </View>
          </View>

          {/* Form Section */}
          <View style={vStyles.formSection}>
            {/* Full Name Field - Show in registration mode and login mode (welcome back flow), but hide from application flow */}
            {(mode === 'registration' || (mode === 'login' && !fromApplicationScreen)) && (
              <>
                <Text style={vStyles.label}>{t('label_full_name')}</Text>
                <TextInput
                  style={vStyles.input}
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder={t('name')}
                  placeholderTextColor={AppColors.black_037}
                  autoCapitalize="words"
                  autoCorrect={false}
                  textAlign={isRTL ? 'right' : 'left'}
                />
                <View style={{ marginBottom: ScaleFont(16) }} />
              </>
            )}

            <Text style={vStyles.label}>{label}</Text>

            {/* Phone or Email Toggle (for phoneOrEmail mode) */}
            {isPhoneOrEmail && mode !== 'login' && (
              <View style={vStyles.toggleContainer}>
                <TouchableOpacity
                  style={[
                    vStyles.toggleButton,
                    selectedInputType === 'phone' && vStyles.toggleButtonActive,
                  ]}
                  onPress={() => {
                    setSelectedInputType('phone');
                    setValue('');
                  }}>
                  <Text
                    style={[
                      vStyles.toggleButtonText,
                      selectedInputType === 'phone' && vStyles.toggleButtonTextActive,
                    ]}>
                    Phone
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    vStyles.toggleButton,
                    selectedInputType === 'email' && vStyles.toggleButtonActive,
                  ]}
                  onPress={() => {
                    setSelectedInputType('email');
                    setValue('');
                  }}>
                  <Text
                    style={[
                      vStyles.toggleButtonText,
                      selectedInputType === 'email' && vStyles.toggleButtonTextActive,
                    ]}>
                    Email
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {/* For login mode: show input based on inputType (email, phone, or phoneOrEmail) */}
            {mode === 'login' && isPhoneOrEmail ? (
              // Login mode with phoneOrEmail - show single input that accepts both
              <>
                <View style={vStyles.searchContainer}>
                  {activeCountryCode && (
                    <TouchableOpacity
                      style={vStyles.countryBadgeContainer}
                      onPress={() => setShowCountryPicker((prev) => !prev)}
                      activeOpacity={0.8}
                    >
                      {activeCountryFlag && (
                        <Text style={vStyles.countryBadgeFlag}>{activeCountryFlag}</Text>
                      )}
                      <Text style={vStyles.countryBadgeText}>{activeCountryCode}</Text>
                    </TouchableOpacity>
                  )}
                  <TextInput
                    style={[
                      vStyles.searchInput,
                      isRTL && vStyles.searchInputRTL
                    ]}
                    value={value}
                    onChangeText={handleLoginInputChange}
                    placeholder={placeholder}
                    placeholderTextColor={AppColors.black_037}
                    keyboardType={keyboardType}
                    autoCapitalize="none"
                    textAlign={isRTL ? 'right' : 'left'}
                    textAlignVertical="center"
                  />
                </View>
                {/* Country Picker Dropdown for login mode */}
                {showCountryPicker && (
                  <View style={vStyles.pickerContainer}>
                    <View style={vStyles.pickerSearchRow}>
                      <TextInput
                        style={[
                          vStyles.pickerSearchInput,
                          isRTL && vStyles.searchInputRTL
                        ]}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        placeholder={t('search_country_or_code')}
                        placeholderTextColor={AppColors.black_037}
                        autoFocus
                        textAlign={isRTL ? 'right' : 'left'}
                      />
                      <TouchableOpacity
                        style={vStyles.pickerCloseButton}
                        onPress={() => {
                          setShowCountryPicker(false);
                          setSearchQuery('');
                        }}
                      >
                        <Text style={vStyles.pickerCloseText}>✕</Text>
                      </TouchableOpacity>
                    </View>
                    <FlatList
                      data={filteredCountries}
                      renderItem={renderCountryItem}
                      keyExtractor={(item, index) => `${item.code}-${index}`}
                      style={vStyles.countryList}
                      keyboardShouldPersistTaps="handled"
                      nestedScrollEnabled
                      ListEmptyComponent={
                        <Text style={vStyles.emptyText}>
                          {t('no_countries_found') || 'No countries found'}
                        </Text>
                      }
                    />
                  </View>
                )}
              </>
            ) : isPhone ? (
              <>
                {!isPhoneOrEmail && (
                  <Text style={vStyles.description}>
                    {t('enter_mobile_desc')}
                  </Text>
                )}

                 
                <View style={vStyles.searchContainer}>
                  {activeCountryCode && (
                    <TouchableOpacity
                      style={vStyles.countryBadgeContainer}
                      onPress={() => setShowCountryPicker((prev) => !prev)}
                      activeOpacity={0.8}
                    >
                      {activeCountryFlag && (
                        <Text style={vStyles.countryBadgeFlag}>{activeCountryFlag}</Text>
                      )}
                      <Text style={vStyles.countryBadgeText}>{activeCountryCode}</Text>
                    </TouchableOpacity>
                  )}
                  <TextInput
                    style={[
                      vStyles.searchInput,
                      isRTL && vStyles.searchInputRTL
                    ]}
                    value={value}
                    onChangeText={handlePhoneNumberChange}
                    placeholder={placeholder}
                    placeholderTextColor={AppColors.black_037}
                    keyboardType="phone-pad"
                    maxLength={15}
                    textAlign={isRTL ? 'right' : 'left'}
                    textAlignVertical="center"
                  />
                </View>

                {/* Country Picker Dropdown */}
                {showCountryPicker && (
                  <View style={vStyles.pickerContainer}>
                    <View style={vStyles.pickerSearchRow}>
                      <TextInput
                        style={[
                          vStyles.pickerSearchInput,
                          isRTL && vStyles.searchInputRTL
                        ]}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        placeholder={t('search_country_or_code')}
                        placeholderTextColor={AppColors.black_037}
                        autoFocus
                        textAlign={isRTL ? 'right' : 'left'}
                      />
                      <TouchableOpacity
                        style={vStyles.pickerCloseButton}
                        onPress={() => {
                          setShowCountryPicker(false);
                          setSearchQuery('');
                        }}
                      >
                        <Text style={vStyles.pickerCloseText}>✕</Text>
                      </TouchableOpacity>
                    </View>
                    <FlatList
                      data={filteredCountries}
                      renderItem={renderCountryItem}
                      keyExtractor={(item, index) => `${item.code}-${index}`}
                      style={vStyles.countryList}
                      keyboardShouldPersistTaps="handled"
                      nestedScrollEnabled
                      ListEmptyComponent={
                        <Text style={vStyles.emptyText}>
                          {t('no_countries_found') || 'No countries found'}
                        </Text>
                      }
                    />
                  </View>
                )}
              </>
            ) : (
              <TextInput
                style={vStyles.input}
                value={value}
                onChangeText={setValue}
                placeholder={placeholder}
                placeholderTextColor={AppColors.black_037}
                keyboardType={keyboardType}
                autoCapitalize="none"
                textAlign={isRTL ? 'right' : 'left'}
              />
            )}

            <Text style={vStyles.hint}>
              {t('verification_hint')}
            </Text>
          </View>


          <TouchableOpacity
            style={[
              vStyles.sendButton,
              {
                backgroundColor: isValidInput(value) ? AppColors.blue_015 : AppColors.blue_012,
                borderColor: isValidInput(value) ? AppColors.blue_023 : AppColors.black_016,
              },
            ]}
            disabled={!isValidInput(value)}
            onPress={handleSendCode}
          >
            <Text style={vStyles.sendButtonText}>{t('send_code')}</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const vStyles = VS_StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.white,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: ScaleFont(20),
    paddingBottom: ScaleFont(30),
  },
  logoSection: {
    flex: 1,

  },
  sendButton: {
    width: "100%",
    paddingVertical: ScaleFont(16),
    borderRadius: ScaleFont(12),
    borderBottomWidth: ScaleFont(6),
    elevation: ScaleFont(3),
    alignItems: 'center',
    marginTop: ScaleFont(100),
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  sendButtonText: {
    color: AppColors.white,
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium
  },
  logoImage: {
    width: ScaleFont(110),
    height: ScaleFont(60),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: ScaleFont(20),
    paddingVertical: ScaleFont(16),
    // backgroundColor: '#F8FAFC',
    borderBottomColor: AppColors.blue_062,
    // borderBottomWidth: 1,
    // shadowColor: '#000',
    // shadowOffset: { width: 0, height: 2 },
    // shadowOpacity: 0.1,
    // shadowRadius: 4,
    // elevation: 3,
  },
  backButton: {
    width: ScaleFont(40),
    height: ScaleFont(40),
    justifyContent: 'center',
    // alignItems: 'center',
  },
  backarrowImage: {
    width: ScaleFont(20),
    height: ScaleFont(20),
  },
  logo: {
    fontSize: ScaleFont(20),
    fontWeight: '600',
    marginLeft: ScaleFont(8),
  },
  logoBlue: {
    color: AppColors.blue_054,
  },
  logoOrange: {
    color: AppColors.orange_005,
  },
  logoDomain: {
    color: AppColors.blue_054,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: AppColors.blue_002,
    borderRadius: ScaleFont(12),
    padding: ScaleFont(16),
    marginTop: ScaleFont(24),
    marginBottom: ScaleFont(16),
    alignItems: 'flex-start',
  },
  infoIcon: {
    fontSize: ScaleFont(32),
    marginRight: ScaleFont(12),
    lineHeight: ScaleFont(36),
  },
  infoIconImage: {
    width: ScaleFont(32),
    height: ScaleFont(32),
    marginRight: ScaleFont(12),
    resizeMode: 'contain',
  },
  infoTextContainer: {
    flex: 1,
  },
  infoTitle: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.blue_064,
    marginBottom: ScaleFont(4),
  },
  infoDescription: {
    fontSize: ScaleFont(12),
    color: AppColors.black_040,
    fontFamily: Fonts.PoppinsRegular,
    lineHeight: ScaleFont(18),
  },
  formSection: {
    marginTop: ScaleFont(8),
  },
  label: {
    fontSize: ScaleFont(18),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.blue_064,
    marginBottom: ScaleFont(8),
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: AppColors.white_024,
    borderRadius: ScaleFont(8),
    padding: ScaleFont(4),
    marginBottom: ScaleFont(16),
  },
  toggleButton: {
    flex: 1,
    paddingVertical: ScaleFont(10),
    paddingHorizontal: ScaleFont(16),
    borderRadius: ScaleFont(6),
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleButtonActive: {
    backgroundColor: AppColors.white,
    shadowColor: AppColors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  toggleButtonText: {
    fontSize: ScaleFont(14),
    fontWeight: '500',
    color: AppColors.black_038,
  },
  toggleButtonTextActive: {
    color: AppColors.blue_064,
    fontWeight: '600',
  },
  description: {
    fontSize: ScaleFont(12),
    color: AppColors.black_012,
    lineHeight: ScaleFont(18),
    marginBottom: ScaleFont(16),
    fontFamily: Fonts.PoppinsRegular,
  },
  input: {
    backgroundColor: AppColors.white,
    borderWidth: 2,
    borderColor: AppColors.blue_007,
    borderRadius: ScaleFont(16),
    paddingHorizontal: ScaleFont(16),
    paddingVertical: ScaleFont(10),
    fontSize: ScaleFont(15),
    color: AppColors.blue_064,
    fontFamily: Fonts.PoppinsRegular,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: ScaleFont(2),
    borderColor: AppColors.blue_007,
    borderRadius: ScaleFont(14),
    paddingHorizontal: ScaleFont(12),
    marginBottom: ScaleFont(10),
    height: ScaleFont(46),
  },
  searchInput: {
    flex: 1,
    fontSize: ScaleFont(14),
    color: AppColors.blue_005,
    fontFamily: Fonts.PoppinsRegular,
    paddingVertical: 0,
    margin: 0,
  },
  searchInputRTL: {
    textAlign: 'right',
  },
  countryBadgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: ScaleFont(4),
    borderRadius: ScaleFont(10),
    marginRight: ScaleFont(8),
  },
  countryBadgeFlag: {
    fontSize: ScaleFont(14),
    marginRight: ScaleFont(6),
  },
  countryBadgeText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.blue_003,
  },
  // Country Picker Styles
  pickerContainer: {
    backgroundColor: AppColors.white,
    borderWidth: 1,
    borderColor: AppColors.blue_062,
    borderRadius: ScaleFont(14),
    marginTop: ScaleFont(8),
    maxHeight: ScaleFont(300),
    shadowColor: AppColors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  pickerSearchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: AppColors.blue_062,
  },
  pickerSearchInput: {
    flex: 1,
    fontSize: ScaleFont(14),
    color: AppColors.blue_003,
    paddingVertical: ScaleFont(10),
    paddingHorizontal: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
  },
  pickerCloseButton: {
    paddingHorizontal: ScaleFont(12),
    paddingVertical: ScaleFont(8),
  },
  pickerCloseText: {
    fontSize: ScaleFont(18),
    color: AppColors.black_038,
    fontWeight: 'bold',
  },
  countryList: {
    maxHeight: ScaleFont(250),
  },
  countryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: ScaleFont(16),
    paddingVertical: ScaleFont(12),
    borderBottomWidth: 1,
    borderBottomColor: AppColors.white_024,
  },
  countryFlag: {
    fontSize: ScaleFont(24),
    marginRight: ScaleFont(12),
  },
  countryNameText: {
    flex: 1,
    fontSize: ScaleFont(14),
    color: AppColors.blue_064,
    fontFamily: Fonts.PoppinsRegular,
  },
  dialCodeText: {
    fontSize: ScaleFont(14),
    color: AppColors.black_038,
    fontFamily: Fonts.PoppinsMedium,
  },
  emptyText: {
    textAlign: 'center',
    padding: ScaleFont(20),
    fontSize: ScaleFont(14),
    color: AppColors.black_037,
    fontFamily: Fonts.PoppinsRegular,
  },
  hint: {
    fontSize: ScaleFont(12),
    color: AppColors.black_012,
    fontFamily: Fonts.PoppinsRegular,
    marginTop: ScaleFont(12),
    lineHeight: ScaleFont(16),
  },
  button: {
    backgroundColor: AppColors.blue_065,
    borderRadius: ScaleFont(8),
    paddingVertical: ScaleFont(16),
    alignItems: 'center',
    marginTop: ScaleFont(32),
    shadowColor: AppColors.blue_065,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: {
    backgroundColor: AppColors.black_041,
    shadowOpacity: 0,
    elevation: 0,
  },
  buttonText: {
    color: AppColors.white,
    fontSize: ScaleFont(16),
    fontWeight: '600',
  },
});
