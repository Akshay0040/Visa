import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ImageBackground,
  PanResponder,
  FlatList,
  I18nManager,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import { Animated, Dimensions } from 'react-native';
import { useTranslation } from 'react-i18next';
import LinearGradient from 'react-native-linear-gradient';

// Types for Nationality Widget
type Country = {
  id: string;
  name: string;
  continent: string;
};

type Continent = {
  id: string;
  name: string;
  englishName: string;
  countries: Country[];
};

type Nationality = {
  id: string;
  name: string;
};

// Extended Country type for API data - using lowercase to match API response
type ApiCountry = Country & {
  startingPrice?: number;
  visaModeName?: string;
  getVisaDays?: number;
  startsPrefix?: string;
  currencyCode?: string;
  images?: Array<{ filename: string }>;
};

import CountrySelectorModal, {
  Country as ModalCountry,
} from '../../common/CountrySelectorModal';
import { storeUserData, getUserData } from '../../utils/onBoardStorage';
import {
  getCountries,
  getHomepage,
  toCountrySelectorItem,
} from '../../services/b2cService';
import type { DestinationSummary } from '../../services/b2cTypes';
import { resolveStoredTravellerContext } from '../../utils/travellerContext';
import SearchBarSkeleton from '../skeletons/SearchBarSkeleton';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigations/AppNavigator';
import type { Destination } from './RequestDestinationModal';
import { Images } from '../../assets/images';
import { AppColors } from '../../common/Colors';
import { trackEvent } from '../../analytics/tracker';
import { EventConstants } from '../../common/EventsConstant';

