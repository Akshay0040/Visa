import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useFocusEffect } from '@react-navigation/native';

import { AppColors } from '../../common/Colors';
import { Fonts } from '../../common/Fonts';
import { ScaleFont } from '../../common/ScaleFonts';
import {
  getCountrySelectorItems,
  toCountrySelectorItems,
} from '../../services/b2cService';
import { selectCountries, useHomepageContext } from '../../hooks/useHomepage';
import { getUserData, storeUserData } from '../../utils/onBoardStorage';
import CountrySelectorModal, {
  Country,
} from '../../common/CountrySelectorModal';
import { trackEvent } from '../../analytics/tracker';
import { EventConstants } from '../../common/EventsConstant';

const getFlagUrl = (countryCode: string) =>
  `https://flagcdn.com/w80/${countryCode.toLowerCase()}.png`;

const AddNationalityBanner: React.FC = () => {
  const { t } = useTranslation();
  const [nationality, setNationality] = useState<Country | null>(null);
  const [residency, setResidency] = useState<Country | null>(null);
  const [countries, setCountries] = useState<Country[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const { data: homepage, loading: homepageLoading } = useHomepageContext();

  const syncFromStorage = async () => {
    const stored = await getUserData();
    setNationality(stored.nationality);
    setResidency(stored.residency);
  };

  useEffect(() => {
    syncFromStorage();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      syncFromStorage();
    }, []),
  );

  useEffect(() => {
    const fetchCountries = async () => {
      const homepageCountryItems = toCountrySelectorItems(selectCountries(homepage));
      if (homepageCountryItems.length > 0) {
        setCountries(homepageCountryItems);
        return;
      }
      if (homepageLoading || nationality || !residency) return;

      try {
        setCountries(await getCountrySelectorItems());
      } catch (error) {
        if (__DEV__) {
          console.warn('[DEV] B2C countries unavailable for nationality banner');
        }
        setCountries([]);
      }
    };
    fetchCountries();
  }, [homepage, homepageLoading, nationality, residency]);

  if (nationality || !residency) {
    return null;
  }

  const residencyName = residency.residency || residency.name;
  const residencyCode = residency.code;

  const handleSelect = async (country: Country) => {
    try {
      await trackEvent(EventConstants.VISA_NATIONALITY_SELECT, {
        nationality: country.nationality || country.name,
      });
      await storeUserData(country, residency);
      setNationality(country);
    } catch {
      // no-op
    } finally {
      setModalVisible(false);
    }
  };

  return (
    <>
      <View style={styles.banner}>
        <View style={styles.left}>
          <Image
            source={{ uri: getFlagUrl(residencyCode) }}
            style={styles.flag}
            resizeMode="cover"
          />
          <Text style={styles.text} numberOfLines={2}>
            {t('youre_in_country_add_nationality', {
              country: residencyName,
              defaultValue: `You're in ${residencyName}. Add nationality to continue.`,
            })}
          </Text>
        </View>
        <TouchableOpacity
          activeOpacity={0.7}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          onPress={() => setModalVisible(true)}
        >
          <Text style={styles.cta}>
            {t('continue_action', { defaultValue: 'Continue' })}
          </Text>
        </TouchableOpacity>
      </View>

      <CountrySelectorModal
        visible={modalVisible}
        title={t('select_nationality')}
        countries={countries}
        onClose={() => setModalVisible(false)}
        onSelect={handleSelect}
      />
    </>
  );
};

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: ScaleFont(30),
    paddingVertical: ScaleFont(12),
    backgroundColor: AppColors.white,
    borderTopWidth: 1,
    borderTopColor: AppColors.blue_007,
    shadowColor: AppColors.black,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 8,
    gap: ScaleFont(12),
  },
  left: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(12),
  },
  flag: {
    width: ScaleFont(30),
    height: ScaleFont(30),
    borderRadius: ScaleFont(15),
    backgroundColor: AppColors.white_005,
  },
  text: {
    flex: 1,
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: AppColors.blue_004,
    lineHeight: ScaleFont(18),
  },
  cta: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(14),
    color: AppColors.blue_001,
  },
});

export default AddNationalityBanner;
