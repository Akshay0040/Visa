import React, { useCallback, useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  Image,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import { getHomepage } from '../../services/b2cService';
import { resolveStoredTravellerContext } from '../../utils/travellerContext';
import TopDestinationsSkeleton from '../skeletons/TopDestinationsSkeleton';
import { useTranslation } from 'react-i18next';
import TopDestinationCardSkeleton from '../skeletons/TopDestinationCardSkeleton';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigations/AppNavigator';
import { useLocalizedUserData } from '../../hooks/useLocalizedUserData';
import FastImage from '@d11/react-native-fast-image';
import { AppColors } from '../../common/Colors';
import { Images } from '../../assets/images';

interface DestinationItem {
  id: string;
  code: string;
  image: string;
  visaType?: string;
  country: string;
  price: number;
  currencyCode?: string;
  duration: string;
}

// Utility: split array into chunks of given size
const chunkArray = (arr: DestinationItem[], size: number) => {
  const result: DestinationItem[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    result.push(arr.slice(i, i + size));
  }
  return result;
};

const TOP_DESTINATION_CONTINENTS = [
  'Asia',
  'Europe',
  'Africa',
  'North America',
  'South America',
  'Oceania',
  'Antarctica',
];

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SECTION_HORIZONTAL_PADDING = ScaleFont(10);
const LIST_HORIZONTAL_PADDING = ScaleFont(16);
const CARD_GAP = ScaleFont(12);
const CARD_WIDTH =
  (SCREEN_WIDTH - SECTION_HORIZONTAL_PADDING * 2 - LIST_HORIZONTAL_PADDING * 2 - CARD_GAP) / 2;
const CARD_HEIGHT = CARD_WIDTH * (212 / 172);
const ROW_GAP = ScaleFont(16);
const LIST_HEIGHT = CARD_HEIGHT * 2 + ROW_GAP * 2;
const CURRENCY_SYMBOLS: Record<string, string> = {
  AED: 'AED',
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£',
};

const formatPrice = (amount: number, currencyCode?: string) => {
  const code = currencyCode?.trim().toUpperCase();
  if (code === 'INR') {
    return `₹${amount}`;
  }
  const prefix = code ? CURRENCY_SYMBOLS[code] || code : '';
  return prefix ? `${prefix} ${amount}` : `${amount}`;
};

const TopDestinationCard = ({
  dest,
  onPress,
  imageLoaded,
}: {
  dest: DestinationItem;
  onPress?: () => void;
  imageLoaded?: boolean;
}) => {
  const { t } = useTranslation();

  return (
    <TouchableOpacity key={dest.id} style={styles.card} activeOpacity={0.8} onPress={onPress}>
      {!imageLoaded && <TopDestinationCardSkeleton />}

      <FastImage
        source={(dest.image ? { uri: dest.image } : Images.sampleCountryImgIcon) as any}
        style={[
          styles.image,
          {
            position: imageLoaded ? 'relative' : 'absolute',
            opacity: imageLoaded ? 1 : 0,
          },
        ]}
      />

      {dest.visaType && (
        <View style={styles.visaBadgeContainer}>
          <View style={styles.visaBadge}>
            <Text style={styles.visaText}>{dest.visaType}</Text>
          </View>
        </View>
      )}

      {/* Gradient overlay at the bottom */}
      <LinearGradient
        colors={[AppColors.black_049, AppColors.black_066, AppColors.black_066]}
        locations={[0, 0.4878, 1]}
        style={styles.gradientOverlay}
      >
        <View style={styles.overlay}>
          <View style={styles.leftSide}>
            <Text
              style={styles.country}
              minimumFontScale={0.9}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {dest.country}
            </Text>
            <Text style={styles.price} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.72}>
              {t('starts')} {formatPrice(dest.price, dest.currencyCode)}
            </Text>
          </View>

          {dest.duration.trim().length > 0 && (
            <View style={styles.durationBadge}>
              <Text style={styles.duration}>
                {t('in')} {dest.duration}
              </Text>
            </View>
          )}
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
};

const TopDestinations = () => {
  const { t } = useTranslation();
  const [destinations, setDestinations] = useState<DestinationItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [imagesLoaded, setImagesLoaded] = useState<boolean>(false);
  const isLoadingImagesRef = useRef<boolean>(false);
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { nationality, residency } = useLocalizedUserData();

  const fetchTopDestinations = useCallback(async () => {
    try {
      setLoading(true);

      const travellerContext = await resolveStoredTravellerContext({
        profileContext: {
          nationalityCode: nationality?.code,
          nationalityName: nationality?.name || nationality?.nationality,
          residencyCode: residency?.code,
          residencyName: residency?.name || residency?.residency,
        },
      });
      const homepage = await getHomepage(
        travellerContext.nationalityCode || '',
        travellerContext.residencyCode || '',
      );
      const seen = new Set<string>();
      const continentTopDestinations = TOP_DESTINATION_CONTINENTS.flatMap(continent =>
        Object.values(
          homepage.TopDestinationsByContinent?.[continent]?.Destinations ?? {},
        ),
      );
      const topDestinations = (
        continentTopDestinations.length > 0
          ? continentTopDestinations
          : Object.values(homepage.Destinations?.Destinations ?? {})
      ).filter(item => {
        const key = (item.IsoCode2 || '').toUpperCase();
        if (!key || seen.has(key)) return false;
        seen.add(key);
        return true;
      });

      if (topDestinations.length > 0) {
        const apiMapped: DestinationItem[] = topDestinations
          .map((item, index) => {
            const code = item.IsoCode2 || index.toString();
            const price = item.StartingPrice || item.Price || 0;
            const days =
              typeof item.GetVisaDays === 'number' ? item.GetVisaDays : 0;
            const duration =
              days > 0
                ? `${days} ${days > 1 ? t('days') : t('day')}`
                : [item.Time, item.Unit].filter(Boolean).join(' ');

            return {
              id: code,
              code,
              country: item.Name || '',
              image:
                item.Image ||
                item.Images?.[0]?.Filename ||
                '',
              visaType: item.VisaType || item.VisaMode || undefined,
              price,
              currencyCode: item.CurrencyCode,
              duration,
            };
          })
          .filter(item => item.country && item.price > 0)
          .slice(0, 10);

        if (apiMapped.length === 0) {
          throw new Error('No priced top destinations returned from homepage');
        }

        setImagesLoaded(false);
        isLoadingImagesRef.current = false;
        setDestinations(apiMapped);
      } else {
        if (__DEV__) {
          console.warn('[DEV] Empty B2C homepage top destinations response');
        }
        setDestinations([]);
        setImagesLoaded(true);
      }
    } catch (err) {
      if (__DEV__) {
        console.warn('[DEV] B2C homepage unavailable for top destinations');
      }
      setDestinations([]);
      setImagesLoaded(true);
    } finally {
      setLoading(false);
    }
  }, [nationality, residency, t]);

  useEffect(() => {
    // Fetch API data
    fetchTopDestinations();
  }, [fetchTopDestinations]);

  // Preload all images when destinations change
  useEffect(() => {
    // Prevent multiple simultaneous loads
    if (isLoadingImagesRef.current) return;
    
    if (destinations.length > 0 && !imagesLoaded) {
      isLoadingImagesRef.current = true;
      
      // Filter out invalid image URLs
      const validDestinations = destinations.filter(dest => dest.image && dest.image.trim() !== '');
      
      if (validDestinations.length === 0) {
        // No valid images, show UI immediately
        setImagesLoaded(true);
        isLoadingImagesRef.current = false;
        return;
      }
      
      // Use Image.prefetch for all images - more reliable than hidden components
      const loadPromises = validDestinations.map(dest => {
        const imageUri = dest.image;
        return Image.prefetch(imageUri)
          .then(() => {
            return imageUri;
          })
          .catch(() => {
            // Still count as loaded to prevent infinite skeleton
            return imageUri;
          });
      });
      
      // Wait for all images to load
      Promise.all(loadPromises)
        .then(() => {
          setImagesLoaded(true);
          isLoadingImagesRef.current = false;
        })
        .catch(() => {
          // Show UI anyway if there's an error
          setImagesLoaded(true);
          isLoadingImagesRef.current = false;
        });
      
      // Also preload with FastImage for caching (non-blocking)
      // const imageUris = validDestinations.map(dest => ({ uri: dest.image }));
      // FastImage.preload(imageUris);
    } else if (destinations.length === 0) {
      // If no destinations, allow UI to render
      setImagesLoaded(true);
    }
  }, [destinations, imagesLoaded]);

  const chunks = chunkArray(destinations, 2); // 2 cards per column

  const handleCardPress = (dest: DestinationItem) => {
    const selectedCountry = {
      name: dest.country,
      code: dest.code || dest.id,
      flag: dest.image,
      nationality: nationality?.name || nationality?.nationality || '',
      residency: residency?.name || residency?.residency || '',
      popularCities: [],
      acronyms: [],
      continent: '',
      currency: '',
    };

    navigation.navigate('CountryScreen', { selectedCountry });
  };

  const renderColumn = ({ item }: { item: DestinationItem[] }) => (
    <View style={styles.column}>
      {item.map(dest => (
        <TopDestinationCard
          key={dest.id}
          dest={dest}
          onPress={() => handleCardPress(dest)}
          imageLoaded={imagesLoaded}
        />
      ))}
    </View>
  );

  return (
    <View style={styles.container}>
      {loading || !imagesLoaded ? (
        <TopDestinationsSkeleton />
      ) : (
        <View>
          <Text style={styles.header}>{t('top_destination')}</Text>
          <FlatList
            data={chunks}
            renderItem={renderColumn}
            keyExtractor={(_, index) => index.toString()}
            horizontal
            style={styles.list}
            removeClippedSubviews={false}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  bottomBlurContainer: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    height: 50, // or 20% of image height
    overflow: 'hidden',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  gradientOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 90,
  },
  durationBadge: {
    backgroundColor: AppColors.white_046,
    paddingLeft: 10,
    paddingRight: 6,
    paddingVertical: 6,
    borderTopLeftRadius: 20,
    borderBottomLeftRadius: 20,
  },
  bottomBlurImage: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  bottomOverlayContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  container: {
    flex: 1,
    backgroundColor: AppColors.white,
    paddingHorizontal: SECTION_HORIZONTAL_PADDING,
    paddingVertical: ScaleFont(10),
    paddingBottom: ScaleFont(50),
    minHeight: LIST_HEIGHT + ScaleFont(86),
    marginVertical: ScaleFont(10),
  },
  list: {
    height: LIST_HEIGHT,
    overflow: 'visible',
  },
  listContent: {
    paddingHorizontal: LIST_HORIZONTAL_PADDING,
  },
  overlayImage: {
    position: 'absolute',
    top: 10,
    right: 10,
    resizeMode: 'contain',
  },
  column: {
    flexDirection: 'column',
    marginRight: CARD_GAP,
    width: CARD_WIDTH,
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  visaBadgeContainer: {
    position: 'absolute',
    zIndex: 1,
  },
  visaBadge: {
    paddingLeft: 14,
    paddingRight: 6,
    paddingVertical: 6,
    backgroundColor: AppColors.white_034,
    borderTopLeftRadius: 20,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 9,
    borderTopRightRadius: 0,
  },
  visaText: {
    color: AppColors.blue_005,
    fontSize: ScaleFont(10),
    fontFamily: Fonts.PoppinsRegular,
    textAlign: 'left',
  },
  overlay: {
    // position: 'absolute',
    // bottom: 0,
    // left: 0,
    // right: 0,
    // flexDirection: 'row',
    // justifyContent: 'space-between',
    // alignItems: 'center',
    // paddingTop: 8,
    // paddingStart: 8,
    // paddingBottom: 8,
    // borderBottomLeftRadius: 12,
    // borderBottomRightRadius: 12,
    // overflow: 'hidden',
    // // backgroundColor: 'rgba(0,0,0,0.3)',
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    padding: 10,
  },
  leftSide: {
    // flexDirection: 'column',
    // marginBottom: ScaleFont(20),
    flex: 1,
  },
  country: {
    fontFamily: Fonts.PoppinsMedium,
    width: ScaleFont(90),
    fontWeight: '500',
    fontSize: 14,
    color: AppColors.white,
    marginBottom: 4,
    textAlign: 'left',
  },
  price: {
    color: AppColors.white,
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    textAlign: 'left',
  },
  duration: {
    color: AppColors.white,
    fontSize: ScaleFont(10),
    fontFamily: Fonts.PoppinsRegular,
  },
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 20,
    borderWidth: 4,
    borderColor: AppColors.blue_007,
    overflow: 'hidden',
    marginBottom: ROW_GAP,
    shadowColor: AppColors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    backgroundColor: AppColors.white,
  },
  header: {
    fontSize: ScaleFont(16),
    fontFamily: Fonts.PoppinsSemiBold,
    marginBottom: ScaleFont(16),
    color: AppColors.blue_004,
    paddingHorizontal: 16,
    textAlign: 'left',
  },
});

export default TopDestinations;
