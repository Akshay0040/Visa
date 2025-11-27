import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import ApiService, { ENTITY_ID } from '../../services/ApiService';
import TopDestinationsSkeleton from '../skeletons/TopDestinationsSkeleton';
import { useTranslation } from 'react-i18next';
import TopDestinationCardSkeleton from '../skeletons/TopDestinationCardSkeleton';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigations/AppNavigator';
import { useLocalizedUserData } from '../../hooks/useLocalizedUserData';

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
}: {
  dest: DestinationItem;
  onPress?: () => void;
}) => {
  const [imgLoaded, setImgLoaded] = React.useState(false);
  const { t } = useTranslation();
  return (
    <TouchableOpacity key={dest.id} style={styles.card} activeOpacity={0.8} onPress={onPress}>
      {!imgLoaded && <TopDestinationCardSkeleton />}

      <Image
        source={{ uri: dest.image }}
        style={[
          styles.image,
          {
            position: imgLoaded ? 'relative' : 'absolute',
            opacity: imgLoaded ? 1 : 0,
          },
        ]}
        onLoad={() => setImgLoaded(true)}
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
        colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.9)', 'rgba(0,0,0,0.8)']}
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
const TopDestinations = () => {
  const { t } = useTranslation();
  const [destinations, setDestinations] = useState<DestinationItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { nationality, residency } = useLocalizedUserData();

  useEffect(() => {
    // 1️⃣ Show static fallback
    // setDestinations(destinations1);
    setLoading(false);

    // 2️⃣ Fetch API and replace
    fetchTopDestinations();
  }, []);

  const fetchTopDestinations = async () => {
    try {
      setLoading(true);
      const topdestinations: any = await ApiService.request(
        `v1/visa/destination/topdestinations?count=10`,
        '',
        'GET',
      );

      if (
        topdestinations?.Context?.StatusCode === 200 &&
        Array.isArray(topdestinations.Response)
      ) {
        const apiMapped: DestinationItem[] = topdestinations.Response.map(
          (item: any, index: number) => ({
            id: item.IsoCode2 || index.toString(),
            code: item.IsoCode2 || item.isoCode2 || item.isoCode || item.Code || item.code || item.IsoCode || index.toString(),
            country: item.Name,
            image: item.Images[0].Filename,
            // image: destinations1[index % destinations1.length]?.image, // ✅ fallback to static image
            visaType:
              item.VisaType || (item.Type === 'COUNTRY' ? 'E-Visa' : undefined),
            price: item.StartingPrice,
            // duration: `${item.GetVisaDays} ${item.Unit?.toLowerCase() || 'days'}`,
            // duration: `${item.GetVisaDays} day${item.GetVisaDays > 1 ? 's' : ''}`,
            duration: `${item.GetVisaDays} ${
              item.GetVisaDays > 1 ? t('days') : t('day')
            }`,
          }),
        );
        setDestinations(apiMapped);
      }
    } catch (err) {
    } finally {
      setLoading(false);
    }
  };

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
        />
      ))}
    </View>
  );

  return (
    <View style={styles.container}>
      {loading ? (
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
    backgroundColor: 'rgba(255, 255, 255, 0.42)',
    paddingHorizontal: 10,
    // paddingVertical: 1,
    borderTopLeftRadius: 20,
    borderBottomLeftRadius: 20,
    position: 'absolute',
    marginBottom: 15,
    right: 0,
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
    backgroundColor: '#fff',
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
    width: ScaleFont(180),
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
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.97)',
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 10,
  },
  visaText: {
    color: '#3F6B96',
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
    // fontSize: ScaleFont(14),
    // color: '#fff',
    fontFamily: Fonts.PoppinsMedium,
    width: ScaleFont(90),
    fontWeight: '500',
    fontSize: 14,
    color: '#ffffff',
    marginBottom: 4,
    textAlign: 'left',
  },
  price: {
    color: '#fff',
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    textAlign: 'left',
  },
  duration: {
    color: '#fff',
    fontSize: ScaleFont(12),
    // backgroundColor: 'rgba(255, 255, 255, 0.53)',
    // paddingHorizontal: 8,
    paddingVertical: 6,
    borderTopLeftRadius: 20,
    borderBottomLeftRadius: 20,
    // fontFamily: Fonts.PoppinsRegular,
  },
  card: {
    width: Platform.OS === 'ios' ? ScaleFont(180) : ScaleFont(175),
    height: ScaleFont(212),
    borderRadius: 20,
    borderWidth: 3,
    borderColor: '#F2F2F8',
    overflow: 'hidden',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    // shadowRadius: 4,
    backgroundColor: '#fff',
  },
  header: {
    fontSize: ScaleFont(16),
    fontFamily: Fonts.PoppinsSemiBold,
    marginBottom: ScaleFont(16),
    color: '#003669',
    paddingHorizontal: 16,
    textAlign: 'left',
  },
});

export default TopDestinations;
