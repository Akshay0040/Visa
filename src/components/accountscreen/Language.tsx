import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Image,
  I18nManager,
  TextInput,
  FlatList,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import CommonToast from '../../common/CommonToast';
import RNRestart from 'react-native-restart';
import LanguageSkeleton from '../skeletons/LanguageSkeleton';
import { Images } from '../../assets/images';
import { AppColors } from '../../common/Colors';
import { trackEvent } from '../../analytics/tracker';
import { EventConstants } from '../../common/EventsConstant';

const LANGUAGES = [
  { code: 'en-US', label: 'English (US)' },
  { code: 'ar-AE', label: 'Arabic (AE)' },
];

type LanguageType = {
  code: string;
  label: string;
  englishLabel?: string;
};

interface LanguageProps {
  languageData?: LanguageType[];
}

export const getLanguageHeaderPaddingTop = (
  platformOS: typeof Platform.OS = Platform.OS,
) => (platformOS === 'ios' ? ScaleFont(30) : ScaleFont(40));

const Language = ({ languageData = LANGUAGES }: LanguageProps) => {
  const { t, i18n } = useTranslation();
  const navigation = useNavigation();

  const [search, setSearch] = useState('');
  const [selectedLang, setSelectedLang] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const handleToastHide = () => {
    setToastVisible(false);
  };

  // Load saved language
  useEffect(() => {
    (async () => {
      // Read saved app language (en / ar)
      const savedLang = await AsyncStorage.getItem('appLanguage');
      const savedApiLang = await AsyncStorage.getItem('apiLanguage');

      if (savedLang && savedApiLang) {
        setSelectedLang(savedApiLang); // e.g., en-US, ar-AE
      } else {
        // Default to English US
        setSelectedLang('en-US');
        await AsyncStorage.setItem('appLanguage', 'en');
        await AsyncStorage.setItem('apiLanguage', 'en-US');
      }
      setLoading(false);
    })();
  }, []);

  const normalizedSearch = search.trim().toLowerCase();
  const filteredLanguages = languageData.filter(item => {
    if (!normalizedSearch) {
      return true;
    }
    const labelMatch = item.label.toLowerCase().includes(normalizedSearch);
    const englishMatch = item.englishLabel
      ? item.englishLabel.toLowerCase().includes(normalizedSearch)
      : false;
    return labelMatch || englishMatch;
  });

  const handleLanguageSelect = async (lang: LanguageType) => {
    try {
      const oldAppLang = await AsyncStorage.getItem('appLanguage');

      setSelectedLang(lang.code);

      const isArabic = lang.code === 'ar-AE';
      const isEnglishUS = lang.code === 'en-US';

      // EN-US & AR-AE → restart logic
      if (isArabic || isEnglishUS) {
        const lng = isArabic ? 'ar' : 'en';
        const locale = lang.code;

        // Show toast immediately
        setToastMessage(`${t('language_changed_to')} ${lang.label}`);
        setToastVisible(true);

        // Set AsyncStorage flags
        await AsyncStorage.setItem('isRestarting', 'true');
        await AsyncStorage.setItem('appLanguage', lng);
        await AsyncStorage.setItem('apiLanguage', locale);

        // Track event
        await trackEvent(EventConstants.VISA_APP_LANGUAGE_CHANGE, {
          old: oldAppLang,
          new: lng,
        });

        // Update RTL settings
        const isRTL = lng === 'ar';
        I18nManager.allowRTL(isRTL);
        I18nManager.forceRTL(isRTL);

        // Change i18n language
        await i18n.changeLanguage(lng);

        // Delay slightly to show toast/loading
        setTimeout(() => RNRestart.restart(), 300);
        return;
      }

      // Other languages → no restart
      await AsyncStorage.setItem('appLanguage', 'en'); // default to English
      await AsyncStorage.setItem('apiLanguage', lang.code);
      await i18n.changeLanguage('en');

      // Track event
      await trackEvent(EventConstants.VISA_APP_LANGUAGE_CHANGE, {
        old: oldAppLang,
        new: 'en',
      });

      setToastMessage(`${t('language_changed_to')} ${lang.label}`);
      setToastVisible(true);
    } catch (error) {
      console.log('Error selecting language', error);
    }
  };

  if (loading) {
    return <LanguageSkeleton />;
  }

  return (
    <View style={styles.container}>
      {/* Top Shadow */}
      <LinearGradient
        colors={[AppColors.blue_006, AppColors.white_033, AppColors.black_051]}
        style={styles.topShadow}
      />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          testID="back-button"
          onPress={() => navigation.goBack()}
        >
          <Image
            testID="language-back-icon"
            source={Images.arrowLeftIcon}
            style={[
              styles.icon,
              I18nManager.isRTL && { transform: [{ scaleX: -1 }] },
            ]}
          />
        </TouchableOpacity>

        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>{t('menu_language')}</Text>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder={t('search_preferred_language')}
          placeholderTextColor={AppColors.black_005}
          value={search}
          onChangeText={setSearch}
        />
        <Image
          source={Images.searchIcon}
          style={styles.searchIcon}
        />
      </View>

      {/* Language List */}
      <FlatList
        testID="language-list"
        data={filteredLanguages}
        initialNumToRender={filteredLanguages.length}
        showsVerticalScrollIndicator={false}
        keyExtractor={item => item.code}
        ListEmptyComponent={() =>
          search.trim().length > 0 ? (
            <View
              style={{ paddingVertical: ScaleFont(30), alignItems: 'center' }}
            >
              <Text
                style={{
                  fontSize: ScaleFont(14),
                  fontFamily: Fonts.PoppinsMedium,
                  color: AppColors.blue_003,
                  marginBottom: ScaleFont(6),
                }}
              >
                {t('no_language_found')}
              </Text>

              <Text
                style={{
                  fontSize: ScaleFont(12),
                  fontFamily: Fonts.PoppinsRegular,
                  color: AppColors.blue_003,
                }}
              >
                {t('try_adjusting_your_search')}
              </Text>
            </View>
          ) : null
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.row}
            onPress={() => handleLanguageSelect(item)}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Image
                style={styles.flagIcon}
                source={{
                  uri: `https://flagcdn.com/w80/${item.code
                    .split('-')[1]
                    .toLowerCase()}.png`,
                }}
              />

              <Text
                style={[
                  styles.title,
                  { marginLeft: ScaleFont(10) },
                  selectedLang === item.code && { color: AppColors.blue_001 },
                ]}
              >
                {item.label}
              </Text>
            </View>

            {selectedLang === item.code && (
              <Image
                testID="check-icon"
                source={Images.checkIcon}
                style={styles.checkIcon}
              />
            )}
          </TouchableOpacity>
        )}
      />

      <CommonToast
        visible={toastVisible}
        message={toastMessage}
        onHide={handleToastHide}
      />
    </View>
  );
};