const NationalityWidget: React.FC = () => {
  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) =>
        Math.abs(gestureState.dx) > 20,
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dx > 50) {
          handlePrevContinent();
        } else if (gestureState.dx < -50) {
          handleNextContinent();
        } else {
        }
      },
    }),
  ).current;
  const { width } = Dimensions.get('window');
  const ITEM_SIZE = ScaleFont(160);
  const flatListRef = useRef<FlatList>(null);
  const { t } = useTranslation();
  const scrollX = useRef(new Animated.Value(0)).current;
  const [continents, setContinents] = useState<Continent[]>([]);
  const [selectedNationality, setSelectedNationality] =
    useState<Nationality | null>(null);
  const [selectedContinentIndex, setSelectedContinentIndex] =
    useState<number>(0);
  const [isDropdownVisible, setIsDropdownVisible] = useState<boolean>(false);
  const [showAllCountries, setShowAllCountries] = useState(false);
  const [dropdownCountries, setDropdownCountries] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [apiCountries, setApiCountries] = useState<ApiCountry[]>([]);
  const [countriesLoading, setCountriesLoading] = useState(false);
  const [apiError, setApiError] = useState<boolean>(false);
  const [continentName, setContinentName] = useState<string>("");
  const [availableContinentNames, setAvailableContinentNames] = useState<string[]>([]);
  const latestFetchId = useRef(0);
  const didPickInitialAvailableContinent = useRef(false);
  const lastAutoPickNationality = useRef<string | null>(null);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const getFlagUrl = (countryId: string) =>
    `https://flagcdn.com/w80/${countryId.toLowerCase()}.png`;

  const imageFromDestination = (destination: DestinationSummary) =>
    destination.Image || destination.Images?.[0]?.Filename || '';

  const formatPrice = (price: number, prefix: string, currencyCode?: string) => {
    const symbols: Record<string, string> = {
      AED: 'AED',
      INR: '₹',
      USD: '$',
      EUR: '€',
      GBP: '£',
    };
    const code = currencyCode?.trim().toUpperCase();
    if (code === 'INR') {
      return `${prefix} ₹${price}`;
    }
    const currency = code ? symbols[code] || code : '';
    return `${prefix} ${currency ? `${currency} ` : ''}${price}`;
  };

  const formatVisaDays = (days: number) => {
    return `${t('in')} ${days} ${t('days')}`;
  };

  const getApiContinentName = (displayName: string): string => {
    const mapping: Record<string, string> = {
      Asia: 'Asia',
      'North America': 'North America',
      'South America': 'South America',
      Europe: 'Europe',
      Africa: 'Africa',
      Oceania: 'Oceania',
      Antarctica: 'Antarctica',
    };
    return mapping[displayName] || displayName;
  };

  const fetchCountriesByContinent = useCallback(async (displayContinentName: string) => {
    const fetchId = ++latestFetchId.current;
    setCountriesLoading(true);
    setApiError(false);
    try {
      const apiContinentName = getApiContinentName(displayContinentName);
      setContinentName(apiContinentName);
      const selectedIsoCode = selectedNationality?.id;

      if (!selectedIsoCode) {
        setApiCountries([]);
        setApiError(false);
        return;
      }

      if (lastAutoPickNationality.current !== selectedIsoCode) {
        lastAutoPickNationality.current = selectedIsoCode;
        didPickInitialAvailableContinent.current = false;
      }

      const travellerContext = await resolveStoredTravellerContext({
        profileContext: { nationalityCode: selectedIsoCode },
      });
      const homepage = await getHomepage(
        travellerContext.nationalityCode || selectedIsoCode,
        travellerContext.residencyCode || selectedIsoCode,
      );

      if (fetchId !== latestFetchId.current) {
        return;
      }

      const nextAvailableContinents = continents.filter(continent =>
        Object.keys(
          homepage.DestinationsByContinent?.[continent.englishName]
            ?.Destinations ?? {},
        ).length > 0,
      );
      setAvailableContinentNames(
        nextAvailableContinents.map(continent => continent.englishName),
      );

      const destinations = Object.values(
        homepage.DestinationsByContinent?.[apiContinentName]?.Destinations ?? {},
      );

      if (nextAvailableContinents.length > 0) {
        const selectedAvailableIndex = nextAvailableContinents.findIndex(
          continent => continent.englishName === apiContinentName,
        );

        if (selectedAvailableIndex >= 0 && selectedAvailableIndex !== selectedContinentIndex) {
          setSelectedContinentIndex(selectedAvailableIndex);
        }

        if (!destinations.length && !didPickInitialAvailableContinent.current) {
          didPickInitialAvailableContinent.current = true;
          setSelectedContinentIndex(0);
          return;
        }
      }

      didPickInitialAvailableContinent.current = true;
      const mappedCountries: ApiCountry[] = destinations.map(item => ({
        id: item.IsoCode2 || item.Name || '',
        name: item.Name || item.IsoCode2 || '',
        continent: apiContinentName,
        startingPrice: item.StartingPrice || item.Price || undefined,
        visaModeName: item.VisaType || item.VisaMode || undefined,
        getVisaDays: item.GetVisaDays,
        startsPrefix: t('starts'),
        currencyCode: item.CurrencyCode,
        images: imageFromDestination(item)
          ? [{ filename: imageFromDestination(item) }]
          : [],
      }));

      setApiCountries(mappedCountries);
      setApiError(false);
    } catch (error) {
      if (fetchId !== latestFetchId.current) return;
      setApiCountries([]);
      setApiError(true);
    } finally {
      if (fetchId === latestFetchId.current) {
        setCountriesLoading(false);
      }
    }
  }, [continents, selectedContinentIndex, selectedNationality?.id, t]);

  const availableContinents =
    availableContinentNames.length > 0
      ? continents.filter(continent =>
        availableContinentNames.includes(continent.englishName),
      )
      : continents;
  const selectedContinent = availableContinents[selectedContinentIndex];

  const handlePrevContinent = () => {
    if (availableContinents.length > 0) {
      setSelectedContinentIndex(prev =>
        prev > 0 ? prev - 1 : availableContinents.length - 1,
      );
    }
  };

  const handleNextContinent = () => {
    if (availableContinents.length > 0) {
      setSelectedContinentIndex(prev =>
        prev < availableContinents.length - 1 ? prev + 1 : 0,
      );
    }
  };

  const handleNationalitySelect = async (country: ModalCountry) => {
    try {
      const params = {
        nationality: country.nationality || country.name,
      };
      await trackEvent(EventConstants.VISA_NATIONALITY_SELECT, params);
      setSelectedNationality({
        id: country.code || '',
        name: country.nationality || country.name || '',
      });

      const stored = await getUserData();
      const existingResidency = stored?.residency;

      if (existingResidency) {
        await storeUserData(country, existingResidency);
      } else {
        await storeUserData(country, country);
      }
    } catch (error) {
    } finally {
      setIsDropdownVisible(false);
    }
  };

  const handleCountrySelect = async (country: ApiCountry) => {
    try {
      const stored = await getUserData();
      const nationality = stored?.nationality || null;
      const residency = stored?.residency || null;

      const selectedCountry: Destination = {
        popularCities: country.id ? [] : [],
        residency: residency?.name || residency?.residency || '',
        nationality: nationality?.name || nationality?.nationality || '',
        acronyms: [],
        continent: country.continent || '',
        currency: country.currencyCode || '',
        name: country.name,
        code: country.id,
        flag:
          (country.images &&
            country.images.length > 0 &&
            country.images[0]?.filename) ||
          getFlagUrl(country.id),
      };

      navigation.navigate('CountryScreen', { selectedCountry });
    } catch {
      // no-op on navigation/build error
    }
  };
  const handleViewAll = () => {
    navigation.navigate("NationalityFullView", {
      continentName: continentName,
      isoCode: selectedNationality?.id ?? ''
    });

    setShowAllCountries(!showAllCountries)


  };


  const modalCountries = dropdownCountries.map(c => ({
    name: c.nationality || '',
    code: c.code || '',
    flag: c.flag || '',
    nationality: c.nationality || '',
    residency: c.residency || '',
    popularCities: c.popularCities || [],
    acronyms: c.acronyms || [],
  }));

  useEffect(() => {
    const fetchDropdownCountries = async () => {
      setLoading(true);
      try {
        const result = await getCountries();
        const mapped = (result.Response || []).map(country => {
          const item = toCountrySelectorItem(country);
          return {
            ...item,
            flag: item.code ? getFlagUrl(item.code) : item.flag,
          };
        });

        setDropdownCountries(mapped);
      } catch (error) {
      } finally {
        setLoading(false);
      }
    };

    fetchDropdownCountries();
  }, [t]);

  // Manual continent list - no need for mock data
  useEffect(() => {
    const manualContinents: Continent[] = [
      { id: 'asia', name: t('asia'), englishName: 'Asia', countries: [] },
      {
        id: 'north-america',
        name: t('north_america'),
        englishName: 'North America',
        countries: [],
      },
      {
        id: 'south-america',
        name: t('south_america'),
        englishName: 'South America',
        countries: [],
      },
      { id: 'europe', name: t('europe'), englishName: 'Europe', countries: [] },

      { id: 'africa', name: t('africa'), englishName: 'Africa', countries: [] },
      {
        id: 'oceania',
        name: t('oceania'),
        englishName: 'Oceania',
        countries: [],
      },
      {
        id: 'antarctica',
        name: t('antarctica'),
        englishName: 'Antarctica',
        countries: [],
      },
    ];

    setContinents(manualContinents);
  }, [t]);

  // Get nationalities from API response (dropdownCountries)
  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const stored = await getUserData();
        const storedNat = stored?.nationality;
        if (!storedNat?.code) return;

        // Find nationality from dropdownCountries (API data)
        const match = dropdownCountries.find(
          c => c.code?.toLowerCase() === storedNat.code.toLowerCase(),
        );
        if (match && isMounted) {
          setSelectedNationality({
            id: match.code,
            name: match.nationality || match.name || '',
          });
        }
      } catch (e) {
        // no-op
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [dropdownCountries]);

  useFocusEffect(
    React.useCallback(() => {
      let isActive = true;
      (async () => {
        try {
          const stored = await getUserData();
          const storedNat = stored?.nationality;
          if (!isActive || !storedNat?.code) return;

          // Find from dropdownCountries (API data)
          const match = dropdownCountries.find(
            c => c.code?.toLowerCase() === storedNat.code.toLowerCase(),
          );
          if (match) {
            setSelectedNationality({
              id: match.code,
              name: match.nationality || match.name || '',
            });
          }
        } catch { }
      })();
      return () => {
        isActive = false;
      };
    }, [dropdownCountries]),
  );

  useEffect(() => {
    let isMounted = true;
    const interval = setInterval(async () => {
      if (!isMounted) return;
      try {
        const stored = await getUserData();
        const code = stored?.nationality?.code;
        if (!code) return;
        const currentCode = selectedNationality?.id;
        if (!currentCode || currentCode.toLowerCase() !== code.toLowerCase()) {
          // Find from dropdownCountries (API data)
          const match = dropdownCountries.find(
            c => c.code?.toLowerCase() === code.toLowerCase(),
          );
          if (match) {
            setSelectedNationality({
              id: match.code,
              name: match.nationality || match.name || '',
            });
          }
        }
      } catch { }
    }, 1500);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [dropdownCountries, selectedNationality]);

  // Always reset the card list position when continent changes
  useEffect(() => {
    // reset animation value
    scrollX.setValue(0);
    // wait for FlatList to render with new data, then jump to start
    const timeout = setTimeout(() => {
      try {
        flatListRef.current?.scrollToOffset({ offset: 0, animated: false });
      } catch (e) { }
    }, 0);

    return () => clearTimeout(timeout);
  }, [selectedContinentIndex, apiCountries.length, scrollX]);

  useEffect(() => {
    if (selectedContinent?.englishName && selectedNationality?.id) {
      setShowAllCountries(false);
      setApiError(false);
      fetchCountriesByContinent(selectedContinent.englishName);
    }
  }, [
    fetchCountriesByContinent,
    selectedContinent?.englishName,
    selectedContinentIndex,
    selectedNationality?.id,
  ]);

  useEffect(() => {
    if (
      availableContinents.length > 0 &&
      selectedContinentIndex >= availableContinents.length
    ) {
      setSelectedContinentIndex(0);
    }
  }, [availableContinents.length, selectedContinentIndex]);

  const renderNationalityDropdown = () => (
    <View style={styles.dropdownWrapper}>
      <TouchableOpacity
        style={styles.dropdownContainer}
        onPress={() => setIsDropdownVisible(true)}
      >
        {selectedNationality && (
          <Image
            source={{ uri: getFlagUrl(selectedNationality.id) }}
            style={styles.flagCircle}
            resizeMode="stretch"
          />
        )}
        <Text style={styles.nationalityText}>
          {selectedNationality?.name ?? (loading ? <SearchBarSkeleton /> : '')}
        </Text>
        <Image
          source={Images.downArrowIcon}
          style={styles.downArrowIcon}
        />
      </TouchableOpacity>

      <CountrySelectorModal
        visible={isDropdownVisible}
        title={t('select_nationality')}
        countries={modalCountries}
        onClose={() => setIsDropdownVisible(false)}
        onSelect={handleNationalitySelect}
      />
    </View>
  );

  const renderContinentNavigation = () => {
    if (!availableContinents.length) return null;
    return (
      <View style={styles.continentOuter}>
        <View style={[styles.continentStage, { height: apiCountries.length <= 5 ? ScaleFont(310) : ScaleFont(350) }]} {...panResponder.panHandlers}>
          <ImageBackground
            source={Images.ellipseTwoIcon}
            style={styles.fullSize}
          >
            <Image
              source={Images.ellipseOneIcon}
              style={styles.fullSize}
            />

            <View style={styles.countriesAbsolute}>{renderCountries()}</View>

            {apiCountries.length > 5 && !countriesLoading && !apiError && (
              <View style={styles.showAllButtonAbsolute}>
                <TouchableOpacity
                  onPress={() =>
                    handleViewAll()
                  }
                  style={styles.showAllButtonContainer}
                >
                  <Text style={styles.showAllText}>
                    {showAllCountries ? t('see_all') : t('see_all')}
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            <View style={styles.continentHeader}>
              <TouchableOpacity
                onPress={handlePrevContinent}
                style={styles.leftArrowTouch}
              >
                <Image
                  source={Images.leftArrowIcon}
                  style={[
                    styles.arrow,
                    I18nManager.isRTL && { transform: [{ scaleX: -1 }] },
                  ]}
                />
              </TouchableOpacity>

              <View style={styles.continentPill}>
                <Text style={styles.continentPillText}>
                  {selectedContinent?.name}
                </Text>
              </View>

              <TouchableOpacity
                onPress={handleNextContinent}
                style={styles.rightArrowTouch}
              >
                <Image
                  source={Images.rightArrowIcon}
                  style={[
                    styles.arrow,
                    I18nManager.isRTL && { transform: [{ scaleX: -1 }] },
                  ]}
                />
              </TouchableOpacity>
            </View>
          </ImageBackground>
        </View>
      </View>
    );
  };

  const renderCountries = () => {
    const countryCards = [1, 2, 3];
    if (!selectedContinent) return null;

    if (countriesLoading) {
      return (
        <View style={styles.halfCircleWrapper}>
          <SkeletonPlaceholder
            borderRadius={8}
            backgroundColor={AppColors.blue_047}
            highlightColor={AppColors.blue_048}
            speed={1200}
          >
            <View style={styles.countryRow}>
              {countryCards.map((_, idx) => (
                <View key={idx} style={styles.countryCard}>
                  <View style={styles.imageBox} />
                  <View style={styles.countryLine} />
                </View>
              ))}
            </View>
          </SkeletonPlaceholder>
        </View>
      );
    }

    if (apiError) {
      return (
        <View style={styles.errorBannerContainer}>
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>{t('no_results_found')}</Text>
          </View>
        </View>
      );
    }

    const countriesToShow =
      apiCountries.length > 0
        ? showAllCountries
          ? apiCountries
          : apiCountries.slice(0, 5)
        : [];

    if (countriesToShow.length === 0 && !countriesLoading && !apiError) {
      return (
        <View style={styles.emptyStateContainer}>
          <Text style={styles.emptyStateText}>{t('no_visa_available')}</Text>
        </View>
      );
    }

    return (
      <View style={styles.halfCircleWrapper}>
        <Animated.FlatList
          ref={flatListRef}
          data={countriesToShow}
          keyExtractor={item => item.id}
          initialScrollIndex={0}
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={ITEM_SIZE}
          decelerationRate="fast"
          bounces={false}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { x: scrollX } } }],
            { useNativeDriver: true },
          )}
          key={selectedContinentIndex}
          contentContainerStyle={{
            paddingHorizontal: (width - ITEM_SIZE) / 3,
          }}
          renderItem={({ item, index }) => {
            const inputRange = [
              (index - 1) * ITEM_SIZE,
              index * ITEM_SIZE,
              (index + 1) * ITEM_SIZE,
            ];

            const scale = scrollX.interpolate({
              inputRange,
              outputRange: [0.7, 1, 0.7],
              extrapolate: 'clamp',
            });

            // Determine if card is centered (scale === 1)
            const isCentered = scale.interpolate({
              inputRange: [0.7, 1, 1.3],
              outputRange: [0, 1, 0],
              extrapolate: 'clamp',
            });

            const imageSource =
              (item as ApiCountry).images &&
                (item as ApiCountry).images!.length > 0 &&
                (item as ApiCountry).images![0]?.filename
                ? { uri: (item as ApiCountry).images![0]!.filename }
                : Images.sampleCountryImgIcon;

            return (
              <View style={{ width: ITEM_SIZE }}>
                <Animated.View
                  style={[
                    styles.countryCard,
                    {
                      transform: [{ scale }],
                    },
                  ]}
                >
                  <TouchableOpacity onPress={() => handleCountrySelect(item as ApiCountry)}>
                    <View style={styles.countryImageWrapper}>
                      {/* ✅ Single image source used */}
                      <Image source={imageSource} style={styles.countryImage} />
                      <Animated.View
                        style={[
                          styles.lightGreyOverlay,
                          { opacity: isCentered },
                        ]}
                      />
                      <Animated.View
                        style={[
                          styles.visaBadgeContainer,
                          { opacity: isCentered },
                        ]}
                      >
                        {(item as ApiCountry).visaModeName && (
                          <View style={styles.visaBadge}>
                            <Text style={styles.visaText}>
                              {(item as ApiCountry).visaModeName}
                            </Text>
                          </View>
                        )}
                      </Animated.View>
                      {/* Gradient overlay at the bottom */}
                      <LinearGradient
                        colors={[
                          AppColors.black_049,
                          AppColors.black_066,
                          AppColors.black_067,
                        ]}
                        locations={[0, 0.4878, 1]}
                        style={styles.gradientOverlay}
                      >
                        <View style={styles.overlay}>
                          <View style={styles.leftSide}>
                            <Animated.View
                              style={{
                                transform: [
                                  {
                                    translateY: scale.interpolate({
                                      inputRange: [0.8, 1, 1.2],
                                      outputRange: [40, 0, 40],
                                      extrapolate: 'clamp',
                                    }),
                                  },
                                ],
                              }}
                            >
                              <Text style={styles.country} numberOfLines={1}>
                                {item.name}
                              </Text>
                            </Animated.View>
                            <Animated.View style={{ opacity: isCentered }}>
                              {(item as ApiCountry).startingPrice &&
                                (item as ApiCountry).startsPrefix && (
                                  <Text style={styles.price}>
                                    {formatPrice(
                                      (item as ApiCountry).startingPrice!,
                                      (item as ApiCountry).startsPrefix!,
                                      (item as ApiCountry).currencyCode,
                                    )}
                                  </Text>
                                )}
                            </Animated.View>
                            <Animated.View style={{ opacity: isCentered }}>
                              {(item as ApiCountry).getVisaDays && (
                                <Text style={styles.duration}>
                                  {formatVisaDays(
                                    (item as ApiCountry).getVisaDays!,
                                  )}
                                </Text>
                              )}
                            </Animated.View>
                          </View>
                        </View>
                      </LinearGradient>
                    </View>
                  </TouchableOpacity>
                </Animated.View>
              </View>
            );
          }}
        />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.widgetContainer}>
        <Text style={styles.title}>{t('find_your_visa')}</Text>
        <View style={styles.subtitleRow}>
          <Image
            style={styles.lineImage}
            source={Images.lineImageIcon}
          />

          <Text style={styles.subtitle}>{t('based_on_your_nationality')}</Text>
          <Image
            style={styles.lineImage}
            source={Images.lineImageIcon}
          />
        </View>

        {renderNationalityDropdown()}
        <View style={styles.contentWrapper}>{renderContinentNavigation()}</View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: ScaleFont(28),
    paddingVertical: ScaleFont(10),
    marginVertical: ScaleFont(10),
  },
  widgetContainer: {
    borderWidth: ScaleFont(4),
    borderColor: AppColors.blue_007,
    borderRadius: ScaleFont(20),
    paddingTop: ScaleFont(15),
  },
  title: {
    fontSize: ScaleFont(16),
    fontFamily: Fonts.PoppinsSemiBold,
    textAlign: 'center',
    color: AppColors.blue_004,
  },
  subtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lineImage: {
    width: ScaleFont(45),
    height: ScaleFont(2),
    resizeMode: 'contain',
  },
  subtitle: {
    fontSize: ScaleFont(12),
    textAlign: 'center',
    color: AppColors.blue_004,
    fontFamily: Fonts.PoppinsRegular,
  },
  contentWrapper: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'flex-start',
    marginTop: ScaleFont(10),
    overflow: 'hidden',
  },
  halfCircleWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: ScaleFont(40),
  },
  dropdownWrapper: {
    paddingTop: ScaleFont(30),
    paddingHorizontal: ScaleFont(15),
    paddingBottom: ScaleFont(10),
  },
  flagCircle: {
    width: ScaleFont(18),
    height: ScaleFont(18),
    borderRadius: ScaleFont(9),
    marginRight: ScaleFont(6),
  },
  downArrowIcon: {
    width: ScaleFont(10),
    height: ScaleFont(10),
    resizeMode: 'contain',
  },
  dropdownContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: ScaleFont(2),
    borderColor: AppColors.white_021,
    paddingVertical: ScaleFont(10),
    paddingHorizontal: ScaleFont(16),
    borderRadius: ScaleFont(14),
    marginBottom: ScaleFont(20),

    shadowColor: AppColors.black,
    shadowOffset: {
      width: 0,
      height: 0.1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 0.5,
  },
  nationalityText: {
    flex: 1,
    fontSize: ScaleFont(14),
    lineHeight: ScaleFont(22),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.black,
    textAlign: 'left',
  },
  continentOuter: {
    alignItems: 'center',
    marginTop: ScaleFont(20),
  },
  continentStage: {
    width: ScaleFont(380),
    height: ScaleFont(310),
    position: 'relative',
  },
  fullSize: {
    width: '100%',
    height: '100%',
  },
  countriesAbsolute: {
    position: 'absolute',
    top: ScaleFont(80),
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  showAllButtonAbsolute: {
    position: 'absolute',
    top: ScaleFont(300),
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  continentHeader: {
    position: 'absolute',
    top: ScaleFont(-21),
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  leftArrowTouch: {
    marginRight: ScaleFont(10),
    paddingTop: 10,
    paddingBottom: 10,
    paddingStart: 10,
  },
  rightArrowTouch: {
    marginLeft: ScaleFont(10),
    paddingTop: 10,
    paddingEnd: 10,
    paddingBottom: 10,
  },
  continentPill: {
    backgroundColor: AppColors.blue_001,
    paddingVertical: ScaleFont(3),
    borderRadius: ScaleFont(100),
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: ScaleFont(2),
    borderColor: AppColors.white,
    width: ScaleFont(85),
    height: ScaleFont(50),
  },
  continentPillText: {
    color: AppColors.white,
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsBold,
    textAlign: 'center',
  },
  arrow: {
    width: ScaleFont(14),
    height: ScaleFont(14),
    marginTop: ScaleFont(1),
    objectFit: 'contain',
  },
  countriesContainer: {
    paddingHorizontal: ScaleFont(10),
  },
  countryCard: {
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: ScaleFont(10),
    shadowColor: AppColors.black,
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 5 },
    shadowRadius: 10,
    elevation: 5,
  },
  countryImageWrapper: {
    width: ScaleFont(146),
    height: ScaleFont(212),
    borderRadius: ScaleFont(20),
    overflow: 'hidden',
    borderWidth: ScaleFont(2),
    borderColor: AppColors.blue_007,
    backgroundColor: AppColors.white,
  },
  countryImage: {
    width: '100%',
    height: '100%',
  },
  lightGreyOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: AppColors.black_054,
    zIndex: 0,
  },
  countryName: {
    color: AppColors.white,
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
    textAlign: 'center',
  },
  visaBadgeContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 2,
  },
  visaBadge: {
    paddingHorizontal: ScaleFont(10),
    paddingVertical: ScaleFont(4),
    backgroundColor: AppColors.white_042,
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: ScaleFont(10),
    borderBottomRightRadius: ScaleFont(10),
  },
  visaText: {
    color: AppColors.blue_005,
    fontSize: ScaleFont(10),
    fontFamily: Fonts.PoppinsRegular,
  },
  gradientOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 90,
  },
  overlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingVertical: ScaleFont(10),
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomLeftRadius: ScaleFont(12),
    borderBottomRightRadius: ScaleFont(12),
    zIndex: 1,
    backgroundColor: 'transparent',
  },
  leftSide: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: ScaleFont(10),
  },
  country: {
    fontSize: ScaleFont(14),
    color: AppColors.white,
    fontFamily: Fonts.PoppinsMedium,
    paddingHorizontal: ScaleFont(10)
  },
  price: {
    color: AppColors.white,
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
  },
  duration: {
    color: AppColors.white,
    fontSize: ScaleFont(10),
    fontFamily: Fonts.PoppinsRegular,
    backgroundColor: AppColors.white_041,
    paddingHorizontal: ScaleFont(8),
    paddingVertical: ScaleFont(5),
    borderRadius: ScaleFont(12),
    textAlign: 'center',
    lineHeight: ScaleFont(14),
  },
  showAllButton: {
    marginTop: ScaleFont(5),
    paddingHorizontal: ScaleFont(20),
    alignSelf: 'flex-end',
  },
  showAllButtonContainer: {
    paddingVertical: ScaleFont(15),
    paddingHorizontal: ScaleFont(20),
    alignItems: 'center',
    justifyContent: 'center',


  },
  showAllText: {
    color: AppColors.blue_001,
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsSemiBold,
  },
  countryRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: ScaleFont(12),
  },
  imageBox: {
    width: ScaleFont(120),
    height: ScaleFont(120),
    borderRadius: ScaleFont(20),
    marginBottom: ScaleFont(10),
  },
  countryLine: {
    width: ScaleFont(60),
    height: ScaleFont(12),
    borderRadius: ScaleFont(6),
    marginBottom: ScaleFont(6),
  },
  errorBannerContainer: {
    width: '100%',
    paddingHorizontal: ScaleFont(20),
    paddingVertical: ScaleFont(20),
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorBanner: {
    paddingHorizontal: ScaleFont(28),
    paddingVertical: ScaleFont(12),
    width: '100%',
    alignItems: 'center',
  },
  errorBannerText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.black,
    textAlign: 'center',
  },
  emptyStateContainer: {
    width: '100%',
    paddingHorizontal: ScaleFont(28),
    paddingVertical: ScaleFont(20),
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyStateText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.black,
    textAlign: 'center',
  },
});

export default NationalityWidget;
