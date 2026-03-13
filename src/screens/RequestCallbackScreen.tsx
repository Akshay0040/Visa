import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  I18nManager,
  ActivityIndicator,
} from 'react-native';
import { ScaleFont } from '../common/ScaleFonts';
import { Fonts } from '../common/Fonts';
import { useTranslation } from 'react-i18next';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import type { RootStackParamList } from '../navigations/AppNavigator';
import { countryCodes } from 'react-native-country-codes-picker';
import { getUserData } from '../utils/onBoardStorage';
import CommonToast from '../common/CommonToast';
import ApiService from '../services/ApiService';
import { Images } from '../assets/images';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppColors } from '../common/Colors';
import { trackEvent } from '../analytics/tracker';
import { EventConstants } from '../common/EventsConstant';

type RequestCallbackScreenRouteProp = RouteProp<
  RootStackParamList,
  'RequestCallbackScreen'
>;

const RequestCallbackScreen: React.FC = () => {
  const route = useRoute<RequestCallbackScreenRouteProp>();
  const navigation = useNavigation();
  const visaAvailable = route.params?.visaAvailable ?? true;
  const { t } = useTranslation();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [subscribe, setSubscribe] = useState(false);
  const [selectedCountryCode, setSelectedCountryCode] = useState('+91');
  const [selectedCountryCodeISO, setSelectedCountryCodeISO] = useState('IN');
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [errors, setErrors] = useState({
    fullName: '',
    phone: '',
    email: '',
    message: '',
    agreeTerms: '',
  });
  const [toastVisible, setToastVisible] = useState(false);
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>('success');
  const [toastMessage, setToastMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
const headerTitle = route.params?.headerTitle || t('Request a call back');
  const handleToastHide = () => {
    setToastVisible(false);
  };

  const trackRequestCallbackViewed = async () => {
    const params = {
      sku_id: '1234567890', //if available
      entry_method: 'destination/contact',
      destination: 'Test',
    };
    await trackEvent(EventConstants.VISA_LEAD_FORM_VIEW, params);
  };

  useEffect(() => {
    trackRequestCallbackViewed();
  }, []);

  // Get numeric country code from dial code
  const getNumericCountryCode = (dialCode: string): number => {
    // Remove + sign and convert to number
    const numericCode = parseInt(dialCode.replace('+', ''), 10);
    return numericCode || 91; // Default to 91 (India) if invalid
  };

  const handleSubmit = async () => {
    if (!formIsValid || isSubmitting) return;

    setIsSubmitting(true);
    try {
      // Clean and validate phone number
      const phoneDigits = phone.replace(/\D/g, '');
      const phoneNumber = parseInt(phoneDigits, 10);
      
      // Validate phone number is a valid positive integer
      if (isNaN(phoneNumber) || phoneNumber <= 0) {
        setErrors({ ...errors, phone: t('Enter a valid phone number') });
        setIsSubmitting(false);
        return;
      }

      // Get country code
      const countryCode = getNumericCountryCode(selectedCountryCode);
      if (countryCode <= 0) {
        setErrors({ ...errors, phone: t('Invalid country code') });
        setIsSubmitting(false);
        return;
      }

      // Prepare request payload - ensure all fields are properly formatted
      const trimmedFullName = fullName.trim();
      const trimmedEmail = email.trim().toLowerCase();
      const trimmedQuery = message.trim();
      
      // Validate required fields are not empty
      if (!trimmedFullName || !trimmedEmail || !trimmedQuery) {
        setErrors({
          ...errors,
          fullName: !trimmedFullName ? t('Full name is required') : '',
          email: !trimmedEmail ? t('Email ID is required') : '',
          message: !trimmedQuery ? t('This field is required') : '',
        });
        setIsSubmitting(false);
        return;
      }

      // Generate TrackingId and TransactionId
      const trackingId = "de2ade5e6a0b4c75b44ab079f4f0b0c";
      const transactionId = "de2ade5e6a0b4c75b44ab079f4f0b1b";

      // Structure request payload with Context and CreateTicketRequest
      const requestPayload = {
        Context: {
          UserAgent: 'Mozilla/5.0',
          TrackingId: trackingId,
          TransactionId: transactionId,
          IpAddress: '192.168.1.1',
          CountryCode: selectedCountryCodeISO || 'IN',
        },
        CreateTicketRequest: {
          FullName: trimmedFullName,
          PhoneNumber: phoneNumber,
          CountryCode: countryCode,
          EmailId: trimmedEmail,
          Query: trimmedQuery,
          TicketType: 'Question',
          RegisterUser: true,
          UserPrivacyAccepted: agreeTerms,
          UserMarketingConsent: subscribe,
        },
      };

      console.log('📤 Create Ticket Request Payload:', JSON.stringify(requestPayload, null, 2));

      // Call API
      const response = await ApiService.request(
        'v1/visa/tickets/create-ticket',
        requestPayload,
        'POST',
      );

      console.log('✅ Create Ticket API Response:', JSON.stringify(response, null, 2));

      // Navigate back to previous screen with toast message
      // Use reset to properly remove RequestCallbackScreen from navigation stack
      const state = navigation.getState();
      if (state && state.index > 0) {
        const previousRoute = state.routes[state.index - 1];
        // Reset navigation stack to remove RequestCallbackScreen
        // Keep all routes up to and including the previous route, update its params
        navigation.reset({
          index: state.index - 1,
          routes: state.routes.slice(0, state.index).map(async (route, idx) => {
            if (idx === state.index - 1) {
              const params = {
                sku_id: 'Test',
                entry_method: 'Test',
                destination: 'Test',
                visa_purpose: 'Test',
                visa_entry: 'Test',
                visa_mode: 'Test',
              };
              await trackEvent(EventConstants.VISA_LEAD_SUBMIT, params);
              // Update params for the previous route
              return {
                ...route,
                params: {
                  ...route.params,
                  showToast: true,
                  toastMessage: "Thank you! We've received your request. Our team will contact you soon.",
                  toastType: 'success',
                },
              };
            }
            return route;
          }),
        });
      } else {
        // Fallback: go back normally
        navigation.goBack();
      }
      
      // Don't clear form fields - keep the data as requested
    } catch (error: any) {
      console.error('❌ Error creating ticket:', error);
      console.error('❌ Error details:', JSON.stringify(error, null, 2));
      
      // Extract error message from API response
      let errorMessage = "Failed to submit your request. Please try again.";
      if (error?.errors) {
        const errorMessages: string[] = [];
        Object.keys(error.errors).forEach(key => {
          if (Array.isArray(error.errors[key])) {
            errorMessages.push(...error.errors[key]);
          }
        });
        if (errorMessages.length > 0) {
          errorMessage = errorMessages[0];
        }
      } else if (error?.message) {
        errorMessage = error.message;
      }
      
      // Show error toast on current screen (don't navigate back on error)
      setToastType('error');
      setToastMessage(errorMessage);
      setToastVisible(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Fetch residency data on mount
  useEffect(() => {
    fetchLocalizedData();
  }, []);

  const fetchLocalizedData = async () => {
    const storedData = await getUserData();

    if (storedData?.residency?.code) {
      const residencyCode = storedData.residency.code.toUpperCase();

      // Find matching country in countryCodes
      const matchedCountry = countryCodes.find(
        country => country.code === residencyCode,
      );

      if (matchedCountry) {
        setSelectedCountryCode(matchedCountry.dial_code);
        setSelectedCountryCodeISO(matchedCountry.code);
      } else {
        console.warn(`No country found for residency code: ${residencyCode}`);
      }
    }
  };

  // Filter countries based on search query
  const filteredCountries = useMemo(() => {
    if (!searchQuery.trim()) {
      return countryCodes;
    }
    const query = searchQuery.toLowerCase();
    return countryCodes.filter(
      country =>
        country.name?.en.toLowerCase().includes(query) ||
        country.dial_code.includes(query),
    );
  }, [searchQuery]);

  const handleCountrySelect = (item: any) => {
    setSelectedCountryCode(item.dial_code);
    setSelectedCountryCodeISO(item.code || 'IN');
    setShowCountryPicker(false);
    setSearchQuery('');
    // Clear phone number when country changes to avoid validation issues
    setPhone('');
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
    const trimmedText = text.replace(/\s/g, '');
    setPhone(trimmedText);
  };

  // Get max length for phone number based on country code
  const getMaxPhoneLength = (countryCode: string): number => {
    if (countryCode === '+91') return 10;
    if (countryCode === '+1') return 10;
    if (countryCode === '+44') return 10;
    if (countryCode === '+61') return 9;
    if (countryCode === '+49') return 11;
    if (countryCode === '+33') return 9;
    return 15;
  };

  // Country-specific phone number validation
  const validatePhoneNumber = (phone: string, countryCode: string): boolean => {
    const digitsOnly = phone.replace(/\D/g, '');

    if (countryCode === '+91') return digitsOnly.length === 10;
    if (countryCode === '+1') return digitsOnly.length === 10;
    if (countryCode === '+44') return digitsOnly.length === 10;
    if (countryCode === '+61') return digitsOnly.length === 9;
    if (countryCode === '+49')
      return digitsOnly.length >= 10 && digitsOnly.length <= 11;
    if (countryCode === '+33') return digitsOnly.length === 9;

    return digitsOnly.length >= 7 && digitsOnly.length <= 15;
  };

  const isValidEmail = (email: string) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email.toLowerCase());
  };

  const isValidPhone = (phone: string) => {
    return validatePhoneNumber(phone, selectedCountryCode);
  };

  const formIsValid =
    fullName.trim().length > 0 &&
    isValidPhone(phone) &&
    isValidEmail(email) &&
    message.trim().length >= 10 &&
    agreeTerms;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent' }}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backBtn}
          >
            <Image
              source={Images.arrowLeftIcon}
              style={[
                styles.icon,
                I18nManager.isRTL && { transform: [{ scaleX: -1 }] },
              ]}
            />
          </TouchableOpacity>

          {/* <Text style={styles.screenTitle}>{t('Request a call back')}</Text> */}
          <Text style={styles.screenTitle}>{headerTitle}</Text>
        </View>

        {/* Scroll Content */}
        <ScrollView showsVerticalScrollIndicator={false}>
          <Text style={styles.heading}>
            {visaAvailable
              ? t('Need help with your visa?')
              : t("We're sorry, this visa isn't available online yet")}
          </Text>

          <Text style={styles.subText}>
            {visaAvailable
              ? t(
                'Share your details & our team will guide you with the next steps',
              )
              : t(
                'Share your details & our visa experts will contact you with alternate options or assist you with a manual experience',
              )}
          </Text>

          {/* Full Name */}
          <Text style={styles.inputLabel}>{t('Full name')}</Text>
          <TextInput
            style={[styles.input, errors.fullName && { borderColor: AppColors.red_002 }]}
            placeholder={t('Full name')}
            placeholderTextColor={AppColors.black_005}
            value={fullName}
            onChangeText={value => {
              setFullName(value);
              if (errors.fullName) {
                setErrors({ ...errors, fullName: '' });
              }
            }}
            onBlur={() => {
              if (!fullName.trim()) {
                setErrors({
                  ...errors,
                  fullName: t('review_passport_full_name_required'),
                });
              }
            }}
          />
          {errors.fullName !== '' && (
            <Text style={styles.errorText}>{errors.fullName}</Text>
          )}

          {/* Phone Number with Country Code Extension */}
          <Text style={styles.inputLabel}>{t('Phone number')}</Text>

          <View
            style={[
              styles.singlePhoneInputContainer,
              errors.phone && { borderColor: AppColors.red_002 },
            ]}
          >
            <View style={styles.countryCodeWrapper}>
              <Text style={styles.countryCodeText}>{selectedCountryCode}</Text>
            </View>

            <TextInput
              style={styles.singlePhoneInput}
              placeholder={t('Phone number')}
              placeholderTextColor={AppColors.black_005}
              keyboardType="phone-pad"
              value={phone}
              onChangeText={value => {
                const trimmed = value.replace(/\s/g, '');
                setPhone(trimmed);
                if (errors.phone) setErrors({ ...errors, phone: '' });
              }}
              maxLength={getMaxPhoneLength(selectedCountryCode)}
              onBlur={() => {
                if (!phone.trim()) {
                  setErrors({ ...errors, phone: t('Phone number is required') });
                } else if (!isValidPhone(phone)) {
                  setErrors({
                    ...errors,
                    phone: t('Enter a valid phone number'),
                  });
                }
              }}
            />
          </View>

          {errors.phone !== '' && (
            <Text style={styles.errorText}>{errors.phone}</Text>
          )}

          {/* Country Picker Dropdown */}
          {/* {showCountryPicker && (
          <View style={styles.pickerContainer}>
            <View style={styles.searchContainer}>
              <TextInput
                style={styles.searchInput}
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder={t('search_country_or_code')}
                placeholderTextColor="#A0AEC0"
                autoFocus={true}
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
        )} */}

          {/* Email */}
          <Text style={styles.inputLabel}>{t('Email ID')}</Text>
          <TextInput
            style={[styles.input, errors.email && { borderColor: AppColors.red_002 }]}
            placeholder={t('Email ID')}
            placeholderTextColor={AppColors.black_005}
            value={email}
            onChangeText={value => {
              setEmail(value);
              if (errors.email) setErrors({ ...errors, email: '' });
            }}
            onBlur={() => {
              if (!email.trim()) {
                setErrors({ ...errors, email: t('Email ID is required') });
              } else if (!isValidEmail(email)) {
                setErrors({ ...errors, email: t('Enter a valid email address') });
              }
            }}
          />
          {errors.email !== '' && (
            <Text style={styles.errorText}>{errors.email}</Text>
          )}

          {/* Help Message */}
          <Text style={styles.inputLabel}>{t('Tell us how we can help')}</Text>
          <TextInput
            style={[
              styles.messageBox,
              errors.message && { borderColor: AppColors.red_002 },
            ]}
            placeholder={t('Eg: Need help applying for schengen visa')}
            placeholderTextColor={AppColors.black_005}
            value={message}
            onChangeText={value => {
              setMessage(value);
              if (errors.message) {
                setErrors({ ...errors, message: '' });
              }
            }}
            multiline
            onBlur={() => {
              if (!message.trim()) {
                setErrors({ ...errors, message: t('This field is required') });
              } else if (message.trim().length < 10) {
                setErrors({ ...errors, message: t('Query must be at least 10 characters long') });
              }
            }}
          />
          {errors.message !== '' && (
            <Text style={styles.errorText}>{errors.message}</Text>
          )}

          {/* Terms */}
          <TouchableOpacity
            style={styles.modalCheckboxContainer}
            onPress={() => {
              const newValue = !agreeTerms;
              setAgreeTerms(newValue);

              if (!newValue) {
                setErrors({
                  ...errors,
                  agreeTerms: t('You must accept the Privacy Policy & Terms'),
                });
              } else {
                setErrors({ ...errors, agreeTerms: '' });
              }
            }}
          >
            <View
              style={[
                styles.modalCheckbox,
                agreeTerms
                  ? styles.modalCheckboxChecked
                  : styles.modalCheckboxUnchecked,
              ]}
            >
              {agreeTerms && (
                <Image
                  source={require('../assets/white_check.png')}
                  style={styles.modalCheckmark}
                />
              )}
            </View>

            <Text style={styles.checkboxText}>
              {t('I have read & accept the Privacy policy & Terms & conditions')}
            </Text>
          </TouchableOpacity>

          {errors.agreeTerms !== '' && (
            <Text style={styles.checkboxErrorText}>{errors.agreeTerms}</Text>
          )}

          {/* Subscribe */}
          <TouchableOpacity
            style={styles.modalCheckboxContainer}
            onPress={() => setSubscribe(!subscribe)}
          >
            <View
              style={[
                styles.modalCheckbox,
                subscribe
                  ? styles.modalCheckboxChecked
                  : styles.modalCheckboxUnchecked,
              ]}
            >
              {subscribe && (
                <Image
                  source={require('../assets/white_check.png')}
                  style={styles.modalCheckmark}
                />
              )}
            </View>
            <Text style={styles.checkboxText}>
              {t('Send me visa updates & travel deals by email (optional)')}
            </Text>
          </TouchableOpacity>

          {/* Submit */}
          <TouchableOpacity
            style={[styles.button, (!formIsValid || isSubmitting) && styles.buttonDisabled]}
            disabled={!formIsValid || isSubmitting}
            onPress={handleSubmit}
          >
            {isSubmitting ? (
              <ActivityIndicator size="small" color={AppColors.white} />
            ) : (
              <Text style={styles.buttonText}>
                {t('Request a call back')}
              </Text>
            )}
          </TouchableOpacity>
        </ScrollView>

        <CommonToast
          visible={toastVisible}
          type={toastType}
          message={toastMessage}
          onHide={handleToastHide}
        />
      </View>
    </SafeAreaView>
  );
};

export default RequestCallbackScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.white,
    paddingHorizontal: ScaleFont(28),
    paddingVertical: ScaleFont(10),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: ScaleFont(10),
    position: 'relative',
  },
  icon: {
    width: ScaleFont(24),
    height: ScaleFont(24),
    tintColor: AppColors.black,
  },
  backBtn: {
    marginRight: ScaleFont(12),
    zIndex: 10
  },
  screenTitle: {
    position: 'absolute',
    left: 0,
    right: 0,
    fontSize: ScaleFont(16),
    color: AppColors.black,
    fontFamily: Fonts.PoppinsMedium,
    textAlign: 'center',
  },
  heading: {
    fontSize: ScaleFont(18),
    color: AppColors.blue_003,
    marginBottom: ScaleFont(6),
    marginTop: ScaleFont(20),
    fontFamily: Fonts.PoppinsMedium,
  },
  subText: {
    fontSize: ScaleFont(12),
    color: AppColors.blue_003,
    marginBottom: ScaleFont(10),
    lineHeight: ScaleFont(18),
    fontFamily: Fonts.PoppinsRegular,
  },
  inputLabel: {
    fontSize: ScaleFont(14),
    color: AppColors.white_004,
    marginBottom: ScaleFont(6),
    marginTop: ScaleFont(10),
    fontFamily: Fonts.PoppinsRegular,
  },
  input: {
    borderWidth: ScaleFont(2),
    borderColor: AppColors.blue_007,
    backgroundColor: AppColors.white,
    borderRadius: ScaleFont(14),
    padding: ScaleFont(10),
    fontSize: ScaleFont(14),
    color: AppColors.blue_003,
    fontFamily: Fonts.PoppinsRegular,
    marginBottom: ScaleFont(10),
  },
  phoneInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: ScaleFont(10),
  },
  countryCodeContainer: {
    paddingHorizontal: ScaleFont(12),
    paddingVertical: ScaleFont(10),
    borderWidth: ScaleFont(2),
    borderColor: AppColors.blue_007,
    backgroundColor: AppColors.white,
    borderRadius: ScaleFont(14),
    marginRight: ScaleFont(8),
  },
  countryCode: {
    fontSize: ScaleFont(14),
    color: AppColors.blue_003,
    fontFamily: Fonts.PoppinsRegular,
  },
  phoneInput: {
    flex: 1,
    borderWidth: ScaleFont(2),
    borderColor: AppColors.blue_007,
    backgroundColor: AppColors.white,
    borderRadius: ScaleFont(14),
    padding: ScaleFont(10),
    fontSize: ScaleFont(14),
    color: AppColors.blue_003,
    fontFamily: Fonts.PoppinsRegular,
  },
  messageBox: {
    height: ScaleFont(90),
    borderWidth: ScaleFont(2),
    borderColor: AppColors.blue_007,
    backgroundColor: AppColors.white,
    borderRadius: ScaleFont(14),
    padding: ScaleFont(12),
    fontSize: 14,
    color: AppColors.blue_003,
    textAlignVertical: 'top',
    marginBottom: ScaleFont(10),
    fontFamily: Fonts.PoppinsRegular,
  },
  modalCheckboxContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginVertical: ScaleFont(10),
  },
  modalCheckbox: {
    width: ScaleFont(16),
    height: ScaleFont(16),
    borderRadius: ScaleFont(4),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: ScaleFont(10),
    marginTop: ScaleFont(2),
    borderWidth: ScaleFont(1),
  },
  modalCheckboxChecked: {
    backgroundColor: AppColors.blue_015,
    borderColor: AppColors.blue_015,
  },
  modalCheckboxUnchecked: {
    backgroundColor: AppColors.white,
    borderColor: AppColors.black_003,
  },
  modalCheckmark: {
    width: ScaleFont(8),
    height: ScaleFont(8),
    resizeMode: 'contain',
  },
  checkboxText: {
    fontSize: ScaleFont(12),
    color: AppColors.blue_003,
    flex: 1,
    lineHeight: ScaleFont(18),
    fontFamily: Fonts.PoppinsRegular,
  },
  button: {
    backgroundColor: AppColors.blue_001,
    paddingVertical: ScaleFont(15),
    borderRadius: ScaleFont(10),
    alignItems: 'center',
    marginTop: ScaleFont(20),
    marginBottom: ScaleFont(10),
    borderWidth: ScaleFont(1),
    borderColor: AppColors.blue_001,
    borderBottomWidth: ScaleFont(6),
    borderBottomColor: AppColors.blue_069,
  },
  buttonText: {
    color: AppColors.white,
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
  },
  buttonDisabled: {
    backgroundColor: AppColors.black_044,
    borderColor: AppColors.black_044,
    borderBottomWidth: ScaleFont(6),
    borderBottomColor: AppColors.black_045,
  },
  errorText: {
    color: AppColors.red_002,
    fontSize: ScaleFont(12),
    marginTop: ScaleFont(-4),
    marginBottom: ScaleFont(6),
    fontFamily: Fonts.PoppinsRegular,
  },
  checkboxErrorText: {
    color: AppColors.red_002,
    fontSize: ScaleFont(12),
    marginTop: ScaleFont(-4),
    marginBottom: ScaleFont(6),
    marginLeft: ScaleFont(28),
    fontFamily: Fonts.PoppinsRegular,
  },
  // Country Picker Styles
  pickerContainer: {
    backgroundColor: AppColors.white,
    borderWidth: 1,
    borderColor: AppColors.blue_062,
    borderRadius: ScaleFont(14),
    marginTop: ScaleFont(8),
    marginBottom: ScaleFont(10),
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
  singlePhoneInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: ScaleFont(2),
    borderColor: AppColors.blue_007,
    backgroundColor: AppColors.white,
    borderRadius: ScaleFont(14),
    paddingHorizontal: ScaleFont(10),
    marginBottom: ScaleFont(10),
    height: ScaleFont(50),
  },
  countryCodeWrapper: {
    paddingRight: ScaleFont(8),
    justifyContent: 'center',
    alignItems: 'center',
  },
  countryCodeText: {
    fontSize: ScaleFont(14),
    color: AppColors.blue_003,
    fontFamily: Fonts.PoppinsRegular,
  },
  singlePhoneInput: {
    flex: 1,
    fontSize: ScaleFont(14),
    color: AppColors.blue_003,
    fontFamily: Fonts.PoppinsRegular,
    paddingVertical: ScaleFont(10), // Add sufficient vertical padding
    minHeight: ScaleFont(40),
  },
});
