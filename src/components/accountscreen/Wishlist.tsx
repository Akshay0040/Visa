import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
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
import DestinationCard from '../searchResultsScreen/DestinationCard';

const mockWishlist = [
  {
    id: '1',
    image: 'https://example.com/paris.jpg',
    name: 'Paris, France',
    price: '₹45,999',
    time: '5',
    module: 'visa',
  },
  {
    id: '2',
    image: 'https://example.com/tokyo.jpg',
    name: 'Tokyo, Japan',
    price: '₹62,500',
    time: '7',
    module: 'visa',
  },
  {
    id: '3',
    image: 'https://example.com/dubai.jpg',
    name: 'Dubai, UAE',
    price: '₹38,200',
    time: '3',
    module: 'visa',
    isEarliest: true,
  },
];

const Wishlist = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const [wishlistItems, setWishlistItems] = useState<any[]>([]); // start empty
  // OR set to mockWishlist to test filled state:
  //   const [wishlistItems, setWishlistItems] = useState(mockWishlist);

  return (
    <View style={styles.container}>
      {/* 🔵 ADD TOP SHADOW HERE */}
      <LinearGradient
        colors={['#E6F2FF', 'rgba(230,242,255,0.6)', 'rgba(230,242,255,0)']}
        style={styles.topShadow}
      />
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Image
            source={require('../../assets/arrow_left.png')}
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
              source={require('../../assets/heart_icon.png')}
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
          <TouchableOpacity style={styles.startExploringButton}>
            <Text style={styles.startExploringButtonText}>
              {t('start_exploring')}
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.cardsContainer}>
            {wishlistItems.map(item => (
              <DestinationCard
                key={item.id}
                image={item.image}
                name={item.name}
                price={item.price}
                time={item.time}
                width={ScaleFont(165)}
                module={item.module}
                isEarliest={item.isEarliest}
              />
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  );
};

export default Wishlist;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: ScaleFont(28),
    paddingVertical: ScaleFont(10),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? ScaleFont(60) : ScaleFont(40),
    paddingBottom: ScaleFont(16),
    backgroundColor: 'transparent',
    zIndex: 2, // header on top of shadow
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: ScaleFont(16),
    textAlign: 'center',
    fontFamily: Fonts.PoppinsMedium,
    color: '#00366B',
  },
  scrollView: {
    flex: 1,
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
  },
  heartIconContainer: {
    width: ScaleFont(100),
    height: ScaleFont(100),
    borderRadius: ScaleFont(50),
    backgroundColor: '#EBF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: ScaleFont(20),
    alignSelf: 'center',
  },
  heartIcon: {
    width: ScaleFont(32),
    height: ScaleFont(32),
    tintColor: '#0080FF',
  },
  emptyTitle: {
    fontSize: ScaleFont(20),
    fontFamily: Fonts.PoppinsSemiBold,
    color: '#00366B',
    textAlign: 'center',
    marginBottom: ScaleFont(10),
  },
  emptySubtitle: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: '#00366B',
    textAlign: 'center',
    marginBottom: ScaleFont(30),
    lineHeight: ScaleFont(20),
  },
  startExploringButton: {
    backgroundColor: '#0087FA',
    paddingHorizontal: ScaleFont(32),
    paddingVertical: ScaleFont(12),
    borderRadius: ScaleFont(10),
    borderStartEndRadius: ScaleFont(10),
    borderEndEndRadius: ScaleFont(10),
    borderBottomWidth: ScaleFont(6),
    borderBottomColor: '#0868cfff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  startExploringButtonText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: '#FFFFFF',
  },
  cardsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingBottom: ScaleFont(30),
  },
});
