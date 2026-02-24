import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Image,
  I18nManager,
} from 'react-native';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import { useTranslation } from 'react-i18next';
import DestinationGrid from '../searchResultsScreen/DestinationGrid';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigations/AppNavigator';
import WishlistSkeleton from '../skeletons/WishlistSkeleton';
import { Images } from '../../assets/images';
import { AppColors } from '../../common/Colors';

const mockWishlist = [
  {
    id: '1',
    image:
      'https://images.unsplash.com/photo-1622214366189-72b19cc61597?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8N3x8Z2VybWFueXxlbnwwfHwwfHx8MA%3D%3D',
    name: 'Germany',
    price: '₹2100',
    time: 'In 3',
    module: 'visa',
  },
  {
    id: '2',
    image:
      'https://images.unsplash.com/photo-1524562865630-b991c6c2f261?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTV8fEF1c3RyYWxpYXxlbnwwfHwwfHx8MA%3D%3D',
    name: 'Australia',
    price: '₹2100',
    time: 'In 3',
    module: 'visa',
  },
  {
    id: '3',
    image:
      'https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NHx8SXRhbHl8ZW58MHx8MHx8fDA%3D',
    name: 'Italy',
    price: '₹2100',
    time: 'In 3',
    module: 'visa',
  },
  {
    id: '4',
    image:
      'https://images.unsplash.com/photo-1511739001486-6bfe10ce785f?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8cGFyaXN8ZW58MHx8MHx8fDA%3D',
    name: 'France',
    price: '₹2100',
    time: 'In 3',
    module: 'visa',
  },
  {
    id: '5',
    image:
      'https://images.unsplash.com/photo-1518684079-3c830dcef090?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8ZHViYWl8ZW58MHx8MHx8fDA%3D',
    name: 'United kingdom',
    price: '₹2100',
    time: 'In 3',
    module: 'visa',
  },
  {
    id: '6',
    image:
      'https://images.unsplash.com/photo-1536098561742-ca998e48cbcc?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTl8fGphcGFufGVufDB8fDB8fHww',
    name: 'Japan',
    price: '₹2100',
    time: 'In 3',
    module: 'visa',
  },
];

type DestinationGridProps = React.ComponentProps<typeof DestinationGrid>;

interface WishlistProps {
  initialItems?: typeof mockWishlist;
  initialLoading?: boolean;
  SkeletonComponent?: React.ComponentType;
  DestinationGridComponent?: React.ComponentType<DestinationGridProps>;
}

export const getWishlistHeaderPaddingTop = (
  platformOS: typeof Platform.OS = Platform.OS,
) => (platformOS === 'ios' ? ScaleFont(30) : ScaleFont(40));

