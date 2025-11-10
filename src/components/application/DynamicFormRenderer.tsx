import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
} from 'react-native';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import { FieldConfig } from '../../data/mockApplicationData';
import CountrySelectorModal from '../../common/CountrySelectorModal';
import AddPersonalDetailsStep from './steps/AddPersonalDetailsStep';
import { useTranslation } from 'react-i18next';

interface DynamicFormRendererProps {
  fields: FieldConfig[];
  formData: Record<string, any>;
  errors: Record<string, string>;
  onFieldChange: (fieldId: string, value: any) => void;
  onFieldBlur?: (fieldId: string) => void;
}

const DynamicFormRenderer: React.FC<DynamicFormRendererProps> = ({
  fields,
  formData,
  errors,
  onFieldChange,
  onFieldBlur,
}) => {
  const { t } = useTranslation();
  const [modalVisible, setModalVisible] = useState<string | null>(null);
  const [countries, setCountries] = useState<any[]>([]);

  useEffect(() => {
    // Load countries data for nationality/country dropdowns
    const mockCountries = [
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
  }, []);

  const getFlagUrl = (countryCode: string) =>
    `https://flagcdn.com/w80/${countryCode.toLowerCase()}.png`;

  const getCurrentCountryCode = (value: string): string => {
    const country = countries.find(
      c =>
        c.nationality.toLowerCase() === value.toLowerCase() ||
        c.name.toLowerCase() === value.toLowerCase(),
    );
    return country?.code || 'AE';
  };

  const renderField = (field: FieldConfig) => {
    const value = formData[field.id] || '';
    const error = errors[field.id];

    switch (field.fieldType) {
      case 'text':
      case 'email':
      case 'number':
      case 'phone':
      case 'upload':
        return (
          <View key={field.id} style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>
              {field.label}
              {field.required && <Text style={styles.required}> *</Text>}
            </Text>
            <View style={[styles.inputContainer, error && styles.inputError]}>
              <TextInput
                style={styles.textInput}
                value={value || ''}
                onChangeText={v => {
                  // ✅ Pass empty string when cleared so parent can handle it properly
                  onFieldChange(field.id, v || '');
                }}
                onBlur={() => onFieldBlur?.(field.id)}
                placeholder={
                  field.placeholder || `${t('enter')} ${field.label.toLowerCase()}`
                }
                placeholderTextColor="#9CA3AF"
                keyboardType={
                  field.fieldType === 'email'
                    ? 'email-address'
                    : field.fieldType === 'phone'
                    ? 'phone-pad'
                    : field.fieldType === 'number'
                    ? 'numeric'
                    : 'default'
                }
              />
            </View>
            {error && <Text style={styles.errorText}>{error}</Text>}
          </View>
        );

      case 'date':
        return (
          <View key={field.id} style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>
              {field.label}
              {field.required && <Text style={styles.required}> *</Text>}
            </Text>
            <View style={[styles.inputContainer, error && styles.inputError]}>
              <TextInput
                style={styles.textInput}
                value={value || ''}
                onChangeText={v => {
                  // ✅ Pass empty string when cleared so parent can handle it properly
                  onFieldChange(field.id, v || '');
                }}
                onBlur={() => onFieldBlur?.(field.id)}
                placeholder={field.placeholder || t('select_date')}
                placeholderTextColor="#9CA3AF"
              />
              {/* <Image
                source={require('../../../assets/calendar.png')}
                style={styles.calendarIcon}
              /> */}
            </View>
            {error && <Text style={styles.errorText}>{error}</Text>}
          </View>
        );

      case 'upload':
        if (currentScreen.id === 'personal-uploads') {
          return (
            <AddPersonalDetailsStep
              fields={currentScreen.fields ?? []}
              screenIcon={currentScreen.icon}
              description={currentScreen.description}
              onFileUploaded={handleFileUploaded}
              onProgressUpdate={handleProgressUpdate}
              onFieldChange={handleFieldChange}
              onShowToast={handleShowToast}
            />
          );
        }

      case 'dropdown':
        // For nationality and country fields, show country selector
        if (field.id === 'nationality' || field.id === 'country') {
          return (
            <View key={field.id} style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>
                {field.label}
                {field.required && <Text style={styles.required}> *</Text>}
              </Text>
              <TouchableOpacity
                style={[styles.inputContainer, error && styles.inputError]}
                onPress={() => setModalVisible(field.id)}
              >
                {value && (
                  <Image
                    source={{ uri: getFlagUrl(getCurrentCountryCode(value)) }}
                    style={styles.flagIcon}
                    resizeMode="stretch"
                  />
                )}
                <Text
                  style={[
                    styles.textInput,
                    { paddingVertical: 0 },
                    !value && styles.placeholderText,
                  ]}
                >
                  {value || field.placeholder || t('select')}
                </Text>
                {/* <Image
                  source={require('../../../assets/downArrow.png')}
                  style={styles.dropdownIcon}
                /> */}
              </TouchableOpacity>
              {error && <Text style={styles.errorText}>{error}</Text>}

              <CountrySelectorModal
                visible={modalVisible === field.id}
                title={`${t('select')} ${field.label}`}
                countries={countries.map(c => ({
                  name: c.name,
                  code: c.code,
                  flag: getFlagUrl(c.code),
                  nationality: c.nationality,
                  residency: c.residency,
                  popularCities: c.popularCities,
                  acronyms: c.acronyms,
                }))}
                onClose={() => setModalVisible(null)}
                onSelect={country => {
                  // ✅ Update field with selected value
                  const selectedValue = field.id === 'nationality'
                    ? country.nationality
                    : country.name;
                  onFieldChange(field.id, selectedValue || '');
                  setModalVisible(null);
                }}
              />
            </View>
          );
        }

        // For other dropdowns with predefined options
        if (field.options && field.options.length > 0) {
          return (
            <View key={field.id} style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>
                {field.label}
                {field.required && <Text style={styles.required}> *</Text>}
              </Text>
              <TouchableOpacity
                style={[styles.inputContainer, error && styles.inputError]}
                onPress={() => setModalVisible(field.id)}
              >
                <Text
                  style={[
                    styles.textInput,
                    { paddingVertical: 0 },
                    !value && styles.placeholderText,
                  ]}
                >
                  {field.options.find(opt => opt.value === value)?.label ||
                    field.placeholder ||
                    t('select')}
                </Text>
                {/* <Image
                  source={require('../../../assets/downArrow.png')}
                  style={styles.dropdownIcon}
                /> */}
              </TouchableOpacity>
              {error && <Text style={styles.errorText}>{error}</Text>}

              {/* Simple options modal - you can replace with a better picker */}
              {modalVisible === field.id && (
                <View style={styles.optionsContainer}>
                  {field.options.map(option => (
                    <TouchableOpacity
                      key={option.value}
                      style={styles.optionItem}
                      onPress={() => {
                        // ✅ Update field with selected option value
                        onFieldChange(field.id, option.value || '');
                        setModalVisible(null);
                      }}
                    >
                      <Text style={styles.optionText}>{option.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          );
        }

        return null;

      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      {fields.map(field => renderField(field))}
    </View>
  );
};

export default DynamicFormRenderer;

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  fieldContainer: {
    marginBottom: ScaleFont(16),
  },
  fieldLabel: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsRegular,
    color: '#707478',
    marginBottom: ScaleFont(8),
  },
  required: {
    color: '#EF4444',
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
    borderColor: '#EF4444',
  },
  textInput: {
    flex: 1,
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsRegular,
    color: '#00366B',
    paddingVertical: 0,
    textAlignVertical: 'center',
  },
  placeholderText: {
    color: '#9CA3AF',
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
  optionsContainer: {
    position: 'absolute',
    top: ScaleFont(80),
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderRadius: ScaleFont(8),
    borderWidth: ScaleFont(1),
    borderColor: '#E5E7EB',
    zIndex: 1000,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  optionItem: {
    paddingVertical: ScaleFont(12),
    paddingHorizontal: ScaleFont(16),
    borderBottomWidth: ScaleFont(1),
    borderBottomColor: '#F3F4F6',
  },
  optionText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsRegular,
    color: '#00366B',
  },
});