export default Language;

// ===================== styles ===========================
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
    paddingTop: getLanguageHeaderPaddingTop(),
    paddingBottom: ScaleFont(16),
    backgroundColor: 'transparent',
    zIndex: 2,
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: ScaleFont(16),
    textAlign: 'center',
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.blue_003,
  },
  topShadow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: ScaleFont(120),
    zIndex: 1,
  },
  icon: {
    width: ScaleFont(24),
    height: ScaleFont(24),
    resizeMode: 'contain',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: ScaleFont(30),
    paddingHorizontal: ScaleFont(12),
    paddingVertical: Platform.OS === 'ios' ? ScaleFont(15) : ScaleFont(5),
    borderRadius: ScaleFont(14),
    borderWidth: ScaleFont(2),
    borderColor: AppColors.blue_007,
    backgroundColor: 'transparent',
    zIndex: 2,
  },
  searchIcon: {
    width: ScaleFont(16),
    height: ScaleFont(16),
    resizeMode: 'contain',
  },
  searchInput: {
    flex: 1,
    fontSize: ScaleFont(12),
    color: AppColors.blue_003,
    fontFamily: Fonts.PoppinsRegular,
  },
  // Language list
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: ScaleFont(25),
  },
  title: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.blue_003,
  },
  checkIcon: {
    width: ScaleFont(20),
    height: ScaleFont(20),
  },
  flagIcon: {
    width: ScaleFont(24),
    height: ScaleFont(24),
    borderRadius: ScaleFont(12), // perfect circle
    resizeMode: 'cover',
  },
});
