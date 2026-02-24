import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  Image,
  ScrollView,
  FlatList,
  I18nManager,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import { useTranslation } from 'react-i18next';
import { RootStackParamList } from '../../navigations/AppNavigator';
import { countryCodes } from 'react-native-country-codes-picker';
import { getUserData } from '../../utils/onBoardStorage';
import { Images } from '../../assets/images';
import { AppColors } from '../../common/Colors';

type LoginDetailsRouteProp = RouteProp<RootStackParamList, 'LoginDetails'>;
type LoginDetailsNavigationProp = NativeStackNavigationProp<RootStackParamList, 'LoginDetails'>;

interface LoginDetailsProps {
  onSendCode?: (data: { fullName: string; phoneNumber?: string; email?: string; countryCode?: string }) => void;
  onBack?: () => void;
  inputType?: 'email' | 'phone';
}

const LoginDetails: React.FC<LoginDetailsProps> = ({
  onSendCode: propOnSendCode,
  onBack: propOnBack,
  inputType: propInputType,
}) => {
  const route = useRoute<LoginDetailsRouteProp>();
  const navigation = useNavigation<LoginDetailsNavigationProp>();

  // Get inputType from route params or props (phone means show phone input, email means show email input)
  const inputType = (route?.params?.inputType) || propInputType || 'phone';
  const isPhoneInput = inputType === 'phone';
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [selectedCountryCode, setSelectedCountryCode] = useState('+91');
  const [selectedCountryFlag, setSelectedCountryFlag] = useState('🇮🇳');
  const [selectedCountryCodeISO, setSelectedCountryCodeISO] = useState('IN');
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';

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
  useEffect(() => {
    fetchLocalizedData()
  }, []);


  const handleCountrySelect = (item: any) => {
    setSelectedCountryCode(item.dial_code);
    setSelectedCountryFlag(item.flag);
    setSelectedCountryCodeISO(item.code || 'IN');
    setShowCountryPicker(false);
    setSearchQuery('');
    // Clear phone number when country changes to avoid validation issues
    setPhoneNumber('');
  };
  const fetchLocalizedData1 = async () => {
    const storedData = await getUserData();
    console.log("###LoginDest", storedData)
  }

  const fetchLocalizedData = async () => {
    const storedData = await getUserData();

    if (storedData?.residency?.code) {
      const residencyCode = storedData.residency.code.toUpperCase(); // e.g., "FK"

      // Find matching country in countryCodes
      const matchedCountry = countryCodes.find(
        (country) => country.code === residencyCode
      );

      if (matchedCountry) {
        setSelectedCountryCode(matchedCountry.dial_code); // e.g., "+500"
        setSelectedCountryFlag(matchedCountry.flag);      // e.g., "🇬🇧" or emoji
        setSelectedCountryCodeISO(matchedCountry.code);   // e.g., "FK"
      } else {
        // Optional: fallback to a default (e.g., US or keep current)
        console.warn(`No country found for residency code: ${residencyCode}`);
        // You could optionally fallback to +1 / US
      }
    }
  };

  const renderCountryItem = ({ item }: any) => (
    <TouchableOpacity
      style={styles.countryItem}
      onPress={() => handleCountrySelect(item)}
    >
      <Text style={styles.countryFlag}>{item.flag}</Text>
      <Text style={styles.countryNameText} numberOfLines={1}>
        {item.name?.en || item.name}
      </Text>
      <Text style={styles.dialCodeText}>{item.dial_code}</Text>
    </TouchableOpacity>
  );

  // Handler to trim spaces from phone number while typing
  const handlePhoneNumberChange = (text: string) => {
    // Remove all spaces from the input
    const trimmedText = text.replace(/\s/g, '');
    setPhoneNumber(trimmedText);
  };

  // Get max length for phone number based on country code
  const getMaxPhoneLength = (countryCode: string): number => {
    // India (+91) - 10 digits
    if (countryCode === '+91') {
      return 10;
    }

    // US/Canada (+1) - 10 digits
    if (countryCode === '+1') {
      return 10;
    }

    // UK (+44) - 10 digits
    if (countryCode === '+44') {
      return 10;
    }

    // Australia (+61) - 9 digits
    if (countryCode === '+61') {
      return 9;
    }

    // Germany (+49) - 11 digits max
    if (countryCode === '+49') {
      return 11;
    }

    // France (+33) - 9 digits
    if (countryCode === '+33') {
      return 9;
    }

    // Default: 15 digits (most countries fall in this range)
    return 15;
  };

  // Country-specific phone number validation
  const validatePhoneNumber = (phone: string, countryCode: string): boolean => {
    // Remove all non-digit characters for validation
    const digitsOnly = phone.replace(/\D/g, '');

    // India (+91) - exactly 10 digits
    if (countryCode === '+91') {
      return digitsOnly.length === 10;
    }

    // US/Canada (+1) - 10 digits
    if (countryCode === '+1') {
      return digitsOnly.length === 10;
    }

    // UK (+44) - 10 digits
    if (countryCode === '+44') {
      return digitsOnly.length === 10;
    }

    // Australia (+61) - 9 digits
    if (countryCode === '+61') {
      return digitsOnly.length === 9;
    }

    // Germany (+49) - 10-11 digits
    if (countryCode === '+49') {
      return digitsOnly.length >= 10 && digitsOnly.length <= 11;
    }

    // France (+33) - 9 digits
    if (countryCode === '+33') {
      return digitsOnly.length === 9;
    }

    // Default: validate for 7-15 digits (most countries fall in this range)
    return digitsOnly.length >= 7 && digitsOnly.length <= 15;
  };

  // Validation function
  const validateForm = (): boolean => {
    const isFullNameValid = fullName.trim().length > 0;

    if (isPhoneInput) {
      // Phone number validation based on country code
      const isPhoneValid = validatePhoneNumber(phoneNumber, selectedCountryCode);
      return isFullNameValid && isPhoneValid;
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const isEmailValid = emailRegex.test(email.trim());
      return isFullNameValid && isEmailValid;
    }
  };

  const isValid = validateForm();

  const handleSendCode = () => {
    if (isValid) {
      if (propOnSendCode) {
        if (isPhoneInput) {
          propOnSendCode({
            fullName: fullName.trim(),
            phoneNumber: phoneNumber.trim(),
            countryCode: selectedCountryCode,
          });
        } else {
          propOnSendCode({
            fullName: fullName.trim(),
            email: email.trim(),
          });
        }
      } else {
        // Navigate to OTPVerificationScreen
        // Check if we're in the ApplicationScreen flow
        const routeParams = route?.params as any;
        const fromApplicationScreen = routeParams?.fromApplicationScreen || false;

        if (isPhoneInput) {
          const fullPhoneNumber = `${selectedCountryCode}${phoneNumber.trim()}`;
          console.log('Send code for:', { fullName, phoneNumber: fullPhoneNumber, countryCode: selectedCountryCode });
          // Pass fromApplicationScreen flag so it knows to navigate back to ApplicationScreen after phone OTP
          navigation.navigate('OTPVerificationScreen', {
            email: fullPhoneNumber,
            inputType: 'phone',
            fromLoginDetails: true, // Always true when coming from LoginDetails
            fromApplicationScreen: fromApplicationScreen, // Pass through the flag if from ApplicationScreen
          });
        } else {
          console.log('Send code for:', { fullName, email });
          navigation.navigate('OTPVerificationScreen', {
            email: email.trim(),
            inputType: 'email',
            fromLoginDetails: true, // Always true when coming from LoginDetails
            fromApplicationScreen: fromApplicationScreen, // Pass through the flag if from ApplicationScreen
          });
        }
      }
    }
  };

  const handleBack = () => {
    if (propOnBack) {
      propOnBack();
    } else if (navigation) {
      navigation.goBack();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <Image
              source={Images.backArrowBlackIcon}
              // style={styles.backarrowImage}
              style={[styles.backarrowImage, I18nManager.isRTL && { transform: [{ scaleX: -1 }] },]}
              resizeMode="contain"
            />
          </TouchableOpacity>
          <View style={styles.logoSection}>
            <Image
              source={Images.logoIcon}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          {/* Full name Section */}
          <View style={styles.formSection}>
            <Text style={styles.label}>{t('label_full_name')}</Text>
            <TextInput
              style={styles.input}
              value={fullName}
              onChangeText={setFullName}
              placeholder={t('name')}
              placeholderTextColor={AppColors.black_005}
              autoCapitalize="words"
              autoCorrect={false}
              // editable={false}
              textAlign={isRTL ? 'right' : 'left'}
            />
          </View>

          {/* Phone number or Email Section */}
          <View style={styles.formSection}>
            {isPhoneInput ? (
              <>
                <Text style={styles.label}>{t('label_phone_number')}</Text>
                <Text style={styles.description}>{t('enter_mobile_desc')}</Text>

                <View style={styles.phoneInputContainer}>
                  <TouchableOpacity
                    style={styles.countryCodeContainer}
                    onPress={() => setShowCountryPicker(!showCountryPicker)}
                  >
                    <View style={styles.flagCircle}>
                      <Image
                        source={{ uri: getFlagUrl(selectedCountryCodeISO) }}
                        style={styles.flag}
                        resizeMode="stretch"
                      />
                    </View>
                    <Text style={styles.countryCode}>{selectedCountryCode}</Text>
                  </TouchableOpacity>
                  <TextInput
                    style={styles.phoneInput}
                    value={phoneNumber}
                    onChangeText={handlePhoneNumberChange}
                    placeholder={selectedCountryCode === '+91' ? "9325451346" : t('enter_mobile_number')}
                    placeholderTextColor={AppColors.black_005}
                    keyboardType="phone-pad"
                    maxLength={getMaxPhoneLength(selectedCountryCode)}
                    textAlign={isRTL ? 'right' : 'left'}
                  />
                </View>

                {/* Country Picker Dropdown */}
                {showCountryPicker && (
                  <View style={styles.pickerContainer}>
                    <View style={styles.searchContainer}>
                      <TextInput
                        style={styles.searchInput}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        placeholder={t('search_country_or_code')}
                        placeholderTextColor={AppColors.black_037}
                        autoFocus={true}
                        textAlign={isRTL ? 'right' : 'left'}
                      />
                      <TouchableOpacity
                        style={styles.closeButton}
                        onPress={() => {
                          setShowCountryPicker(false);
                          setSearchQuery('');
                        }}
                      >
                        <Text style={styles.closeButtonText}>✕</Text>
                      </TouchableOpacity>
                    </View>
                    <FlatList
                      data={filteredCountries}
                      renderItem={renderCountryItem}
                      keyExtractor={(item, index) => `${item.code}-${index}`}
                      style={styles.countryList}
                      showsVerticalScrollIndicator={true}
                      keyboardShouldPersistTaps="handled"
                      nestedScrollEnabled={true}
                      ListEmptyComponent={
                        <Text style={styles.emptyText}>
                          No countries found
                        </Text>
                      }
                    />
                  </View>
                )}
              </>
            ) : (

              <>
                <Text style={styles.label}>{t('email')}</Text>
                <Text style={styles.description}>
                  {t('desc_email')}
                </Text>
                <TextInput
                  style={styles.input}
                  value={email}
                  onChangeText={setEmail}
                  placeholder={t('enter_email')}
                  placeholderTextColor={AppColors.black_005}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  textAlign={isRTL ? 'right' : 'left'}
                />
              </>
            )}



            <Text style={styles.hint}>
              {t('verification_helper')}
            </Text>
          </View>

          {/* Send Code Button */}
          <TouchableOpacity
            style={[
              styles.sendButton,
              {
                backgroundColor: isValid ? AppColors.blue_015 : AppColors.blue_012,
                borderColor: isValid ? AppColors.blue_023 : AppColors.black_016,
              },
            ]}
            disabled={!isValid}
            onPress={handleSendCode}
          >
            <Text style={styles.sendButtonText}>{t('send_code')}</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.white,
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: ScaleFont(20),
    paddingVertical: ScaleFont(16),
  },
  logoSection: { alignItems: "center", marginTop: ScaleFont(10) },
  logoImage: { width: ScaleFont(110), height: ScaleFont(60), marginBottom: ScaleFont(15) },
  backButton: {
    marginRight: ScaleFont(20),
  },
  backarrowImage: {
    width: ScaleFont(20),
    height: ScaleFont(20),
  },

  logoText: {
    fontSize: ScaleFont(18),
    fontFamily: Fonts.PoppinsMedium,
  },
  logoBlue: {
    color: AppColors.blue_054,
  },
  logoOrange: {
    color: AppColors.orange_004,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: ScaleFont(20),
    paddingTop: ScaleFont(24),
    paddingBottom: ScaleFont(40),
  },
  formSection: {
    marginBottom: ScaleFont(24),
  },
  label: {
    fontSize: ScaleFont(18),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.blue_003,
    marginBottom: ScaleFont(12),
  },
  description: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.black_040,
    lineHeight: ScaleFont(18),
    marginBottom: ScaleFont(16),
  },
  input: {
    backgroundColor: AppColors.white,
    borderWidth: 2,
    borderColor: AppColors.blue_007,
    borderRadius: ScaleFont(18),
    paddingHorizontal: ScaleFont(10),
    paddingVertical: ScaleFont(10),
    fontSize: ScaleFont(15),
    color: AppColors.blue_003,
    fontFamily: Fonts.PoppinsRegular,
  },
  phoneInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.white,
    borderWidth: 2,
    borderColor: AppColors.blue_007,
    borderRadius: ScaleFont(20),
    overflow: 'hidden',
  },
  countryCodeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: ScaleFont(12),
    paddingVertical: ScaleFont(7),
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
    color: AppColors.blue_003,
    fontFamily: Fonts.PoppinsRegular,
  },
  phoneInput: {
    flex: 1,
    borderRadius: ScaleFont(18),
    paddingHorizontal: ScaleFont(5),
    // paddingVertical: ScaleFont(0),
    fontSize: ScaleFont(15),
    color: AppColors.blue_003,
    fontFamily: Fonts.PoppinsRegular,
  },
  hint: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.black_038,
    marginTop: ScaleFont(12),
    lineHeight: ScaleFont(16),
  },
  sendButton: {
    width: "100%",
    paddingVertical: ScaleFont(16),
    borderRadius: ScaleFont(12),
    borderBottomWidth: ScaleFont(6),
    elevation: ScaleFont(3),
    alignItems: 'center',
    marginTop: ScaleFont(32),
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  sendButtonText: {
    color: AppColors.white,
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: ScaleFont(12),
    paddingVertical: ScaleFont(8),
    borderBottomWidth: 1,
    borderBottomColor: AppColors.blue_062,
  },
  searchInput: {
    flex: 1,
    fontSize: ScaleFont(14),
    color: AppColors.blue_003,
    paddingVertical: ScaleFont(8),
    paddingHorizontal: ScaleFont(8),
    fontFamily: Fonts.PoppinsRegular,
  },
  closeButton: {
    padding: ScaleFont(8),
  },
  closeButtonText: {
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
    color: AppColors.blue_003,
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
});

export default LoginDetails;