const Wishlist = (props: WishlistProps) => {
  const {
    initialItems,
    initialLoading,
    SkeletonComponent,
    DestinationGridComponent,
  } = props;

  const resolvedItems = initialItems ?? mockWishlist;
  const resolvedLoading = initialLoading ?? true;
  const Skeleton = SkeletonComponent ?? WishlistSkeleton;
  const GridComponent = DestinationGridComponent ?? DestinationGrid;
  const { t } = useTranslation();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [wishlistItems, setWishlistItems] = useState(resolvedItems);
  const [loading, setLoading] = useState(resolvedLoading);

  React.useEffect(() => {
    if (!loading) {
      return;
    }
    // Simulate loading
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, [loading]);

  if (loading) {
    return <Skeleton />;
  }

  return (
    <View style={styles.container}>
      {/* 🔵 ADD TOP SHADOW HERE */}
      <LinearGradient
        colors={[AppColors.blue_006, 'rgba(230,242,255,0.6)', 'rgba(230,242,255,0)']}
        style={styles.topShadow}
      />
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          testID="back-button"
          onPress={() => navigation.goBack()}
        >
          <Image
            testID="wishlist-back-icon"
            source={Images.arrowLeftIcon}
            style={[
              styles.icon,
              I18nManager.isRTL && { transform: [{ scaleX: -1 }] },
            ]}
          />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>{t('wishlist')}</Text>
        </View>
      </View>

      {wishlistItems.length === 0 ? (
        <View style={styles.emptyStateContainer}>
          <View style={styles.heartIconContainer}>
            <Image
              source={Images.heartIcon}
              style={styles.heartIcon}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.emptyTitle}>{t('your_wishlist_is_empty')}</Text>
          <Text style={styles.emptySubtitle}>
            {t(
              'looks_like_you_havent_saved_any_trips_yet_start_exploring_and_tap_the_heart_icon_to_add_them_here',
            )}
          </Text>
          <TouchableOpacity
            testID="start-exploring-button"
            style={styles.startExploringButton}
            onPress={() => navigation.navigate('DashBoard')}
          >
            <Text style={styles.startExploringButtonText}>
              {t('start_exploring')}
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <GridComponent
          data={wishlistItems}
          module="NationalityWidget"
          nationality={null}
          residency={null}
          onCardPress={(item) => {
            // Navigate to CountryScreen for Germany with ISO code DE
            if (item.name.toLowerCase() === 'germany') {
              navigation.navigate('CountryScreen', {
                selectedCountry: {
                  name: item.name,
                  code: 'DE',
                  flag: '',
                  currency: '',
                  continent: '',
                  nationality: '',
                  residency: item.name,
                  popularCities: [],
                  acronyms: [],
                },
              });
            }
          }}
        />
      )}

      <TouchableOpacity
        style={styles.toggleButton}
        onPress={() => {
          if (wishlistItems.length === 0) {
            setWishlistItems(resolvedItems);
          } else {
            setWishlistItems([]);
          }
        }}
      >
        <Text style={styles.toggleButtonText}>
          {wishlistItems.length === 0
            ? 'Show non empty state'
            : 'Show empty state'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default Wishlist;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.white,
    paddingVertical: ScaleFont(10),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: getWishlistHeaderPaddingTop(),
    backgroundColor: 'transparent',
    zIndex: 2, // header on top of shadow
    paddingHorizontal: ScaleFont(20),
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
    height: ScaleFont(120), // adjust height of shadow
    zIndex: 1,
  },
  icon: {
    width: ScaleFont(24),
    height: ScaleFont(24),
    resizeMode: 'contain',
  },
  emptyStateContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: ScaleFont(60),
    paddingHorizontal: ScaleFont(20),
  },
  heartIconContainer: {
    width: ScaleFont(100),
    height: ScaleFont(100),
    borderRadius: ScaleFont(50),
    backgroundColor: AppColors.blue_011,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: ScaleFont(20),
    alignSelf: 'center',
  },
  heartIcon: {
    width: ScaleFont(40),
    height: ScaleFont(40),
    tintColor: AppColors.blue_015,
  },
  emptyTitle: {
    fontSize: ScaleFont(20),
    fontFamily: Fonts.PoppinsSemiBold,
    color: AppColors.blue_003,
    textAlign: 'center',
    marginBottom: ScaleFont(10),
  },
  emptySubtitle: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.blue_003,
    textAlign: 'center',
    marginBottom: ScaleFont(25),
    lineHeight: ScaleFont(20),
  },
  startExploringButton: {
    backgroundColor: AppColors.blue_001,
    paddingVertical: ScaleFont(12),
    borderRadius: ScaleFont(10),
    borderStartEndRadius: ScaleFont(10),
    borderEndEndRadius: ScaleFont(10),
    borderBottomWidth: ScaleFont(6),
    borderBottomColor: AppColors.blue_010,
    alignItems: 'center',
  },
  startExploringButtonText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.white,
  },
  // Toggle Button (for testing - remove in production)
  toggleButton: {
    marginHorizontal: ScaleFont(20),
    marginVertical: ScaleFont(20),
    paddingVertical: ScaleFont(12),
    backgroundColor: AppColors.white_006,
    borderRadius: ScaleFont(8),
    alignItems: 'center',
  },
  toggleButtonText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.blue_015,
  },
});
