import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ImageBackground,
  PanResponder,
  FlatList,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import { Animated, Dimensions } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  fetchNationalityData,
  type Continent,
  type Country,
  type Nationality,
} from '../../services/NationalityService';

// Extended Country type for API data
type ApiCountry = Country & {
  StartingPrice?: number;
  VisaModeName?: string;
  GetVisaDays?: number;
  StartsPrefix?: string;
  Symbol?: string;
  CurrencyCode?: string;
  Images?: Array<{ Filename: string }>;
};
import CountrySelectorModal, {
  Country as ModalCountry,
} from '../../common/CountrySelectorModal'; // Import the modal
import { storeUserData, getUserData } from '../../utils/onBoardStorage'; // ✅ Import to READ from storage (one-way sync)
import ApiService from '../../services/ApiService'; // ✅ Import ApiService
import SearchBarSkeleton from '../skeletons/SearchBarSkeleton';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';

const NationalityWidget: React.FC = () => {
  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) =>
        Math.abs(gestureState.dx) > 20,
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dx > 50) {
          console.log('###Valuespre');
          handlePrevContinent();
        } else if (gestureState.dx < -50) {
          console.log('###ValuesNext');
          handleNextContinent();
        } else {
          console.log('###kks');
        }
      },
    }),
  ).current;
  const { width } = Dimensions.get('window');
  const ITEM_SIZE = ScaleFont(160); // Width of each item
  const flatListRef = useRef<FlatList>(null);
  const { t } = useTranslation();
  const scrollX = useRef(new Animated.Value(0)).current;
  const [nationalities, setNationalities] = useState<Nationality[]>([]);
  const [continents, setContinents] = useState<Continent[]>([]);
  const [selectedNationality, setSelectedNationality] =
    useState<Nationality | null>(null);
  const [selectedContinentIndex, setSelectedContinentIndex] =
    useState<number>(0);
  const [isDropdownVisible, setIsDropdownVisible] = useState<boolean>(false);
  const scrollViewRef = useRef<any>(null);
  const [showAllCountries, setShowAllCountries] = useState(false);
  const [dropdownCountries, setDropdownCountries] = useState<any[]>([]); // ✅ API countries for dropdown
  const [loading, setLoading] = useState(false); // ✅ Loading state
  const [apiCountries, setApiCountries] = useState<ApiCountry[]>([]); // ✅ API countries for cards
  const [countriesLoading, setCountriesLoading] = useState(false); // ✅ Loading state for countries

  // Helper: get flag URL (use higher resolution for better clarity)
  const getFlagUrl = (countryId: string) =>
    `https://flagcdn.com/w80/${countryId.toLowerCase()}.png`;

  // Helper: Format price with currency symbol and prefix
  const formatPrice = (price: number, symbol: string, prefix: string) => {
    return `${prefix} ${symbol}${price}`;
  };

  // Helper: Format visa days
  const formatVisaDays = (days: number) => {
    return `In ${days} days`;
  };

  // Helper: Map display continent names to API expected names
  const getApiContinentName = (displayName: string): string => {
    const mapping: Record<string, string> = {
      'North America': t('north_america'),
      'South America': t('south_america'),
      Europe: t('europe'),
      Asia: t('asia'),
      Africa: t('africa'),
      Oceania: t('oceania'),
      Antarctica: t('antarctica'),
    };
    return mapping[displayName] || displayName;
  };

  // ✅ Fetch countries by continent from API
  const fetchCountriesByContinent = async (continentName: string) => {
    setCountriesLoading(true);
    try {
      // Map display names to API expected names
      const apiContinentName = getApiContinentName(continentName);

      // Get isoCode from selected nationality
      const isoCode = selectedNationality?.id;
      if (!isoCode) {
        console.warn('⚠️ No nationality selected, cannot fetch countries');
        setApiCountries([]);
        return;
      }

      const result: any = await ApiService.request(
        `countries/destinations?continent=${apiContinentName}&isoCode2=${isoCode}&language=en-US`,
        '',
        'GET',
      );

      if (result?.Response && Array.isArray(result.Response)) {
        const mappedCountries: ApiCountry[] = result.Response.map(
          (item: any) => {
            return {
              id: item.IsoCode2 || item.Id,
              name: item.CountryName || '',
              continent: item.Continent || '',
              // Use dynamic API data instead of mock data
              StartingPrice: item.StartingPrice,
              VisaModeName: item.VisaModeName,
              GetVisaDays: item.GetVisaDays,
              StartsPrefix: item.StartsPrefix,
              Symbol: item.Symbol,
              CurrencyCode: item.CurrencyCode,
              Images: item.Images,
            };
          },
        );
        setApiCountries(mappedCountries);
      } else {
        console.warn('⚠️ Invalid countries response:', result);
        setApiCountries([]);
      }
    } catch (error) {
      console.error('❌ Error fetching countries:', error);
      setApiCountries([]);
    } finally {
      setCountriesLoading(false);
    }
  };

  // Continent navigation
  const availableContinents = continents;
  const selectedContinent = availableContinents[selectedContinentIndex];

  const handlePrevContinent = () => {
    console.log('###handlePrevContinent', continents);
    if (availableContinents.length > 0) {
      setSelectedContinentIndex(prev =>
        prev > 0 ? prev - 1 : availableContinents.length - 1,
      );
    }
  };

  const handleNextContinent = () => {
    console.log('###handleNextContinent', continents);
    if (availableContinents.length > 0) {
      setSelectedContinentIndex(prev =>
        prev < availableContinents.length - 1 ? prev + 1 : 0,
      );
    }
  };

  const handleNationalitySelect = async (country: ModalCountry) => {
    try {
      // 1️⃣ Update local UI immediately
      setSelectedNationality({
        id: country.code,
        name: country.nationality || country.name,
      } as any);

      // 2️⃣ Read existing residency from storage (so we don't overwrite it)
      const stored = await getUserData();
      const existingResidency = stored?.residency;

      // 3️⃣ Store updated nationality + existing residency
      if (existingResidency) {
        await storeUserData(country, existingResidency);
      } else {
        // If no existing residency, just store nationality
        await storeUserData(country, country);
      }

      console.log('✅ Nationality updated in AsyncStorage');
    } catch (error) {
      console.error('❌ Error updating nationality:', error);
    } finally {
      // 4️⃣ Close the modal
      setIsDropdownVisible(false);
    }
  };

  const handleCountrySelect = (country: Country) => {
    console.log('Navigate to country detail:', country.name);
  };

  // ✅ Convert API countries to CountrySelectorModal format for dropdown
  const modalCountries = dropdownCountries.map(c => ({
    name: c.nationality || '',
    code: c.code || '',
    flag: c.flag || '',
    nationality: c.nationality || '',
    residency: c.residency || '',
    popularCities: c.popularCities || [],
    acronyms: c.acronyms || [],
  }));

  // ✅ Fetch countries from API for dropdown only
  useEffect(() => {
    const fetchDropdownCountries = async () => {
      setLoading(true);
      try {
        const result: any = await ApiService.request(
          'countries/all?language=en-US',
          '',
          'GET',
        );

        if (result?.response && Array.isArray(result.response)) {
          const mapped = result.response.map((item: any) => ({
            id: item.id || item.isoCode || Math.random().toString(),
            nationality: item.nationality || '',
            residency: item.residency || '',
            flag: item.flag || '',
            code: item.isoCode || '',
            currency: item.currencyCode || '',
            continent: item.continent || '',
            popularCities: item.popularCities || [],
            acronyms: item.acronyms || [],
          }));

          setDropdownCountries(mapped);
        } else {
          console.warn('⚠️ Invalid countries response:', result);
        }
      } catch (error) {
        console.error('❌ Error fetching countries:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDropdownCountries();
  }, []);

  // Fetch mock data once for continents/countries (static)
  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const { nationalities: nats, continents: conts } =
          await fetchNationalityData();
        if (!isMounted) return;
        setNationalities(nats);
        console.log('##Added');
        setContinents(conts);
        // ✅ Hydrate nationality from storage (one-way sync from NationalityResidencyModal)
        try {
          const stored = await getUserData();
          const storedNat = stored?.nationality;
          if (storedNat && storedNat.code) {
            const match = nats.find(
              n => n.id.toLowerCase() === storedNat.code.toLowerCase(),
            );
            if (match) {
              setSelectedNationality(match);
            }
          }
        } catch {}
      } catch (e) {
        // no-op for mock
      }
    })();
    return () => {
      isMounted = false;
    };
  }, []);

  // ✅ Rehydrate nationality whenever screen gains focus (to reflect changes from NationalityResidencyModal)
  useFocusEffect(
    React.useCallback(() => {
      let isActive = true;
      (async () => {
        try {
          const stored = await getUserData();
          const storedNat = stored?.nationality;
          if (!isActive || !storedNat?.code) return;
          const match = nationalities.find(
            n => n.id.toLowerCase() === storedNat.code.toLowerCase(),
          );
          if (match) {
            setSelectedNationality(match);
          }
        } catch {}
      })();
      return () => {
        isActive = false;
      };
    }, [nationalities]),
  );

  // ✅ Periodic sync to catch updates from NationalityResidencyModal (which may not change focus)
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
          const match = nationalities.find(
            n => n.id.toLowerCase() === code.toLowerCase(),
          );
          if (match) setSelectedNationality(match);
        }
      } catch {}
    }, 1500);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [nationalities, selectedNationality]);

  useEffect(() => {
    try {
      flatListRef.current?.scrollToOffset({ offset: 0, animated: false });
    } catch (e) {
      console.log('Scroll reset failed:', e);
    }
  }, [selectedContinentIndex]);

  // ✅ Fetch countries when continent or nationality changes
  useEffect(() => {
    if (selectedContinent?.name && selectedNationality?.id) {
      setShowAllCountries(false); // Reset show all when continent changes
      fetchCountriesByContinent(selectedContinent.name);
    }
  }, [
    selectedContinentIndex,
    selectedContinent?.name,
    selectedNationality?.id,
  ]);

  // Render dropdown trigger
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
          source={require('../../assets/downArrow.png')}
          style={styles.downArrowIcon}
        />
      </TouchableOpacity>

      {/* Use CountrySelectorModal instead of custom modal */}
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
        <View style={styles.continentStage} {...panResponder.panHandlers}>
          <ImageBackground
            source={require('../../assets/ellipsetwo.png')}
            style={styles.fullSize}
          >
            <Image
              source={require('../../assets/ellipseone.png')}
              style={styles.fullSize}
            />

            {/* Countries */}
            <View style={styles.countriesAbsolute}>{renderCountries()}</View>

            {/* Top overlay with continent name + arrows */}
            <View style={styles.continentHeader}>
              <TouchableOpacity
                onPress={handlePrevContinent}
                style={styles.leftArrowTouch}
              >
                <Image
                  source={require('../../assets/left_arrow.png')}
                  style={styles.arrow}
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
                  source={require('../../assets/right_arrow.png')}
                  style={styles.arrow}
                />
              </TouchableOpacity>
            </View>
          </ImageBackground>
        </View>
      </View>
    );
  };

  // Render countries
  const renderCountries = () => {
    const countryCards = [1, 2, 3]; // Simulate 3 country image cards
    if (!selectedContinent) return null;

    // Show loading indicator if fetching countries
    if (countriesLoading) {
      return (
        <View style={styles.halfCircleWrapper}>
          <SkeletonPlaceholder
            borderRadius={8}
            backgroundColor="#E1E9EE"
            highlightColor="#F2F8FC"
            speed={1200}
          >
            {/* Country cards */}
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

    // Only show countries with complete API data
    const countriesToShow =
      apiCountries.length > 0
        ? showAllCountries
          ? apiCountries
          : apiCountries.slice(0, 4)
        : [];

    // Only render if there are countries to show
    if (countriesToShow.length === 0) {
      return null;
    }

    return (
      // <View style={styles.halfCircleWrapper}>
      //   <FlatList
      //     ref={scrollViewRef}
      //     data={countriesToShow}
      //     keyExtractor={item => item.id}
      //     key={selectedContinent.id}
      //     horizontal
      //     showsHorizontalScrollIndicator={false}
      //     contentContainerStyle={styles.countriesContainer}
      //     initialNumToRender={4}
      //     windowSize={5}
      //     maxToRenderPerBatch={5}
      //     removeClippedSubviews
      //     renderItem={({ item }) => (
      //       <TouchableOpacity
      //         style={styles.countryCard}
      //         onPress={() => handleCountrySelect(item)}
      //       >
      //         <View style={styles.countryImageWrapper}>
      //           <Image
      //             source={require('../../assets/sample_country_img.jpg')}
      //             style={styles.countryImage}
      //           />

      //           {/* Visa badge in TOP-LEFT - only show if VisaModeName exists */}
      //           {(item as ApiCountry).VisaModeName && (
      //             <View style={styles.visaBadgeContainer}>
      //               <View style={styles.visaBadge}>
      //                 <Text style={styles.visaText}>
      //                   {(item as ApiCountry).VisaModeName}
      //                 </Text>
      //               </View>
      //             </View>
      //           )}

      //           <View style={styles.overlay}>
      //             <View style={styles.leftSide}>
      //               <Text style={styles.country} numberOfLines={1} ellipsizeMode="tail">{item.name}</Text>
      //               {/* Only show price if all required fields exist */}
      //               {(item as ApiCountry).StartingPrice && (item as ApiCountry).Symbol && (item as ApiCountry).StartsPrefix && (
      //                 <Text style={styles.price}>
      //                   {formatPrice(
      //                     (item as ApiCountry).StartingPrice!,
      //                     (item as ApiCountry).Symbol!,
      //                     (item as ApiCountry).StartsPrefix!
      //                   )}
      //                 </Text>
      //               )}
      //             </View>

      //             <View style={{ marginStart: 0 }}>
      //               {/* Only show duration if GetVisaDays exists */}
      //               {(item as ApiCountry).GetVisaDays && (
      //                 <Text style={styles.duration}>
      //                   {formatVisaDays((item as ApiCountry).GetVisaDays!)}
      //                 </Text>
      //               )}
      //             </View>
      //           </View>
      //         </View>
      //       </TouchableOpacity>
      //     )}
      //     extraData={{
      //       continentIndex: selectedContinentIndex,
      //       showAllCountries,
      //     }}
      //   />

      //   {/* Show "Show All" button if more than 4 countries and not showing all */}
      //   {!showAllCountries && apiCountries.length > 4 && (
      //     <TouchableOpacity
      //       onPress={() => setShowAllCountries(true)}
      //       style={styles.showAllButton}
      //     >
      //       <Text style={styles.showAllText}>See All</Text>
      //     </TouchableOpacity>
      //   )}
      // </View>

      <View style={styles.halfCircleWrapper}>
        <Animated.FlatList
          ref={flatListRef}
          data={countriesToShow}
          keyExtractor={item => item.id}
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
          // contentContainerStyle={{
          //   paddingHorizontal: (width - ITEM_SIZE) / 3,
          // }}
          // getItemLayout={(data, index) => ({
          //   length: ITEM_SIZE,
          //   offset: ITEM_SIZE * index,
          //   index,
          // })}
          // onLayout={() => {
          //   flatListRef.current?.scrollToOffset({
          //     offset: ITEM_SIZE / 2, // half scroll to make 1st card center
          //     animated: false,
          //   });
          // }}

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
              outputRange: [0.8, 1, 0.8],
              extrapolate: 'clamp',
            });

            const translateY = scrollX.interpolate({
              inputRange,
              outputRange: [20, 0, 20],
              extrapolate: 'clamp',
            });

            const rotate = scrollX.interpolate({
              inputRange,
              outputRange: ['8deg', '0deg', '-8deg'],
              extrapolate: 'clamp',
            });

            return (
              <View style={{ width: ITEM_SIZE }}>
                <Animated.View
                  style={[
                    styles.countryCard,
                    {
                      transform: [{ scale }, { translateY }],
                    },
                  ]}
                >
                  <TouchableOpacity onPress={() => handleCountrySelect(item)}>
                    <View style={styles.countryImageWrapper}>
                      <Image
                        source={require('../../assets/sample_country_img.jpg')}
                        style={styles.countryImage}
                        blurRadius={3}
                      />
                      {/* <Image
                        source={
                          item.images?.length > 0 && item.images[0]?.filename
                            ? { uri: item.images[0].filename } // ✅ backend image
                            : require('../../assets/sample_country_img.jpg') // fallback
                        }
                        style={styles.countryImage}
                        blurRadius={3}
                      /> */}
                      {(item as ApiCountry).VisaModeName && (
                        <View style={styles.visaBadgeContainer}>
                          <View style={styles.visaBadge}>
                            <Text style={styles.visaText}>
                              {(item as ApiCountry).VisaModeName}
                            </Text>
                          </View>
                        </View>
                      )}
                      <View style={styles.overlay}>
                        <View style={styles.leftSide}>
                          <Text style={styles.country} numberOfLines={1}>
                            {item.name}
                          </Text>
                          {(item as ApiCountry).StartingPrice &&
                            (item as ApiCountry).Symbol &&
                            (item as ApiCountry).StartsPrefix && (
                              <Text style={styles.price}>
                                {formatPrice(
                                  (item as ApiCountry).StartingPrice!,
                                  (item as ApiCountry).Symbol!,
                                  (item as ApiCountry).StartsPrefix!,
                                )}
                              </Text>
                            )}
                          {(item as ApiCountry).GetVisaDays && (
                            <Text style={styles.duration}>
                              {formatVisaDays(
                                (item as ApiCountry).GetVisaDays!,
                              )}
                            </Text>
                          )}
                        </View>
                      </View>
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

  // Reset scroll position when continent changes
  useEffect(() => {
    try {
      if (scrollViewRef?.current?.scrollToOffset) {
        scrollViewRef.current.scrollToOffset({ offset: 0, animated: false });
      }
    } catch {}
  }, [selectedContinentIndex]);

  return (
    <View style={styles.container}>
      <View style={styles.widgetContainer}>
        <Text style={styles.title}>{t('find_your_visa')}</Text>
        <View style={styles.subtitleRow}>
          <Image
            style={styles.lineImage}
            source={require('../../assets/lineimage.png')}
          />

          <Text style={styles.subtitle}>{t('based_on_your_nationality')}</Text>
          <Image
            style={styles.lineImage}
            source={require('../../assets/lineimage.png')}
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
    borderColor: '#F2F2F8',
    borderRadius: ScaleFont(20),
    paddingTop: ScaleFont(15),
  },
  title: {
    fontSize: ScaleFont(16),
    fontFamily: Fonts.PoppinsSemiBold,
    textAlign: 'center',
    color: '#003669',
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
    color: '#003669',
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
    width: ScaleFont(30),
    height: ScaleFont(30),
    borderRadius: ScaleFont(15),
    marginRight: ScaleFont(10),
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
    borderColor: '#E9EDEF',
    padding: ScaleFont(12),
    borderRadius: ScaleFont(14),
    marginBottom: ScaleFont(20),
  },
  nationalityText: {
    flex: 1,
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: '#000',
  },
  continentOuter: {
    alignItems: 'center',
    marginTop: ScaleFont(20),
  },
  continentStage: {
    width: ScaleFont(380),
    height: ScaleFont(290),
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
    // backgroundColor:'red',
    paddingTop: 10,
    paddingBottom: 10,
    paddingStart: 10,
  },
  rightArrowTouch: {
    marginLeft: ScaleFont(10),
    // backgroundColor:'red',
    paddingTop: 10,
    paddingEnd: 10,
    paddingBottom: 10,
  },
  continentPill: {
    backgroundColor: '#0087FA',
    paddingVertical: ScaleFont(3),
    borderRadius: ScaleFont(100),
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: ScaleFont(2),
    borderColor: '#fff',
    width: ScaleFont(85),
    height: ScaleFont(50),
  },
  continentPillText: {
    color: '#fff',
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
  // countryCard: {
  //   alignItems: 'center',
  //   marginHorizontal: ScaleFont(10),
  //   justifyContent: 'center',
  // },
  // countryImageWrapper: {
  //   position: 'relative',
  //   width: ScaleFont(140),
  //   height: ScaleFont(140),
  //   borderRadius: ScaleFont(20),
  //   overflow: 'hidden',
  //   borderWidth: ScaleFont(3),
  //   borderColor: '#F2F2F8',
  // },
  countryCard: {
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: ScaleFont(10),
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 5 },
    shadowRadius: 10,
    elevation: 5,
  },
  countryImageWrapper: {
    width: ScaleFont(146),
    height: ScaleFont(180),
    borderRadius: ScaleFont(20),
    overflow: 'hidden',
    borderWidth: ScaleFont(2),
    borderColor: '#F2F2F8',
    backgroundColor: '#fff',
  },
  countryImage: {
    width: '100%',
    height: '100%',
  },
  countryName: {
    color: '#fff',
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
    textAlign: 'center',
  },
  visaBadgeContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center', // centers horizontally
    zIndex: 1,
  },
  visaBadge: {
    paddingHorizontal: ScaleFont(10),
    paddingVertical: ScaleFont(4),
    backgroundColor: 'rgba(255, 255, 255, 0.53)',
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: ScaleFont(10),
    borderBottomRightRadius: ScaleFont(10),
  },
  visaText: {
    color: '#3F6B96',
    fontSize: ScaleFont(10),
    fontFamily: Fonts.PoppinsRegular,
  },
  overlay1: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: ScaleFont(8),
    paddingStart: ScaleFont(8),
    paddingBottom: ScaleFont(8),
    borderBottomLeftRadius: ScaleFont(12),
    borderBottomRightRadius: ScaleFont(12),
    overflow: 'hidden',
    backgroundColor: 'rgba(0,0,0,0.3)',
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
  },
  leftSide: {
    // flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: ScaleFont(10),
  },
  country: {
    fontSize: ScaleFont(14),
    color: '#fff',
    fontFamily: Fonts.PoppinsMedium,
  },
  price: {
    color: '#fff',
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
  },
  duration: {
    color: '#fff',
    fontSize: ScaleFont(10),
    fontFamily: Fonts.PoppinsRegular,
    backgroundColor: 'rgba(255, 255, 255, 0.53)',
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
  showAllText: {
    color: '#003669',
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
});

export default NationalityWidget;
