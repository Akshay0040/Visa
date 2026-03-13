import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TextInput,
  TouchableOpacity,
  I18nManager,
} from 'react-native';
import { ScaleFont } from '../../../common/ScaleFonts';
import { Fonts } from '../../../common/Fonts';
import CountrySelectorModal from '../../../common/CountrySelectorModal';
import DatePickerModal from '../../common/DatePickerModal';
import ApiService from '../../../services/ApiService';
import { useTranslation } from 'react-i18next';
import i18n from '../../../assets/i18n/i18n';
import { Images } from '../../../assets/images';
import FormTextInputField from '../applicationComponents/FormTextInputField';
import NationalitySelectField from '../applicationComponents/NationalitySelectField';
import DatePickerField from '../applicationComponents/DatePickerField';
import { AppColors } from '../../../common/Colors';
import { trackEvent } from '../../../analytics/tracker';
import { EventConstants } from '../../../common/EventsConstant';


interface Props {
  initialValues?: any;
  onProgressUpdate: (completedFields: number) => void;
  onShowToast?: (message: string, type: 'success' | 'error' | 'info') => void;
  onFieldChange?: (id: string, value: any) => void;
  onFieldUpdate?: (id: string, value: any) => void;
  onFileChange?: (id: string, file: any) => void;
}

interface Country {
  name: string;
  code: string;
  flag: string;
  nationality: string;
  residency: string;
  popularCities: string[];
  acronyms: string[];
}

interface PassportDetails {
  fullName: string;
  nationality: string;
  passportNumber: string;
  passportExpiry: string;
  dateOfBirth: string;
}

interface FormErrors {
  fullName?: string;
  nationality?: string;
  passportNumber?: string;
  passportExpiry?: string;
  dateOfBirth?: string;
}

