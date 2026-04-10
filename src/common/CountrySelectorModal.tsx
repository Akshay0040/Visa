import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  I18nManager,
  TouchableWithoutFeedback,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { ScaleFont } from '../common/ScaleFonts';
import { Fonts } from '../common/Fonts';
import { useTranslation } from 'react-i18next';
import { Images } from '../assets/images';
import { AppColors } from './Colors';

export type Country = {
  id?: string;
  name: string;
  code: string;
  flag: string;
  nationality?: string;
  residency?: string;
  popularCities?: string[];
  acronyms?: string[];
  currency?: string;
  continent?: string;
};

type Props = {
  visible: boolean;
  title: string;
  countries: Country[];
  onClose: () => void;
  onSelect: (country: Country) => void;
};

const CountrySelectorModal: React.FC<Props> = ({
  visible,
  title,
  countries,
  onClose,
  onSelect,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const { t } = useTranslation();

  // Clear search on modal close
  const handleClose = () => {
    setSearchQuery('');
    onClose();
  };

  // Determine if we’re in nationality or residency mode based on title
  const isNationalityMode = title.toLowerCase().includes('nationality');

  // ✅ Enhanced Search Logic
  const filteredCountries = countries.filter(item => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return true;

    const nationality = (item.nationality || '').toLowerCase();
    const residency = (item.residency || '').toLowerCase();
    const code = (item.code || '').toLowerCase();
    const acronyms = (item.acronyms || []).map(a => a.toLowerCase());
    const popularCities = (item.popularCities || []).map(c => c.toLowerCase());

    const nameToUse = isNationalityMode ? nationality : residency;
    const words = nameToUse
      .split(' ')
      .filter(w => !['of', 'the', 'and'].includes(w));
    const abbreviation = words.map(w => w[0]).join('');
    const nameNoSpaces = nameToUse.replace(/ /g, '');

    return (
      nameToUse.includes(query) ||
      nationality.includes(query) ||
      residency.includes(query) ||
      code.includes(query) ||
      abbreviation.includes(query) ||
      nameNoSpaces.includes(query) ||
      acronyms.some(a => a.includes(query)) ||
      popularCities.some(c => c.includes(query))
    );
  });

  return (
    <Modal
      visible={visible}
      animationType="none"
      transparent
      presentationStyle="overFullScreen"
    >
      <TouchableWithoutFeedback onPress={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            {/* Floating Close Button */}
            <View style={styles.closeWrapper}>
              <TouchableOpacity
                style={styles.closeCircle}
                onPress={handleClose}
              >
                <Icon name="close" size={24} color={AppColors.black} />
              </TouchableOpacity>
            </View>

            {/* Header */}
            <View style={styles.header}>
              <TouchableOpacity onPress={handleClose}>
                <Image
                  source={Images.arrowLeftIcon}
                  style={[styles.arrowIcon,
    I18nManager.isRTL && { transform: [{ scaleX: -1 }]}]}
                  resizeMode="contain"
                />
              </TouchableOpacity>
              <Text style={styles.title}>{title}</Text>
            </View>

            {/* Search Bar */}
            <View style={[styles.searchContainer, I18nManager.isRTL && styles.searchContainerRTL]}>
              {I18nManager.isRTL && (
                <Image
                  source={Images.searchingIcon}
                  style={styles.searchIcon}
                  resizeMode="contain"
                />
              )}
              <TextInput
                style={styles.searchInput}
                placeholder={`${t('search')} ${
                  isNationalityMode ? t('nationality') : t('residency')
                }...`}
                placeholderTextColor={AppColors.black_002}
                value={searchQuery}
                onChangeText={setSearchQuery}
                textAlign={I18nManager.isRTL ? 'right' : 'left'}
              />
              {!I18nManager.isRTL && (
                <Image
                  source={Images.searchingIcon}
                  style={styles.searchIcon}
                  resizeMode="contain"
                />
              )}
            </View>

            {/* Country List */}
            <FlatList
              style={{ height: '65%' }}
              data={filteredCountries}
              keyExtractor={item => item.code}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => {
                const displayName = isNationalityMode
                  ? item.nationality
                  : item.residency;

                return (
                  <TouchableOpacity
                    style={styles.optionRow}
                    onPress={() => {
                      setSearchQuery('');
                      onSelect({
                        ...item,
                        name: displayName || item.name || '',
                      });
                    }}
                  >
                    <View style={styles.countryRow}>
                      <Image source={{ uri: item.flag }} style={styles.flag} />
                      <Text style={styles.optionText} numberOfLines={1}>
                        {displayName || item.name}
                      </Text>
                    </View>
                    <Image
                      source={Images.arrowTopRightIcon}
                      style={[
                        styles.arrowTopRightIcon,
                        I18nManager.isRTL && { transform: [{ scaleX: -1 }] },
                      ]}
                      resizeMode="contain"
                    />
                  </TouchableOpacity>
                );
              }}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

export default CountrySelectorModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: AppColors.black_050,
  },
  sheet: {
    backgroundColor: AppColors.white,
    borderTopLeftRadius: ScaleFont(30),
    borderTopRightRadius: ScaleFont(30),
    paddingHorizontal: ScaleFont(20),
    paddingTop: ScaleFont(35),
    maxHeight: '80%',
  },
  closeWrapper: {
    alignItems: 'center',
    position: 'absolute',
    top: -ScaleFont(45),
    left: ScaleFont(0),
    right: ScaleFont(0),
  },
  closeCircle: {
    backgroundColor: AppColors.white,
    width: ScaleFont(33.67),
    height: ScaleFont(33.67),
    borderRadius: ScaleFont(21),
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: AppColors.black,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: ScaleFont(15),
    marginLeft: ScaleFont(5),
  },
  arrowIcon: {
    width: ScaleFont(24),
    height: ScaleFont(24),
  },
  title: {
    fontSize: ScaleFont(16),
    marginLeft: ScaleFont(15),
    color: AppColors.blue_004,
    fontFamily: Fonts.PoppinsSemiBold,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: ScaleFont(1),
    borderColor: AppColors.white_001,
    borderRadius: ScaleFont(12),
    paddingHorizontal: ScaleFont(12),
    marginBottom: ScaleFont(10),
    height: ScaleFont(42),
  },
  searchContainerRTL: {
    flexDirection: 'row-reverse',
  },
  searchInput: {
    flex: 1,
    fontSize: ScaleFont(14),
    color: AppColors.blue_005,
  },
  searchIcon: {
    width: ScaleFont(14),
    height: ScaleFont(14),
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: ScaleFont(12),
    borderBottomWidth: ScaleFont(0.5),
    borderColor: AppColors.white,
  },
  countryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  flag: {
    width: ScaleFont(14),
    height: ScaleFont(14),
    borderRadius: ScaleFont(13),
    marginRight: ScaleFont(10),
    resizeMode: 'stretch',
  },
  optionText: {
    fontSize: ScaleFont(12),
    color: AppColors.blue_005,
    fontFamily: Fonts.PoppinsRegular,
  },
  arrowTopRightIcon: {
    width: ScaleFont(11.67),
    height: ScaleFont(11.67),
    marginRight: ScaleFont(6),
  },
});
