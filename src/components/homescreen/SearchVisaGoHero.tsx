import React, { useCallback, useMemo, useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  DeviceEventEmitter,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { Card } from 'react-native-paper';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import { Images } from '../../assets/images';
import { AppColors } from '../../common/Colors';
import { toCountrySelectorItem } from '../../services/b2cService';
import { trackEvent } from '../../analytics/tracker';
import { EventConstants } from '../../common/EventsConstant';
import { getUserData, USER_DATA_CHANGED_EVENT } from '../../utils/onBoardStorage';
import type { Country } from '../../common/CountrySelectorModal';
import { selectAllDestinations, selectCountries, useHomepageContext } from '../../hooks/useHomepage';

import SearchDestinationModal, { Destination } from './SearchDestinationModal';
import TravelDateSelector from './TravelDateSelector';
import NationalityResidencyModal from './NationalityResidencyModal';
import { RootStackParamList } from '../../navigations/AppNavigator';

const getFlagUrl = (code: string) =>
  `https://flagcdn.com/w80/${code.toLowerCase()}.png`;

type TravelChipKey = 'instant' | 'in_month' | 'select_dates';

const TRAVEL_CHIPS: { id: TravelChipKey; labelKey: string; defaultLabel: string; icon: any }[] = [
  { id: 'instant', labelKey: 'instant', defaultLabel: 'Instant', icon: Images.instantIcon },
  { id: 'in_month', labelKey: 'in_1_month', defaultLabel: 'In 1 month', icon: null },
  { id: 'select_dates', labelKey: 'select_dates', defaultLabel: 'Select dates', icon: Images.calendarIcon },
];

export default function SearchVisaGoHero() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { t, i18n } = useTranslation();
  const { data: homepage } = useHomepageContext();

  const [showDestinationModal, setShowDestinationModal] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [showNatResModal, setShowNatResModal] = useState(false);
  // selectedChip state retained for handleChipPress side-effect; chip visuals are static per Figma
  const [, setSelectedChip] = useState<TravelChipKey>('instant');
  const [nationality, setNationality] = useState<Country | null>(null);
  const [residency, setResidency] = useState<Country | null>(null);

  const destinations = useMemo<Destination[]>(() => {
    const countriesByCode = new Map(
      selectCountries(homepage)
        .map(country => toCountrySelectorItem(country, i18n.language))
        .filter(country => country.code)
        .map(country => [country.code.toUpperCase(), country] as const),
    );

    const destinationItems: Destination[] = [];

    selectAllDestinations(homepage).forEach(destination => {
        const code = (destination.IsoCode2 || '').trim().toUpperCase();
        if (!code) return;

        const country = countriesByCode.get(code);
        const name = destination.Name || country?.name || code;

        destinationItems.push({
          id: country?.id || code,
          popularCities: country?.popularCities || [],
          residency: country?.residency || name,
          nationality: country?.nationality || name,
          acronyms: country?.acronyms || [],
          continent: destination.ContinentCode || country?.continent || '',
          currency: destination.CurrencyCode || country?.currency || '',
          name,
          code,
          flag: country?.flag || getFlagUrl(code),
        });
      });

    return destinationItems.sort((a, b) => a.name.localeCompare(b.name));
  }, [homepage, i18n.language]);

  const syncUserData = useCallback(async () => {
    const stored = await getUserData();
    setNationality(stored.nationality);
    setResidency(stored.residency);
  }, []);

  useEffect(() => {
    syncUserData();
  }, [syncUserData]);

  useEffect(() => {
    const subscription = DeviceEventEmitter.addListener(
      USER_DATA_CHANGED_EVENT,
      syncUserData,
    );
    return () => subscription.remove();
  }, [syncUserData]);

  useFocusEffect(
    useCallback(() => {
      syncUserData();
    }, [syncUserData]),
  );

  const handleChipPress = async (chip: TravelChipKey) => {
    setSelectedChip(chip);
    if (chip === 'select_dates') {
      setShowCalendar(true);
      return;
    }
    const idMap: Record<TravelChipKey, string> = {
      instant: 'instantwith2week',
      in_month: 'withinmonth',
      select_dates: 'morethanmonth',
    };
    await trackEvent(EventConstants.VISA_SEARCH_TRAVEL_DATE_SELECT, { type: idMap[chip], date: '' });
    navigation.navigate('TravelDateScreen', { initialTab: idMap[chip] });
  };

  const natLabel =
    nationality?.nationality || nationality?.name || '';
  const resLabelRaw = residency?.residency || residency?.name || '';
  const resLabel = residency?.code === 'AE' || /united arab emirates/i.test(resLabelRaw)
    ? 'UAE'
    : resLabelRaw;

  return (
    <View style={styles.container}>
      {/* Passport / Residency chip */}
      {(nationality || residency) && (
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => setShowNatResModal(true)}
          style={styles.natResChip}
        >
          {nationality && (
            <View style={styles.natResItem}>
              <Image
                source={{ uri: getFlagUrl(nationality.code) }}
                style={styles.natResFlag}
              />
              <Text style={styles.natResText} numberOfLines={1}>
                {t('passport_with_name', {
                  name: natLabel,
                  defaultValue: `${natLabel} passport`,
                })}
              </Text>
            </View>
          )}
          {nationality && residency && <View style={styles.natResDot} />}
          {residency && (
            <View style={styles.natResItem}>
              <Image
                source={{ uri: getFlagUrl(residency.code) }}
                style={styles.natResFlag}
              />
              <Text style={styles.natResText} numberOfLines={1}>
                {t('resident_of_name', {
                  name: resLabel,
                  defaultValue: `Resident of ${resLabel}`,
                })}
              </Text>
            </View>
          )}
          <Image
            source={Images.pencilIcon}
            style={styles.natResPencil}
            resizeMode="contain"
          />
        </TouchableOpacity>
      )}

      {/* Search bar */}
      <TouchableOpacity activeOpacity={0.85} onPress={() => setShowDestinationModal(true)}>
        <Card style={styles.searchCard}>
          <View style={styles.searchRow}>
            <Text style={styles.searchPlaceholder} numberOfLines={1}>
              {t('search_by_country_or_city')}
            </Text>
            <Image source={Images.searchIcon} style={styles.searchIcon} />
          </View>
        </Card>
      </TouchableOpacity>

      {/* Travelling soon label + chips */}
      <Text style={styles.sectionLabel}>{t('travelling_soon', { defaultValue: 'Travelling soon?' })}</Text>
      <View style={styles.chipsRow}>
        {TRAVEL_CHIPS.map(chip => {
          const isInstant = chip.id === 'instant';
          return (
            <TouchableOpacity
              key={chip.id}
              activeOpacity={0.85}
              style={[styles.chip, isInstant ? styles.chipInstant : styles.chipBlue]}
              onPress={() => handleChipPress(chip.id)}
            >
              {chip.icon && (
                <Image source={chip.icon} style={styles.chipIcon} resizeMode="contain" />
              )}
              <Text
                style={styles.chipText}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.85}
              >
                {t(chip.labelKey, { defaultValue: chip.defaultLabel })}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Modals */}
      <SearchDestinationModal
        visible={showDestinationModal}
        title={t('search_destination')}
        destinations={destinations}
        onClose={() => setShowDestinationModal(false)}
        onSelect={country => {
          setShowDestinationModal(false);
          navigation.navigate('CountryScreen', { selectedCountry: country });
        }}
        isRequestDestination={false}
      />

      <TravelDateSelector
        isVisible={showCalendar}
        onClose={() => setShowCalendar(false)}
        onConfirm={async date => {
          await trackEvent(EventConstants.VISA_SEARCH_TRAVEL_DATE_SELECT, { type: 'select_dates', date });
          setShowCalendar(false);
          navigation.navigate('TravelDateScreen', {
            selectedDate: date,
            fromDatePicker: true,
          });
        }}
      />

      <NationalityResidencyModal
        visible={showNatResModal}
        onClose={() => setShowNatResModal(false)}
        onUpdate={syncUserData}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: ScaleFont(20),
    marginTop: ScaleFont(0),
  },
  searchCard: {
    borderRadius: ScaleFont(14),
    backgroundColor: AppColors.white,
    borderWidth: 1,
    borderColor: AppColors.blue_007,
    elevation: 0,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: ScaleFont(14),
    paddingHorizontal: ScaleFont(16),
    minHeight: ScaleFont(48),
  },
  searchPlaceholder: {
    color: AppColors.black_005,
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsRegular,
    flex: 1,
  },
  searchIcon: {
    width: ScaleFont(16),
    height: ScaleFont(16),
  },
  sectionLabel: {
    fontSize: ScaleFont(14),
    color: AppColors.blue_003,
    fontFamily: Fonts.PoppinsSemiBold,
    marginTop: ScaleFont(18),
    marginBottom: ScaleFont(14),
  },
  chipsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: ScaleFont(34),
    borderWidth: 2,
    borderRadius: ScaleFont(10),
    paddingHorizontal: ScaleFont(12),
    columnGap: ScaleFont(6),
  },
  chipInstant: {
    backgroundColor: AppColors.yellow_010,
    borderColor: AppColors.yellow_005,
  },
  chipBlue: {
    backgroundColor: AppColors.blue_082,
    borderColor: AppColors.blue_050,
  },
  chipIcon: {
    width: ScaleFont(16),
    height: ScaleFont(16),
  },
  chipText: {
    fontSize: ScaleFont(12),
    color: AppColors.blue_004,
    fontFamily: Fonts.PoppinsMedium,
  },
  natResChip: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.white_046,
    borderRadius: ScaleFont(5),
    paddingHorizontal: ScaleFont(10),
    paddingVertical: ScaleFont(4),
    marginBottom: ScaleFont(10),
    columnGap: ScaleFont(8),
  },
  natResItem: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: ScaleFont(4),
  },
  natResFlag: {
    width: ScaleFont(10),
    height: ScaleFont(10),
    borderRadius: ScaleFont(5),
    backgroundColor: AppColors.white_005,
  },
  natResText: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(10),
    lineHeight: ScaleFont(16),
    color: AppColors.blue_003,
  },
  natResDot: {
    width: ScaleFont(3),
    height: ScaleFont(3),
    borderRadius: ScaleFont(1.5),
    backgroundColor: AppColors.blue_003,
  },
  natResPencil: {
    width: ScaleFont(12),
    height: ScaleFont(12),
    marginLeft: ScaleFont(4),
    tintColor: AppColors.blue_003,
  },
});