const ReviewPassportStep: React.FC<Props> = ({
  initialValues,
  onProgressUpdate,
  onShowToast,
  onFieldChange,
}) => {
  const { t } = useTranslation();
  const [details, setDetails] = useState<PassportDetails>({
    fullName: initialValues?.passport?.fullName ?? '',
    nationality: initialValues?.passport?.nationality ?? '',
    passportNumber: initialValues?.passport?.passportNumber ?? '',
    passportExpiry: initialValues?.passport?.passportExpiry ?? '',
    dateOfBirth: initialValues?.passport?.dateOfBirth ?? '',
  });



  // ✅ Track the initial values we started with to prevent overwriting user input
  const initialValuesRef = React.useRef(initialValues);
  const isMounted = React.useRef(false);
  const userHasEdited = React.useRef(false); // Track if user has made any edits

  // ✅ Only sync on mount or when initialValues fundamentally changes (different traveler)
  useEffect(() => {
    // On first mount, initialize from initialValues
    if (!isMounted.current) {
      if (initialValues?.passport) {
        // Format dates if they exist (in case they come as ISO strings from mock data)
        const formatDateIfNeeded = (dateValue: any): string => {
          if (!dateValue) return '';
          // If it's already in display format (contains month name like "Sep"), return as is
          if (typeof dateValue === 'string' && /[A-Za-z]{3}/.test(dateValue)) {
            return dateValue;
          }
          // If it's an ISO date string, format it
          try {
            return formatDateDisplay(dateValue);
          } catch {
            return dateValue;
          }
        };

        setDetails({
          fullName: initialValues.passport.fullName || '',
          nationality: initialValues.passport.nationality || '',
          passportNumber: initialValues.passport.passportNumber || '',
          passportExpiry: formatDateIfNeeded(initialValues.passport.passportExpiry),
          dateOfBirth: formatDateIfNeeded(initialValues.passport.dateOfBirth),
        });
      } else {
        // Clear fields if initialValues is empty (new traveler)
        setDetails({
          fullName: '',
          nationality: '',
          passportNumber: '',
          passportExpiry: '',
          dateOfBirth: '',
        });
      }
      initialValuesRef.current = initialValues;
      isMounted.current = true;
      userHasEdited.current = false;
      return;
    }

    // After mount, only update if the initialValues represent a completely different traveler
    // AND user hasn't made any edits (to prevent overwriting user input)
    if (userHasEdited.current) {
      // User has edited, don't overwrite their changes
      return;
    }

    const prevPassport = initialValuesRef.current?.passport || {};
    const currPassport = initialValues?.passport || {};
    const prevName = prevPassport.fullName || '';
    const currName = currPassport.fullName || '';
    const isDifferentTraveler = prevName && currName && prevName !== currName;
    const wasEmptyNowHasData = !prevName && currName;

    if (isDifferentTraveler || wasEmptyNowHasData) {
      setDetails({
        fullName: currPassport.fullName || '',
        nationality: currPassport.nationality || '',
        passportNumber: currPassport.passportNumber || '',
        passportExpiry: currPassport.passportExpiry || '',
        dateOfBirth: currPassport.dateOfBirth || '',
      });
      initialValuesRef.current = initialValues;
      userHasEdited.current = false; // Reset edit flag for new traveler
    }
  }, [initialValues]);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isNationalityModalVisible, setIsNationalityModalVisible] =
    useState(false);
  const [isDobModalVisible, setIsDobModalVisible] = useState(false);
  const [isExpiryModalVisible, setIsExpiryModalVisible] = useState(false);
  const [countries, setCountries] = useState<Country[]>([]);
  const [loading, setLoading] = useState(false);

  // Helper function to get flag URL
  const getFlagUrl = (countryCode: string) =>
    `https://flagcdn.com/w80/${countryCode.toLowerCase()}.png`;

  // Get current nationality country code for flag display
  const getCurrentNationalityCode = (nationality: string): string => {
    const country = countries.find(
      c =>
        c.nationality.toLowerCase() === nationality.toLowerCase() ||
        c.name.toLowerCase() === nationality.toLowerCase(),
    );
    return country?.code || 'AE'; // Default to UAE if not found
  };

  // Format date from ISO string to display format (e.g., "09 Sep 2026")
  const formatDateDisplay = (isoDate: string): string => {
    if (!isoDate) return '';
    try {
      const date = new Date(isoDate);
      const day = date.getDate();
      const month = date.toLocaleString('default', { month: 'short' });
      const year = date.getFullYear();
      return `${day.toString().padStart(2, '0')} ${month} ${year}`;
    } catch {
      return isoDate;
    }
  };

  // Validation function
  const validateField = (
    field: keyof PassportDetails,
    value: string,
  ): string | undefined => {
    switch (field) {
      case 'fullName':
        if (!value || value.trim().length === 0) {
          return t('review_passport_full_name_required');
        }
        if (value.trim().length < 2) {
          return t('review_passport_full_name_min');
        }
        return undefined;
      case 'nationality':
        if (!value || value.trim().length === 0) {
          return t('review_passport_nationality_required');
        }
        return undefined;
      case 'passportNumber':
        if (!value || value.trim().length === 0) {
          return t('review_passport_passport_number_required');
        }
        if (value.trim().length < 5) {
          return t('review_passport_passport_number_min');
        }
        return undefined;
      case 'passportExpiry':
        if (!value || value.trim().length === 0) {
          return t('review_passport_expiry_required');
        }
        return undefined;
      case 'dateOfBirth':
        if (!value || value.trim().length === 0) {
          return t('review_passport_dob_required');
        }
        return undefined;
      default:
        return undefined;
    }
  };

  // Calculate completed fields count
  const calculateCompletedFields = (values: PassportDetails): number => {
    let count = 0;
    if (values.fullName?.trim()) count++;
    if (values.nationality?.trim()) count++;
    if (values.passportNumber?.trim()) count++;
    if (values.passportExpiry?.trim()) count++;
    if (values.dateOfBirth?.trim()) count++;
    return count;

  };


  // Update field value
  const setField = async (field: keyof PassportDetails, value: string) => {
    // Mark that user has edited
    userHasEdited.current = true;

    const params = {
      application_id: 1234567890,
      field_name: field,
      destination: 'Test',
    };
    // Event for field change for debugging
    await trackEvent(EventConstants.VISA_PASSPORT_EXTRACTION_FIELD_EDIT, params);

    //  Normalize value: trim and convert to string, empty string if null/undefined
    const normalizedValue = value !== undefined && value !== null ? String(value).trim() : '';

    // Pass empty string when field is cleared - parent will handle deletion from formData
    onFieldChange?.(field, normalizedValue);

    // Then update local state
    setDetails(prev => {
      const updated = { ...prev, [field]: normalizedValue };
      // Don't call onProgressUpdate here - let parent handle progress calculation from formData
      return updated;
    });

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }

    // Validate field in real-time
    const error = validateField(field, value);
    if (error) {
      setErrors(prev => ({ ...prev, [field]: error }));
    } else {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  // Handle blur event
  const handleBlur = (field: keyof PassportDetails) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    const error = validateField(field, details[field]);
    if (error) {
      setErrors(prev => ({ ...prev, [field]: error }));
    }
  };

  // Load countries data from API
  useEffect(() => {
    const loadCountries = async () => {
      setLoading(true);
      try {
        const result: any = await ApiService.request(
          'v1/visa/countries/all',
          '',
          'GET',
        );

        if (result?.response && Array.isArray(result.response)) {
          const mapped = result.response.map((item: any) => ({
            id: item.id || item.isoCode || Math.random().toString(),
            name: item.residency || item.countryName || '',
            code: item.isoCode || '',
            flag: item.flag || '',
            nationality: item.nationality || '',
            residency: item.residency || '',
            popularCities: item.popularCities || [],
            acronyms: item.acronyms || [],
          }));

          setCountries(mapped);
        } else {
          console.warn('⚠️ Invalid countries response:', result);
        }
      } catch (error) {
        console.error('❌ Error fetching countries:', error);
      } finally {
        setLoading(false);
      }
    };

    loadCountries();
  }, []);

  // Add this useEffect AFTER your existing state declarations
  useEffect(() => {
    // Update nationality to translated value when language changes
    // Only if it's currently set to a default nationality value
    const defaultNationalities = ['Emirati', 'اماراتي', ''];
    if (defaultNationalities.includes(details.nationality)) {
      const translatedNationality = t('field_default_nationality');
      setDetails(prev => ({
        ...prev,
        nationality: translatedNationality
      }));
      // Also update parent
      onFieldChange?.('nationality', translatedNationality);
    }
  }, [i18n.language]); // Trigger when language changes
  // Initialize progress
  // Removed initial progress update - progress is now calculated from formData in parent
  // useEffect(() => {
  //   const completed = calculateCompletedFields(details);
  //   onProgressUpdate(completed);
  // }, []);

  const modalCountries = countries.map(c => ({
    name: c.name,
    code: c.code,
    flag: c.flag || getFlagUrl(c.code),
    nationality: c.nationality,
    residency: c.residency,
    popularCities: c.popularCities || [],
    acronyms: c.acronyms || [],
  }));

  return (
    <View style={styles.container}>
      <View style={styles.successBanner}>
        <Image
          source={Images.passportAutofillIcon}
          style={styles.successBannerIcon}
        />
        <View style={styles.successTextContainer}>
          <Text style={styles.successBannerTitle}>
            {t('review_passport_autofilled_title')}
          </Text>
          <Text style={styles.successSubtitle}>
            {t('review_passport_autofilled_subtitle')}
          </Text>
        </View>
      </View>

      <View style={styles.formContainer}>
        <FormTextInputField
          label={t('review_passport_full_name')}
          value={details.fullName}
          onChangeText={v => setField('fullName', v)}
          onBlur={() => handleBlur('fullName')}
          placeholder={t('review_passport_full_name_placeholder')}
          error={errors.fullName}
          touched={touched.fullName}
          styles={styles}
        />

        <NationalitySelectField
          label={t('review_passport_nationality')}
          value={details.nationality}
          placeholder={t('review_passport_select_nationality')}
          onPress={() => setIsNationalityModalVisible(true)}
          flagUri={
            details.nationality
              ? getFlagUrl(getCurrentNationalityCode(details.nationality))
              : undefined
          }
          error={errors.nationality}
          touched={touched.nationality}
          styles={styles}
        />

        <FormTextInputField
          label={t('review_passport_passport_number')}
          value={details.passportNumber}
          onChangeText={v => setField('passportNumber', v)}
          onBlur={() => handleBlur('passportNumber')}
          placeholder={t('review_passport_passport_number_placeholder')}
          error={errors.passportNumber}
          touched={touched.passportNumber}
          styles={styles}
        />

        <DatePickerField
          label={t('review_passport_expiry')}
          value={details.passportExpiry}
          placeholder={t('select_expiry_date')}
          onPress={() => setIsExpiryModalVisible(true)}
          placeholderTextColor={AppColors.black_017}
          error={errors.passportExpiry}
          touched={touched.passportExpiry}
          styles={styles}
        />

        <DatePickerField
          label={t('review_passport_dob')}
          value={details.dateOfBirth}
          placeholder={t('select_date_of_birth')}
          onPress={() => setIsDobModalVisible(true)}
          placeholderTextColor={AppColors.white_004}
          error={errors.dateOfBirth}
          touched={touched.dateOfBirth}
          styles={styles}
        />
      </View>

      {/* Nationality Selection Modal */}
      <CountrySelectorModal
        visible={isNationalityModalVisible}
        title={t('select_nationality_title')}
        countries={modalCountries}
        onClose={() => setIsNationalityModalVisible(false)}
        onSelect={country => {
          const selectedNationality =
            country.nationality || country.name || '';
          setField('nationality', selectedNationality);
          setTouched(prev => ({ ...prev, nationality: true }));
          setIsNationalityModalVisible(false);
        }}
      />

      {/* Date of Birth Picker */}
      <DatePickerModal
        isVisible={isDobModalVisible}
        onClose={() => setIsDobModalVisible(false)}
        onSelect={dateString => {
          const formattedDate = formatDateDisplay(dateString);
          setField('dateOfBirth', formattedDate);
          setTouched(prev => ({ ...prev, dateOfBirth: true }));
        }}
        maxDate={new Date().toISOString().split('T')[0]}
        // ✅ Allow past years, disable future years for date of birth
        minDate={new Date(new Date().setFullYear(new Date().getFullYear() - 100)).toISOString().split('T')[0]}
        title={t('select_date_of_birth_title')}
      />

      {/* Passport Expiry Picker */}
      <DatePickerModal
        isVisible={isExpiryModalVisible}
        onClose={() => setIsExpiryModalVisible(false)}
        onSelect={dateString => {
          const formattedDate = formatDateDisplay(dateString);
          setField('passportExpiry', formattedDate);
          setTouched(prev => ({ ...prev, passportExpiry: true }));
        }}
        // ✅ Allow future dates for passport expiry (set maxDate to a far future date, e.g., 50 years from now)
        maxDate={new Date(new Date().setFullYear(new Date().getFullYear() + 50)).toISOString().split('T')[0]}
        // ✅ Allow past dates (e.g., if passport was issued in the past and expires soon)
        minDate={new Date(new Date().setFullYear(new Date().getFullYear() - 10)).toISOString().split('T')[0]}
        title={t('select_passport_expiry_date')}
      />
    </View>
  );
};

