import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  Image,
  FlatList,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import TopDestinationsSkeleton from '../skeletons/TopDestinationsSkeleton';
import { useTranslation } from 'react-i18next';
import TopDestinationCardSkeleton from '../skeletons/TopDestinationCardSkeleton';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigations/AppNavigator';
import { useLocalizedUserData } from '../../hooks/useLocalizedUserData';
import { mockTopDestinations } from '../../data/mockDestinations';
import FastImage from '@d11/react-native-fast-image';
import { AppColors } from '../../common/Colors';
import { useHomepageContext } from '../../hooks/useHomepage';
import type { DestinationSummary } from '../../services/b2cTypes';

// Continent order matches the BE's hardcoded list in GetHomepageQueryHandler.
// Mobile has no continent picker on this carousel, so we concatenate all
// continents' top-only destinations into one flat list — same surface area
// the old /v1/home/topdestination call produced.
const CONTINENTS = [
  'Asia',
  'Europe',
  'Africa',
  'North America',
  'South America',
  'Oceania',
  'Antarctica',
];

interface DestinationItem {
  id: string;
  code: string;
  image: string;
  visaType?: string;
  country: string;
  price: number;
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
        source={{ uri: dest.image }}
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
            <Text style={styles.price}>
              {t('starts')} ₹{dest.price}
            </Text>
          </View>

          <View style={styles.durationBadge}>
            <Text style={styles.duration}>
              {t('in')} {dest.duration}
            </Text>
          </View>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
};

const getMockDestinations = (): DestinationItem[] =>
  mockTopDestinations.map((item) => ({
    id: item.IsoCode2,
    code: item.IsoCode2,
    country: item.Name,
    image: item.Images[0].Filename,
    visaType: item.VisaType,
    price: item.StartingPrice,
    duration: item.GetVisaDays,
  }));

const TopDestinations = () => {
  const { t } = useTranslation();
  const [imagesLoaded, setImagesLoaded] = useState<boolean>(false);
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { nationality, residency } = useLocalizedUserData();
  const { data: homepage, loading } = useHomepageContext();

  // Compose a flat top-destinations list from the per-continent slices. Dedupe
  // by IsoCode2 — same country can theoretically be tagged to multiple
  // continents and we don't want duplicates in the carousel.
  const destinations = useMemo<DestinationItem[]>(() => {
    if (!homepage) return [];
    const seen = new Set<string>();
    const flat: DestinationSummary[] = [];
    for (const continent of CONTINENTS) {
      const slice =
        homepage.TopDestinationsByContinent?.[continent]?.Destinations ?? {};
      for (const dest of Object.values(slice)) {
        const key = (dest.IsoCode2 || '').toUpperCase();
        if (!key || seen.has(key)) continue;
        seen.add(key);
        flat.push(dest);
      }
    }
    return flat.map((item, index) => ({
      id: item.IsoCode2 || String(index),
      code: item.IsoCode2 || String(index),
      country: item.Name || '',
      image: item.Image || item.Images?.[0]?.Filename || '',
      visaType: item.VisaType || item.VisaMode || undefined,
      // StartingPrice comes from min ACTIVE SkuChannelPricing.SellingPrice on
      // the BE. If zero/missing, the destination has no priced offer — render
      // "Unavailable" downstream rather than ₹0.
      price: item.StartingPrice || 0,
      duration: `${item.GetVisaDays || ''} ${
        (item.GetVisaDays || 0) > 1 ? t('days') : t('day')
      }`.trim(),
    }));
  }, [homepage, t]);

  // Preload destination images whenever the list changes, then reveal the
  // carousel. This is a SINGLE effect on purpose: the prefetch and the
  // skeleton-gate reset must not race. Previously this was split in two
  // effects both keyed on [destinations] — the prefetch was guarded by
  // `!imagesLoaded`, so once the initial empty render had set imagesLoaded
  // to true, the guard read the stale `true` and skipped the prefetch, while
  // the sibling effect reset imagesLoaded to false. Net result: real
  // destinations arrive and the carousel is stuck on the skeleton forever.
  //
  // Non-empty list  -> hide carousel, prefetch, reveal on completion.
  // Empty list      -> reveal immediately so the mock/empty fallback renders.
  useEffect(() => {
    if (destinations.length === 0) {
      setImagesLoaded(true);
      return;
    }

    setImagesLoaded(false);

    // Filter out invalid image URLs
    const validDestinations = destinations.filter(
      dest => dest.image && dest.image.trim() !== '',
    );
    if (validDestinations.length === 0) {
      // No valid images, show UI immediately
      setImagesLoaded(true);
      return;
    }

    let cancelled = false;
    // Image.prefetch per destination; a rejected prefetch still counts as
    // "done" so a broken URL can't wedge the skeleton. Promise.all + finally
    // guarantees the gate flips even if every prefetch fails.
    const loadPromises = validDestinations.map(dest =>
      Image.prefetch(dest.image)
        .then(() => dest.image)
        .catch(() => dest.image),
    );
    Promise.all(loadPromises).finally(() => {
      if (!cancelled) setImagesLoaded(true);
    });

    return () => {
      cancelled = true;
    };
  }, [destinations]);

  // In DEV, if the homepage came back with zero top destinations (e.g. local
  // BE off, profile misconfigured) fall back to the same mock list the legacy
  // fetch used. Production keeps the empty state rather than confusing QA
  // with mock data.
  const renderDestinations = useMemo<DestinationItem[]>(() => {
    if (destinations.length > 0) return destinations;
    if (__DEV__ && !loading) {
      const mocks = getMockDestinations();
      if (mocks.length > 0) return mocks;
    }
    return destinations;
  }, [destinations, loading]);

  const chunks = chunkArray(renderDestinations, 2); // 2 cards per column

  const handleCardPress = (dest: DestinationItem) => {
    const selectedCountry = {
      name: dest.country,
      code: dest.code || dest.id,
      flag: dest.image,
      nationality: nationality?.name || nationality?.nationality || '',
      residency: residency?.name || residency?.residency || '',
      nationalityCode: nationality?.code || '',
      residencyCode: residency?.code || '',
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
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 16 }}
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
    paddingHorizontal: ScaleFont(10),
    paddingVertical: ScaleFont(10),
    marginVertical: ScaleFont(10),
  },
  overlayImage: {
    position: 'absolute',
    top: 10,
    right: 10,
    resizeMode: 'contain',
  },
  column: {
    flexDirection: 'column',
    marginRight: ScaleFont(5),
    width: ScaleFont(172),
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
    width: ScaleFont(172),
    height: ScaleFont(212),
    borderRadius: 20,
    borderWidth: 4,
    borderColor: AppColors.blue_007,
    overflow: 'hidden',
    marginBottom: 16,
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
