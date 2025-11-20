import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet as VS_StyleSheet,
  SafeAreaView,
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
          source={require("../../assets/back_arrow_black.png")}
          // style={vStyles.backarrowImage}
          style={[vStyles.backarrowImage, I18nManager.isRTL && { transform: [{ scaleX: -1 }] },]}
          resizeMode="contain"
        />
      </TouchableOpacity>

      <View style={vStyles.logoSection}>
        <Image
          source={require("../../assets/logo.png")}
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
    icon: require('../../assets/happy_emoji.png'),
    iconType: 'asset',
    title: t('registration_title'),
    description: t('registration_description'),
  };

  const defaultLoginInfoBox: InfoBoxConfig = {
    icon: require('../../assets/save_emoji.png'),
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

  // Get flag URL from country code
  const getFlagUrl = (countryCode: string) => {
    if (!countryCode) return '';
    return `https://flagcdn.com/w80/${countryCode.toLowerCase()}.png`;
  };

  // Filter countries based on search query
  const filteredCountries = useMemo(() => {
    if (!searchQuery.trim()) {
      return countryCodes;
    }
    const query = searchQuery.toLowerCase();
    return countryCodes.filter(
      (country) =>
        country.name?.en.toLowerCase().includes(query) ||
        country.dial_code.includes(query)
    );
  }, [searchQuery]);

  const handleCountrySelect = (item: any) => {
    setSelectedCountryCode(item.dial_code);
    setSelectedCountryFlag(item.flag);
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
    } else {
      // Likely email or mixed, allow spaces but don't trim (for email addresses)
      setValue(text);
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
    
    // For registration and login modes, also require full name
    if (mode === 'registration' || mode === 'login') {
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

    // ✅ Determine final input type based on mode
    // For registration mode: use inputType from route params if explicitly set (for welcome back flow), otherwise selectedInputType
    // For login mode: use inputType if specified, otherwise auto-detect
    const finalInputType = mode === 'login' 
      ? (inputType !== 'phoneOrEmail' ? inputType : detectInputType(value)) // Use inputType if specified, otherwise auto-detect
      : ((inputType === 'email' || inputType === 'phone') ? inputType : selectedInputType); // Use route inputType if explicitly set, otherwise selectedInputType

    // For phone input, prepend country code
    let finalValue = value;
    if (finalInputType === 'phone' && !value.startsWith('+')) {
      finalValue = `${selectedCountryCode}${value}`;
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
            {/* Full Name Field - Show in registration mode and login mode (welcome back flow) */}
            {(mode === 'registration' || mode === 'login') && (
              <>
                <Text style={vStyles.label}>{t('label_full_name')}</Text>
                <TextInput
                  style={vStyles.input}
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder={t('name')}
                  placeholderTextColor="#A0AEC0"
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

            {/* ✅ For login mode: show input based on inputType (email, phone, or phoneOrEmail) */}
            {mode === 'login' && isPhoneOrEmail ? (
              // Login mode with phoneOrEmail - show single input that accepts both
              <TextInput
                style={vStyles.input}
                value={value}
                onChangeText={handleLoginInputChange}
                placeholder={placeholder}
                placeholderTextColor="#A0AEC0"
                keyboardType={keyboardType}
                autoCapitalize="none"
                textAlign={isRTL ? 'right' : 'left'}
              />
            ) : isPhone ? (
              <>
                {!isPhoneOrEmail && (
                  <Text style={vStyles.description}>
                    {t('enter_mobile_desc')}
                  </Text>
                )}

                 
                <View style={vStyles.phoneInputContainer}>
                  <TouchableOpacity
                    style={vStyles.countryCodeContainer}
                    onPress={() => setShowCountryPicker(!showCountryPicker)}
                  >
                    <View style={vStyles.flagCircle}>
                      <Image
                        source={{ uri: getFlagUrl(selectedCountryCodeISO) }}
                        style={vStyles.flag}
                        resizeMode="stretch"
                      />
                    </View>
                    <Text style={vStyles.countryCode}>{selectedCountryCode}</Text>
                  </TouchableOpacity>
                  <TextInput
                    style={vStyles.phoneInput}
                    value={value}
                    onChangeText={handlePhoneNumberChange}
                    placeholder={placeholder}
                    placeholderTextColor="#A0AEC0"
                    keyboardType="phone-pad"
                    maxLength={15}
                    textAlign={isRTL ? 'right' : 'left'}
                  />
                </View>

                {/* Country Picker Dropdown */}
                {showCountryPicker && (
                  <View style={vStyles.pickerContainer}>
                    <View style={vStyles.searchContainer}>
                      <TextInput
                        style={vStyles.searchInput}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                      placeholder={t('search_country_or_code')}
                        placeholderTextColor="#A0AEC0"
                        autoFocus={true}
                        textAlign={isRTL ? 'right' : 'left'}
                      />
                      <TouchableOpacity
                        style={vStyles.closeButton}
                        onPress={() => {
                          setShowCountryPicker(false);
                          setSearchQuery('');
                        }}
                      >
                        <Text style={vStyles.closeButtonText}>✕</Text>
                      </TouchableOpacity>
                    </View>
                    <FlatList
                      data={filteredCountries}
                      renderItem={renderCountryItem}
                      keyExtractor={(item, index) => `${item.code}-${index}`}
                      style={vStyles.countryList}
                      showsVerticalScrollIndicator={true}
                      keyboardShouldPersistTaps="handled"
                      nestedScrollEnabled={true}
                      ListEmptyComponent={
                        <Text style={vStyles.emptyText}>
                          No countries found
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
                placeholderTextColor="#A0AEC0"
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
                backgroundColor: isValidInput(value) ? "#0080FF" : "#BDBFC1",
                borderColor: isValidInput(value) ? "#0868cf" : "#7e7e7e",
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
    backgroundColor: '#FFFFFF',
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
    color: '#fff',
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
    borderBottomColor: '#E2E8F0',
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
    color: '#0066CC',
  },
  logoOrange: {
    color: '#FF6B35',
  },
  logoDomain: {
    color: '#0066CC',
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#E6F2FF',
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
    color: '#0A2E52',
    marginBottom: ScaleFont(4),
  },
  infoDescription: {
    fontSize: ScaleFont(12),
    color: '#4A5568',
    fontFamily: Fonts.PoppinsRegular,
    lineHeight: ScaleFont(18),
  },
  formSection: {
    marginTop: ScaleFont(8),
  },
  label: {
    fontSize: ScaleFont(18),
    fontFamily: Fonts.PoppinsMedium,
    color: '#0A2E52',
    marginBottom: ScaleFont(8),
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#F7FAFC',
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
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  toggleButtonText: {
    fontSize: ScaleFont(14),
    fontWeight: '500',
    color: '#718096',
  },
  toggleButtonTextActive: {
    color: '#0A2E52',
    fontWeight: '600',
  },
  description: {
    fontSize: ScaleFont(12),
    color: '#292F36',
    lineHeight: ScaleFont(18),
    marginBottom: ScaleFont(16),
    fontFamily: Fonts.PoppinsRegular,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#F2F2F8',
    borderRadius: ScaleFont(16),
    paddingHorizontal: ScaleFont(16),
    paddingVertical: ScaleFont(10),
    fontSize: ScaleFont(15),
    color: '#0A2E52',
    fontFamily: Fonts.PoppinsRegular,
  },
  phoneInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#F2F2F8',
    borderRadius: ScaleFont(16),
    overflow: 'hidden',
  },
  countryCodeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: ScaleFont(12),
    paddingVertical: ScaleFont(10),
  },
  flagCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    // backgroundColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginRight: ScaleFont(8),
  },
  flag: {
    width: ScaleFont(24),
    height: ScaleFont(24),
    borderRadius: ScaleFont(12),
  },
  countryCode: {
    fontSize: ScaleFont(15),
    fontFamily: Fonts.PoppinsRegular,
    color: '#0A2E52',
  },
  phoneInput: {
    flex: 1,
    paddingHorizontal: ScaleFont(5),
    paddingVertical: ScaleFont(14),
    fontSize: ScaleFont(15),
    color: '#0A2E52',
    fontFamily: Fonts.PoppinsRegular,
  },
  // Country Picker Styles
  pickerContainer: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: ScaleFont(14),
    marginTop: ScaleFont(8),
    maxHeight: ScaleFont(300),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: ScaleFont(12),
    paddingVertical: ScaleFont(8),
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  searchInput: {
    flex: 1,
    fontSize: ScaleFont(14),
    color: '#0A2E52',
    paddingVertical: ScaleFont(8),
    paddingHorizontal: ScaleFont(8),
    fontFamily: Fonts.PoppinsRegular,
  },
  closeButton: {
    padding: ScaleFont(8),
  },
  closeButtonText: {
    fontSize: ScaleFont(18),
    color: '#718096',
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
    borderBottomColor: '#F7FAFC',
  },
  countryFlag: {
    fontSize: ScaleFont(24),
    marginRight: ScaleFont(12),
  },
  countryNameText: {
    flex: 1,
    fontSize: ScaleFont(14),
    color: '#0A2E52',
    fontFamily: Fonts.PoppinsRegular,
  },
  dialCodeText: {
    fontSize: ScaleFont(14),
    color: '#718096',
    fontFamily: Fonts.PoppinsMedium,
  },
  emptyText: {
    textAlign: 'center',
    padding: ScaleFont(20),
    fontSize: ScaleFont(14),
    color: '#A0AEC0',
    fontFamily: Fonts.PoppinsRegular,
  },
  hint: {
    fontSize: ScaleFont(12),
    color: '#292F36',
    fontFamily: Fonts.PoppinsRegular,
    marginTop: ScaleFont(12),
    lineHeight: ScaleFont(16),
  },
  button: {
    backgroundColor: '#0066FF',
    borderRadius: ScaleFont(8),
    paddingVertical: ScaleFont(16),
    alignItems: 'center',
    marginTop: ScaleFont(32),
    shadowColor: '#0066FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: {
    backgroundColor: '#CBD5E0',
    shadowOpacity: 0,
    elevation: 0,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: ScaleFont(16),
    fontWeight: '600',
  },
});
