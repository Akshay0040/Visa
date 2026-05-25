import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { AppColors } from '../../common/Colors';
import { Fonts } from '../../common/Fonts';
import { ScaleFont } from '../../common/ScaleFonts';
import { Images } from '../../assets/images';
import { RootStackParamList } from '../../navigations/AppNavigator';
import { useLocalizedUserData } from '../../hooks/useLocalizedUserData';
import {
  selectTopDestinations,
  useHomepageContext,
} from '../../hooks/useHomepage';
import {
  formatDestinationProcessingLabel,
  resolveB2CImageUris,
} from '../../services/b2cService';

type MoreDestination = {
  id: string;
  code: string;
  country: string;
  image: string;
  imageCandidates: string[];
  visaType?: string;
  price: number;
  currencyCode?: string;
  processingLabel: string;
};

type Props = {
  excludeCode?: string;
  limit?: number;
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

const CURRENCY_SYMBOLS: Record<string, string> = {
  AED: 'AED',
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£',
};

const formatPrice = (amount: number, currencyCode?: string) => {
  const code = currencyCode?.trim().toUpperCase();
  if (code === 'INR') return `₹${amount}`;
  const prefix = code ? CURRENCY_SYMBOLS[code] || code : '';
  return prefix ? `${prefix} ${amount}` : `${amount}`;
};

const MoreDestinationCard = ({
  destination,
  onPress,
}: {
  destination: MoreDestination;
  onPress: () => void;
}) => {
  const { t } = useTranslation();
  const [imageIndex, setImageIndex] = useState(0);
  const imageUri =
    destination.imageCandidates[imageIndex] || destination.image;

  useEffect(() => {
    setImageIndex(0);
  }, [destination.id, destination.imageCandidates]);

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={styles.card}
    >
      <FastImage
        source={(imageUri ? { uri: imageUri } : Images.sampleCountryImgIcon) as any}
        onError={() => {
          setImageIndex(index =>
            index + 1 < destination.imageCandidates.length ? index + 1 : index,
          );
        }}
        style={styles.image}
      />

      {!!destination.visaType && (
        <View style={styles.visaBadge}>
          <Text style={styles.visaBadgeText} numberOfLines={1}>
            {destination.visaType}
          </Text>
        </View>
      )}

      <LinearGradient
        colors={[AppColors.black_049, AppColors.black_066, AppColors.black_066]}
        locations={[0, 0.5, 1]}
        style={styles.gradientOverlay}
      >
        <View style={styles.overlay}>
          <View style={styles.leftSide}>
            <Text style={styles.country} numberOfLines={1}>
              {destination.country}
            </Text>
            <Text
              adjustsFontSizeToFit
              minimumFontScale={0.75}
              numberOfLines={1}
              style={styles.price}
            >
              {t('starts')} {formatPrice(destination.price, destination.currencyCode)}
            </Text>
          </View>

          {!!destination.processingLabel && (
            <View style={styles.processingBadge}>
              <Text style={styles.processingText} numberOfLines={1}>
                {destination.processingLabel}
              </Text>
            </View>
          )}
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
};

const MoreDestinationsSection: React.FC<Props> = ({
  excludeCode,
  limit = 12,
}) => {
  const { data: homepage } = useHomepageContext();
  const { nationality, residency } = useLocalizedUserData();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const destinations = useMemo<MoreDestination[]>(() => {
    const seen = new Set<string>();
    const exclude = excludeCode?.trim().toUpperCase();

    return TOP_DESTINATION_CONTINENTS.flatMap(continent =>
      selectTopDestinations(homepage, continent),
    )
      .filter(item => {
        const code = (item.IsoCode2 || '').trim().toUpperCase();
        if (!code || code === exclude || seen.has(code)) return false;
        seen.add(code);
        return true;
      })
      .slice(0, limit)
      .map((item, index) => {
        const code = item.IsoCode2 || index.toString();
        const imageCandidates = resolveB2CImageUris(
          item.Image,
          item.Images,
          code,
        );
        return {
          id: code,
          code,
          country: item.Name || code,
          image: imageCandidates[0] || '',
          imageCandidates,
          visaType: item.VisaType || item.VisaMode || undefined,
          price: item.StartingPrice || item.Price || 0,
          currencyCode: item.CurrencyCode,
          processingLabel: formatDestinationProcessingLabel(item),
        };
      })
      .filter(item => item.country && item.price > 0);
  }, [excludeCode, homepage, limit]);

  if (destinations.length === 0) return null;

  const handlePress = (destination: MoreDestination) => {
    // push (not navigate): this section renders inside CountryScreen, so
    // navigate('CountryScreen') would just merge params into the current screen
    // with no transition and a retained scroll position. push always slides in a
    // fresh PDP and keeps a working back stack.
    navigation.push('CountryScreen', {
      selectedCountry: {
        name: destination.country,
        code: destination.code,
        flag: destination.image,
        nationality: nationality?.name || nationality?.nationality || '',
        residency: residency?.name || residency?.residency || '',
        popularCities: [],
        acronyms: [],
        continent: '',
        currency: '',
      },
    });
  };

  return (
    <View style={styles.section}>
      <Text style={styles.heading}>More destinations</Text>
      <FlatList
        data={destinations}
        horizontal
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <MoreDestinationCard
            destination={item}
            onPress={() => handlePress(item)}
          />
        )}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    paddingVertical: ScaleFont(10),
    marginVertical: ScaleFont(10),
  },
  heading: {
    color: AppColors.blue_004,
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(16),
    marginBottom: ScaleFont(14),
    paddingHorizontal: ScaleFont(28),
  },
  listContent: {
    paddingHorizontal: ScaleFont(28),
  },
  card: {
    width: ScaleFont(172),
    height: ScaleFont(212),
    borderRadius: ScaleFont(18),
    marginRight: ScaleFont(12),
    overflow: 'hidden',
    backgroundColor: AppColors.white,
    borderWidth: ScaleFont(2),
    borderColor: AppColors.blue_007,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  visaBadge: {
    position: 'absolute',
    left: 0,
    top: 0,
    maxWidth: '70%',
    backgroundColor: AppColors.white,
    borderBottomRightRadius: ScaleFont(10),
    paddingHorizontal: ScaleFont(12),
    paddingVertical: ScaleFont(7),
  },
  visaBadgeText: {
    color: AppColors.blue_040,
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(11),
  },
  gradientOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: ScaleFont(82),
  },
  overlay: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingBottom: ScaleFont(12),
    paddingLeft: ScaleFont(12),
  },
  leftSide: {
    flex: 1,
    minWidth: 0,
    paddingRight: ScaleFont(6),
  },
  country: {
    color: AppColors.white,
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(16),
  },
  price: {
    color: AppColors.white,
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
  },
  processingBadge: {
    maxWidth: ScaleFont(86),
    backgroundColor: AppColors.white_046,
    borderBottomLeftRadius: ScaleFont(20),
    borderTopLeftRadius: ScaleFont(20),
    paddingHorizontal: ScaleFont(8),
    paddingVertical: ScaleFont(6),
  },
  processingText: {
    color: AppColors.white,
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(10),
  },
});

export default MoreDestinationsSection;
