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

interface Props {
  onProgressUpdate: (completedFields: number) => void;
  onShowToast?: (message: string, type: 'success' | 'error' | 'info') => void;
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
}) => {
  const [details, setDetails] = useState<PassportDetails>({
    fullName: 'Harsh Chaudhari',
    nationality: 'Emirati',
    passportNumber: 'M7654321',
    passportExpiry: '09 Sep 2026',
    dateOfBirth: '09 Sep 1996',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isNationalityModalVisible, setIsNationalityModalVisible] =
    useState(false);
  const [countries, setCountries] = useState<Country[]>([]);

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

  // Calculate completed fields count
  const calculateCompletedFields = (details: PassportDetails): number => {
    let count = 0;
    if (details.fullName.trim()) count++;
    if (details.nationality.trim()) count++;
    if (details.passportNumber.trim()) count++;
    if (details.passportExpiry.trim()) count++;
    if (details.dateOfBirth.trim()) count++;
    return count;
  };

  const setField = (field: keyof PassportDetails, value: string) => {
    setDetails(prev => {
      const updated = { ...prev, [field]: value };
      const completed = calculateCompletedFields(updated);
      onProgressUpdate(completed);
      return updated;
    });
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: undefined }));
  };

  const handleNationalitySelect = (country: any) => {
    setField('nationality', country.nationality || country.name);
    setIsNationalityModalVisible(false);
  };

  // Load countries data and initialize progress
  useEffect(() => {
    const loadCountries = async () => {
      try {
        // Mock countries data - you can replace this with API call
        const mockCountries: Country[] = [
          {
            name: 'United Arab Emirates',
            code: 'AE',
            flag: 'ae',
            nationality: 'Emirati',
            residency: 'UAE',
            popularCities: ['Dubai', 'Abu Dhabi'],
            acronyms: ['UAE'],
          },
          {
            name: 'India',
            code: 'IN',
            flag: 'in',
            nationality: 'Indian',
            residency: 'India',
            popularCities: ['Mumbai', 'Delhi'],
            acronyms: ['IND'],
          },
          {
            name: 'United States',
            code: 'US',
            flag: 'us',
            nationality: 'American',
            residency: 'USA',
            popularCities: ['New York', 'Los Angeles'],
            acronyms: ['USA'],
          },
          {
            name: 'United Kingdom',
            code: 'GB',
            flag: 'gb',
            nationality: 'British',
            residency: 'UK',
            popularCities: ['London', 'Manchester'],
            acronyms: ['UK'],
          },
          {
            name: 'Canada',
            code: 'CA',
            flag: 'ca',
            nationality: 'Canadian',
            residency: 'Canada',
            popularCities: ['Toronto', 'Vancouver'],
            acronyms: ['CAN'],
          },
        ];
        setCountries(mockCountries);

        // Initialize progress with all fields filled
        const initialCompleted = calculateCompletedFields(details);
        onProgressUpdate(initialCompleted);
      } catch (error) {
        console.error('Error loading countries:', error);
      }
    };
    loadCountries();
  }, []);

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
        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>Full name</Text>
          <View
            style={[
              styles.inputContainer,
              errors.fullName && styles.inputError,
            ]}
          >
            <TextInput
              style={styles.textInput}
              value={details.fullName}
              onChangeText={v => setField('fullName', v)}
              placeholder="Enter full name"
              placeholderTextColor="#9CA3AF"
            />
          </View>
          {!!errors.fullName && (
            <Text style={styles.errorText}>{errors.fullName}</Text>
          )}
        </View>

        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>Nationality</Text>
          <TouchableOpacity
            style={[
              styles.inputContainer,
              errors.nationality && styles.inputError,
            ]}
            onPress={() => setIsNationalityModalVisible(true)}
          >
            <Image
              source={{
                uri: getFlagUrl(getCurrentNationalityCode(details.nationality)),
              }}
              style={styles.flagIcon}
              resizeMode="stretch"
            />
            <Text style={[styles.textInput, { paddingVertical: 0 }]}>
              {details.nationality || 'Select nationality'}
            </Text>
            <Image
              source={require('../../../assets/downArrow.png')}
              style={styles.dropdownIcon}
            />
          </TouchableOpacity>
          {!!errors.nationality && (
            <Text style={styles.errorText}>{errors.nationality}</Text>
          )}
        </View>

        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>Passport number</Text>
          <View
            style={[
              styles.inputContainer,
              errors.passportNumber && styles.inputError,
            ]}
          >
            <TextInput
              style={styles.textInput}
              value={details.passportNumber}
              onChangeText={v => setField('passportNumber', v)}
              placeholder="Enter passport number"
              placeholderTextColor="#9CA3AF"
            />
          </View>
          {!!errors.passportNumber && (
            <Text style={styles.errorText}>{errors.passportNumber}</Text>
          )}
        </View>

        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>Passport expiry</Text>
          <View
            style={[
              styles.inputContainer,
              errors.passportExpiry && styles.inputError,
            ]}
          >
            <TextInput
              style={styles.textInput}
              value={details.passportExpiry}
              onChangeText={v => setField('passportExpiry', v)}
              placeholder="Select expiry date"
              placeholderTextColor="#9CA3AF"
            />
            <Image
              source={require('../../../assets/calendar.png')}
              style={styles.calendarIcon}
            />
          </View>
          {!!errors.passportExpiry && (
            <Text style={styles.errorText}>{errors.passportExpiry}</Text>
          )}
        </View>

        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>Date of birth</Text>
          <View
            style={[
              styles.inputContainer,
              errors.dateOfBirth && styles.inputError,
            ]}
          >
            <TextInput
              style={styles.textInput}
              value={details.dateOfBirth}
              onChangeText={v => setField('dateOfBirth', v)}
              placeholder="Select date of birth"
              placeholderTextColor="#707478"
            />
            <Image
              source={require('../../../assets/calendar.png')}
              style={styles.calendarIcon}
            />
          </View>
          {!!errors.dateOfBirth && (
            <Text style={styles.errorText}>{errors.dateOfBirth}</Text>
          )}
        </View>
      </View>

      {/* Nationality Selection Modal */}
      <CountrySelectorModal
        visible={isNationalityModalVisible}
        title="Select Nationality"
        countries={countries.map(c => ({
          name: c.name,
          code: c.code,
          flag: getFlagUrl(c.code),
          nationality: c.nationality,
          residency: c.residency,
          popularCities: c.popularCities,
          acronyms: c.acronyms,
        }))}
        onClose={() => setIsNationalityModalVisible(false)}
        onSelect={handleNationalitySelect}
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
  inputError: { borderColor: '#EF4444' },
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
    color: '#EF4444',
    marginTop: ScaleFont(4),
  },
  nextButton: {
    backgroundColor: '#0080FF',
    paddingVertical: ScaleFont(14),
    paddingHorizontal: ScaleFont(20),
    borderRadius: ScaleFont(8),
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: ScaleFont(20),
    alignSelf: 'stretch',
  },
  nextButtonDisabled: { backgroundColor: '#9CA3AF' },
  nextButtonText: {
    fontSize: ScaleFont(16),
    fontFamily: Fonts.PoppinsSemiBold,
    color: '#FFFFFF',
  },
  nextButtonTextDisabled: { color: '#6B7280' },
});
