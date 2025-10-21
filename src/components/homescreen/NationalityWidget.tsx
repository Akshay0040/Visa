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
import {
  fetchNationalityData,
  type Continent,
  type Country,
  type Nationality,
} from '../../services/NationalityService';
import CountrySelectorModal, { Country as ModalCountry } from '../../common/CountrySelectorModal'; // Import the modal
import { storeUserData, getUserData } from '../../utils/onBoardStorage'; // ✅ Import to READ from storage (one-way sync)
import placeImages from '../../visaData/backgroundImages.json';
import ApiService from '../../services/ApiService'; // ✅ Import ApiService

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
        }
      },
    }),
  ).current;

  const [nationalities, setNationalities] = useState<Nationality[]>([]);
  const [continents, setContinents] = useState<Continent[]>([]);
  const [selectedNationality, setSelectedNationality] =
    useState<Nationality | null>(null);
  const [selectedContinentIndex, setSelectedContinentIndex] =
    useState<number>(0);
  const [isDropdownVisible, setIsDropdownVisible] = useState<boolean>(false);
  const scrollViewRef = useRef<any>(null);
  const failedImageIdsRef = useRef<Set<string>>(new Set());
  const [imageRetryVersion, setImageRetryVersion] = useState(0);
  const [showAllCountries, setShowAllCountries] = useState(false);
  const [dropdownCountries, setDropdownCountries] = useState<any[]>([]); // ✅ API countries for dropdown
  const [loading, setLoading] = useState(false); // ✅ Loading state

  // Helper: get flag URL (use higher resolution for better clarity)
  const getFlagUrl = (countryId: string) =>
    `https://flagcdn.com/w80/${countryId.toLowerCase()}.png`;

  // Continent navigation
  const availableContinents = continents;
  const selectedContinent = availableContinents[selectedContinentIndex];

  const handlePrevContinent = () => {
    setSelectedContinentIndex(prev =>
      prev > 0 ? prev - 1 : availableContinents.length - 1,
    );
  };

  const handleNextContinent = () => {
    setSelectedContinentIndex(prev =>
      prev < availableContinents.length - 1 ? prev + 1 : 0,
    );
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
      const existingResidency = stored?.residency || null;

      // 3️⃣ Store updated nationality + existing residency
      await storeUserData(country, existingResidency);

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
        const result: any = await ApiService.request('countries/all?language=en-US', '', 'GET');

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
        } catch { }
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
        } catch { }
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
      } catch { }
    }, 1500);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [nationalities, selectedNationality]);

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
          {selectedNationality?.name ?? (loading ? 'Loading...' : 'Select nationality')}
        </Text>
        <Image
          source={require('../../assets/downArrow.png')}
          style={styles.downArrowIcon}
        />
      </TouchableOpacity>

      {/* Use CountrySelectorModal instead of custom modal */}
      <CountrySelectorModal
        visible={isDropdownVisible}
        title="Select Nationality"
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
                  {selectedContinent.name}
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

  // Helper: country → place image (stable direct URLs; no flags)
  const getCountryPlaceUrl = (country: Country) => {
    const code = country.id?.toUpperCase?.() || '';
    const overrides: Record<string, string> = {
      IN: 'https://cdn.pixabay.com/photo/2015/07/29/22/56/taj-mahal-866692_1280.jpg',
      FR: 'https://cdn.pixabay.com/photo/2015/10/06/18/26/eiffel-tower-975004_1280.jpg',
      IT: 'https://cdn.pixabay.com/photo/2025/03/31/21/30/italy-9505450_1280.jpg',
      GR: 'https://cdn.pixabay.com/photo/2014/08/12/00/01/santorini-416135_1280.jpg',
      AE: 'https://cdn.pixabay.com/photo/2017/08/07/22/49/dubai-2606301_1280.jpg',
      US: 'https://cdn.pixabay.com/photo/2016/11/18/13/02/new-york-1839111_1280.jpg',
      GB: 'https://cdn.pixabay.com/photo/2013/10/17/20/53/london-197258_1280.jpg',
      DE: 'https://cdn.pixabay.com/photo/2016/11/29/09/32/berlin-1867569_1280.jpg',
      ES: 'https://cdn.pixabay.com/photo/2017/01/20/00/30/barcelona-1997619_1280.jpg',
      JP: 'https://cdn.pixabay.com/photo/2015/03/26/09/54/japan-690050_1280.jpg',
      CN: 'https://cdn.pixabay.com/photo/2015/05/15/14/42/great-wall-769319_1280.jpg',
      TH: 'https://cdn.pixabay.com/photo/2016/11/29/13/42/thailand-1869540_1280.jpg',
      SG: 'https://cdn.pixabay.com/photo/2015/07/17/15/54/marina-bay-sands-849853_1280.jpg',
      MY: 'https://cdn.pixabay.com/photo/2014/05/03/00/38/petronas-towers-336496_1280.jpg',
      AU: 'https://cdn.pixabay.com/photo/2017/01/18/20/55/sydney-opera-house-1990353_1280.jpg',
      CA: 'https://cdn.pixabay.com/photo/2017/05/07/14/59/niagara-falls-2291183_1280.jpg',
    };
    const place = overrides[code];
    if (place) return place;

    // Continent defaults if specific country is not mapped
    const continentDefaults: Record<string, string> = {
      Asia: 'https://cdn.pixabay.com/photo/2018/07/29/08/15/temple-3560806_1280.jpg',
      Europe:
        'https://cdn.pixabay.com/photo/2015/10/06/18/26/eiffel-tower-975004_1280.jpg',
      Africa:
        'https://cdn.pixabay.com/photo/2013/10/07/18/07/safari-192978_1280.jpg',
      Americas:
        'https://cdn.pixabay.com/photo/2016/11/18/13/02/new-york-1839111_1280.jpg',
      Oceania:
        'https://cdn.pixabay.com/photo/2017/01/18/20/55/sydney-opera-house-1990353_1280.jpg',
      Antarctica:
        'https://cdn.pixabay.com/photo/2017/07/10/16/36/iceberg-2496160_1280.jpg',
      NorthAmerica:
        'https://cdn.pixabay.com/photo/2016/11/18/13/02/new-york-1839111_1280.jpg',
      SouthAmerica:
        'https://cdn.pixabay.com/photo/2017/03/19/17/07/rio-2155001_1280.jpg',
    };
    const continentUrl =
      continentDefaults[(country as any).continent] || undefined;
    if (continentUrl) return continentUrl;

    // Deterministic fallback from bundled scenic images
    const list = placeImages as Array<{ id: number; url: string }>;
    if (list && list.length) {
      let sum = 0;
      for (let i = 0; i < code.length; i++) sum += code.charCodeAt(i);
      return list[sum % list.length].url;
    }

    // Final fallback: stable scenic image
    return 'https://cdn.pixabay.com/photo/2014/08/12/00/01/santorini-416135_1280.jpg';
  };

  // Render countries
  const renderCountries = () => {
    if (!selectedContinent) return null;

    const countriesToShow = showAllCountries
      ? selectedContinent.countries
      : selectedContinent.countries.slice(0, 4); // show only first 4

    return (
      <View style={styles.halfCircleWrapper}>
        <FlatList
          ref={scrollViewRef}
          data={countriesToShow}
          keyExtractor={item => item.id}
          key={selectedContinent.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.countriesContainer}
          initialNumToRender={4}
          windowSize={5}
          maxToRenderPerBatch={5}
          removeClippedSubviews
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.countryCard}
              onPress={() => handleCountrySelect(item)}
            >
              <View style={styles.countryImageWrapper}>
                <Image
                  source={{
                    uri: failedImageIdsRef.current.has(item.id)
                      ? `https://flagcdn.com/w80/${item.id.toLowerCase()}.png`
                      : getCountryPlaceUrl(item),
                  }}
                  style={styles.countryImage}
                  onError={() => {
                    if (!failedImageIdsRef.current.has(item.id)) {
                      failedImageIdsRef.current.add(item.id);
                      setImageRetryVersion(v => v + 1);
                    }
                  }}
                />

                {/* Visa badge in TOP-LEFT */}
                <View style={styles.visaBadgeContainer}>
                  <View style={styles.visaBadge}>
                    <Text style={styles.visaText}>Sticker visa</Text>
                  </View>
                </View>

                <View style={styles.overlay}>
                  <View style={styles.leftSide}>
                    <Text style={styles.country}>{item.name}</Text>
                    <Text style={styles.price}>Starts ₹2100</Text>
                  </View>

                  <View style={{ marginStart: 0 }}>
                    <Text style={styles.duration}>In 3 days</Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          )}
          extraData={{
            continentIndex: selectedContinentIndex,
            imageRetryVersion,
            showAllCountries,
          }}
        />

        {/* Show "Show All" button if more than 4 countries and not showing all */}
        {!showAllCountries && selectedContinent.countries.length > 4 && (
          <TouchableOpacity
            onPress={() => setShowAllCountries(true)}
            style={styles.showAllButton}
          >
            <Text style={styles.showAllText}>Show All</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  // Reset scroll position when continent changes
  useEffect(() => {
    try {
      if (scrollViewRef?.current?.scrollToOffset) {
        scrollViewRef.current.scrollToOffset({ offset: 0, animated: false });
      }
    } catch { }
  }, [selectedContinentIndex]);

  return (
    <View style={styles.container}>
      <View style={styles.widgetContainer}>
        <Text style={styles.title}>Find your visa</Text>
        <View style={styles.subtitleRow}>
          <Image
            style={styles.lineImage}
            source={require('../../assets/lineimage.png')}
          />
          <Text style={styles.subtitle}>based on your nationality</Text>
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
    paddingHorizontal: ScaleFont(30),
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
    height: ScaleFont(260),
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
  },
  rightArrowTouch: {
    marginLeft: ScaleFont(10),
  },
  continentPill: {
    backgroundColor: '#0087FA',
    paddingVertical: ScaleFont(10),
    borderRadius: ScaleFont(100),
    alignItems: 'center',
    borderWidth: ScaleFont(2),
    borderColor: '#fff',
    width: ScaleFont(85),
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
    marginTop: ScaleFont(3),
    objectFit: 'contain',
  },
  countriesContainer: {
    paddingHorizontal: ScaleFont(10),
  },
  countryCard: {
    alignItems: 'center',
    marginHorizontal: ScaleFont(10),
    justifyContent: 'center',
  },
  countryImageWrapper: {
    position: 'relative',
    width: ScaleFont(140),
    height: ScaleFont(140),
    borderRadius: ScaleFont(20),
    overflow: 'hidden',
    borderWidth: ScaleFont(3),
    borderColor: '#F2F2F8',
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
    zIndex: 1,
  },
  visaBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.39)',
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 10,
  },
  visaText: {
    color: '#3F6B96',
    fontSize: ScaleFont(10),
    fontFamily: Fonts.PoppinsRegular,
  },
  overlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: ScaleFont(8),
    paddingStart: ScaleFont(8),
    paddingBottom: ScaleFont(8),
    borderBottomLeftRadius: ScaleFont(12),
    borderBottomRightRadius: ScaleFont(12),
    overflow: 'hidden',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  leftSide: {
    flexDirection: 'column',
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
    fontSize: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.53)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderTopLeftRadius: 10,
    borderBottomLeftRadius: 10,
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
});

export default NationalityWidget;