export default ReviewPassportStep;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: ScaleFont(30),
  },
  successBanner: {
    flexDirection: 'row',
    backgroundColor: AppColors.green_001,
    paddingHorizontal: ScaleFont(16),
    paddingVertical: ScaleFont(12),
    borderRadius: ScaleFont(12),
    marginVertical: ScaleFont(10),
    width: '100%',
  },
  successBannerIcon: {
    width: ScaleFont(20),
    height: ScaleFont(20),
    marginRight: ScaleFont(12),
    alignSelf: 'center',
  },
  successTextContainer: { flex: 1 },
  successBannerTitle: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.green_002,
    marginBottom: ScaleFont(2),
  },
  successSubtitle: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.green_002,

  },
  formContainer: { width: '100%' },
  fieldContainer: { marginBottom: ScaleFont(16) },
  fieldLabel: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.white_004,
    marginBottom: ScaleFont(8),
    textAlign: 'left'

  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.white,
    borderWidth: ScaleFont(1),
    borderColor: AppColors.blue_007,
    borderRadius: ScaleFont(14),
    paddingHorizontal: ScaleFont(12),
    minHeight: ScaleFont(48),
  },
  inputError: {
    borderColor: AppColors.red_002,
    borderWidth: ScaleFont(1),
  },
  textInput: {
    flex: 1,
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.blue_003,
    paddingVertical: 0,
    textAlignVertical: 'center',
    textAlign: 'left'

  },
  flagIcon: {
    width: ScaleFont(20),
    height: ScaleFont(20),
    borderRadius: ScaleFont(15),
    marginRight: ScaleFont(10),
  },
  dropdownIcon: {
    width: ScaleFont(10),
    height: ScaleFont(10),
    resizeMode: 'contain',
  },
  calendarIcon: {
    width: ScaleFont(16),
    height: ScaleFont(16),
    marginLeft: ScaleFont(8),
  },
  errorText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.red_002,
    marginTop: ScaleFont(4),
  },
});
