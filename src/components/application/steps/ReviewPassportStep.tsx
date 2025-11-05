import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { ScaleFont } from '../../../common/ScaleFonts';
import { Fonts } from '../../../common/Fonts';
import CountrySelectorModal from '../../../common/CountrySelectorModal';
import DatePickerModal from '../../common/DatePickerModal';
import ApiService from '../../../services/ApiService';

interface Props {
  onProgressUpdate: (completedFields: number) => void;
  onShowToast?: (message: string, type: 'success' | 'error' | 'info') => void;
  onFieldChange?: (fieldId: string, value: any) => void;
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
  onProgressUpdate,
  onShowToast,
  onFieldChange,
}) => {
  const [details, setDetails] = useState<PassportDetails>({
    fullName: 'Harsh Chaudhari',
    nationality: 'Emirati',
    passportNumber: 'M7654321',
    passportExpiry: '09 Sep 2026',
    dateOfBirth: '09 Sep 1996',
  });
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
  const validateField = (field: keyof PassportDetails, value: string): string | undefined => {
    switch (field) {
      case 'fullName':
        if (!value || value.trim().length === 0) {
          return 'Full name is required';
        }
        if (value.trim().length < 2) {
          return 'Full name must be at least 2 characters';
        }
        return undefined;
      case 'nationality':
        if (!value || value.trim().length === 0) {
          return 'Nationality is required';
        }
        return undefined;
      case 'passportNumber':
        if (!value || value.trim().length === 0) {
          return 'Passport number is required';
        }
        if (value.trim().length < 5) {
          return 'Passport number must be at least 5 characters';
        }
        return undefined;
      case 'passportExpiry':
        if (!value || value.trim().length === 0) {
          return 'Passport expiry date is required';
        }
        return undefined;
      case 'dateOfBirth':
        if (!value || value.trim().length === 0) {
          return 'Date of birth is required';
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
  const setField = (field: keyof PassportDetails, value: string) => {
    setDetails(prev => {
      const updated = { ...prev, [field]: value };
      const completed = calculateCompletedFields(updated);
      onProgressUpdate(completed);
      return updated;
    });

    // Notify parent of field changes
    if (onFieldChange) {
      onFieldChange(field, value);
    }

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
          'countries/all',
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

  // Initialize progress
  useEffect(() => {
    const completed = calculateCompletedFields(details);
    onProgressUpdate(completed);
  }, []);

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
          source={require('../../../assets/passport_autofill.png')}
          style={styles.successBannerIcon}
        />
        <View style={styles.successTextContainer}>
          <Text style={styles.successBannerTitle}>
            Passport details auto filled
          </Text>
          <Text style={styles.successSubtitle}>
            Please review your details below. You can edit if needed.
          </Text>
        </View>
      </View>

      <View style={styles.formContainer}>
        {/* Full Name */}
        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>Full name</Text>
          <View
            style={[
              styles.inputContainer,
              errors.fullName && touched.fullName && styles.inputError,
            ]}
          >
            <TextInput
              style={styles.textInput}
              value={details.fullName}
              onChangeText={v => setField('fullName', v)}
              onBlur={() => handleBlur('fullName')}
              placeholder="Enter full name"
              placeholderTextColor="#9CA3AF"
            />
          </View>
          {errors.fullName && touched.fullName && (
            <Text style={styles.errorText}>{errors.fullName}</Text>
          )}
        </View>

        {/* Nationality */}
        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>Nationality</Text>
          <TouchableOpacity
            style={[
              styles.inputContainer,
              errors.nationality &&
                touched.nationality &&
                styles.inputError,
            ]}
            onPress={() => setIsNationalityModalVisible(true)}
          >
            {details.nationality && (
              <Image
                source={{
                  uri: getFlagUrl(
                    getCurrentNationalityCode(details.nationality),
                  ),
                }}
                style={styles.flagIcon}
                resizeMode="stretch"
              />
            )}
            <Text style={[styles.textInput, { paddingVertical: 0 }]}>
              {details.nationality || 'Select nationality'}
            </Text>
            <Image
              source={require('../../../assets/downArrow.png')}
              style={styles.dropdownIcon}
            />
          </TouchableOpacity>
          {errors.nationality && touched.nationality && (
            <Text style={styles.errorText}>{errors.nationality}</Text>
          )}
        </View>

        {/* Passport Number */}
        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>Passport number</Text>
          <View
            style={[
              styles.inputContainer,
              errors.passportNumber &&
                touched.passportNumber &&
                styles.inputError,
            ]}
          >
            <TextInput
              style={styles.textInput}
              value={details.passportNumber}
              onChangeText={v => setField('passportNumber', v)}
              onBlur={() => handleBlur('passportNumber')}
              placeholder="Enter passport number"
              placeholderTextColor="#9CA3AF"
            />
          </View>
          {errors.passportNumber && touched.passportNumber && (
            <Text style={styles.errorText}>
              {errors.passportNumber}
            </Text>
          )}
        </View>

        {/* Passport Expiry */}
        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>Passport expiry</Text>
          <TouchableOpacity
            style={[
              styles.inputContainer,
              errors.passportExpiry &&
                touched.passportExpiry &&
                styles.inputError,
            ]}
            onPress={() => setIsExpiryModalVisible(true)}
          >
            <Text style={styles.textInput}>
              {details.passportExpiry || 'Select expiry date'}
            </Text>
            <Image
              source={require('../../../assets/calendar.png')}
              style={styles.calendarIcon}
            />
          </TouchableOpacity>
          {errors.passportExpiry && touched.passportExpiry && (
            <Text style={styles.errorText}>
              {errors.passportExpiry}
            </Text>
          )}
        </View>

        {/* Date of Birth */}
        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>Date of birth</Text>
          <TouchableOpacity
            style={[
              styles.inputContainer,
              errors.dateOfBirth &&
                touched.dateOfBirth &&
                styles.inputError,
            ]}
            onPress={() => setIsDobModalVisible(true)}
          >
            <Text style={styles.textInput}>
              {details.dateOfBirth || 'Select date of birth'}
            </Text>
            <Image
              source={require('../../../assets/calendar.png')}
              style={styles.calendarIcon}
            />
          </TouchableOpacity>
          {errors.dateOfBirth && touched.dateOfBirth && (
            <Text style={styles.errorText}>{errors.dateOfBirth}</Text>
          )}
        </View>
      </View>

      {/* Nationality Selection Modal */}
      <CountrySelectorModal
        visible={isNationalityModalVisible}
        title="Select Nationality"
        countries={modalCountries}
        onClose={() => setIsNationalityModalVisible(false)}
        onSelect={country => {
          setField('nationality', country.nationality || country.name);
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
        title="Select Date of Birth"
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
        maxDate={new Date().toISOString().split('T')[0]}
        title="Select Passport Expiry Date"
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
    backgroundColor: '#E6F6EE',
    paddingHorizontal: ScaleFont(16),
    paddingVertical: ScaleFont(12),
    borderRadius: ScaleFont(12),
    marginBottom: ScaleFont(20),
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
    color: '#07A654',
    marginBottom: ScaleFont(2),
  },
  successSubtitle: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: '#07A654',
  },
  formContainer: { width: '100%', marginBottom: ScaleFont(10) },
  fieldContainer: { marginBottom: ScaleFont(16) },
  fieldLabel: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsRegular,
    color: '#707478',
    marginBottom: ScaleFont(8),
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: ScaleFont(1),
    borderColor: '#F2F2F8',
    borderRadius: ScaleFont(14),
    paddingHorizontal: ScaleFont(12),
    minHeight: ScaleFont(48),
  },
  inputError: {
    borderColor: '#BB0F0C',
    borderWidth: ScaleFont(1),
  },
  textInput: {
    flex: 1,
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsRegular,
    color: '#00366B',
    paddingVertical: 0,
    textAlignVertical: 'center',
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
    color: '#BB0F0C',
    marginTop: ScaleFont(4),
  },
});
