import React, { useRef, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  View,
  Image,
  Dimensions,
  TouchableOpacity,
  I18nManager,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { Text } from 'react-native-paper';
import { Fonts } from '../../common/Fonts';
import { ScaleFont } from '../../common/ScaleFonts';
import { AppColors } from '../../common/Colors';
import { getB2CConfig } from '../../services/b2cConfig';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = Math.min(ScaleFont(315), SCREEN_WIDTH - ScaleFont(32));
const CARD_HEIGHT = CARD_WIDTH * (838 / 1879);
const OFFER_DOT_COUNT = 3;

type Offer = {
  id: string;
  alt: string;
  imagePath: string;
};

const offerSlides: Offer[] = [
  {
    id: '1',
    alt: 'UAE family bundle offer',
    imagePath: 'images/offers/mock-offer-1.png',
  },
  {
    id: '2',
    alt: 'Schengen saver offer',
    imagePath: 'images/offers/mock-offer-2.png',
  },
  {
    id: '3',
    alt: 'Express visa days offer',
    imagePath: 'images/offers/mock-offer-3.png',
  },
  {
    id: '4',
    alt: 'Travel visa discount offer',
    imagePath: 'images/rectangle-22514.png',
  },
];

const offerImageUri = (path: string) => {
  const baseUrl = getB2CConfig().assetBaseUrl;
  if (!baseUrl) return '';
  return `${baseUrl}${path.replace(/^\/+/, '')}`;
};

const OffersSection: React.FC = () => {
  const isRTL = I18nManager.isRTL;
  const [activeIndex, setActiveIndex] = useState(0);
  const listRef = useRef<FlatList<Offer>>(null);
  const indicators = offerSlides.slice(0, OFFER_DOT_COUNT);

  const handleMomentumEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / (CARD_WIDTH + ScaleFont(12)));
    setActiveIndex(index);
  };

  const renderCard = ({ item }: { item: Offer }) => (
    <TouchableOpacity activeOpacity={0.9} style={styles.card}>
      <Image
        accessibilityLabel={item.alt}
        source={{ uri: offerImageUri(item.imagePath) }}
        style={styles.cardImage}
        resizeMode="cover"
      />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Offers</Text>
      <FlatList
        ref={listRef}
        data={offerSlides}
        keyExtractor={item => item.id}
        renderItem={renderCard}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={CARD_WIDTH + ScaleFont(12)}
        decelerationRate="fast"
        onMomentumScrollEnd={handleMomentumEnd}
        contentContainerStyle={[
          styles.listContent,
          isRTL && { flexDirection: 'row-reverse' },
        ]}
      />
      {indicators.length > 1 && (
        <View style={styles.indicators}>
          {indicators.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                i === activeIndex ? styles.dotActive : styles.dotInactive,
              ]}
            />
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: AppColors.white,
    paddingVertical: ScaleFont(12),
    marginTop: -ScaleFont(80),
  },
  heading: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(16),
    color: AppColors.blue_004,
    marginBottom: ScaleFont(20),
    paddingHorizontal: (SCREEN_WIDTH - CARD_WIDTH) / 2,
  },
  listContent: {
    paddingHorizontal: (SCREEN_WIDTH - CARD_WIDTH) / 2,
  },
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: ScaleFont(12),
    overflow: 'hidden',
    marginRight: ScaleFont(12),
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  indicators: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: ScaleFont(20),
  },
  dot: {
    width: ScaleFont(6),
    height: ScaleFont(6),
    borderRadius: ScaleFont(3),
    marginHorizontal: ScaleFont(3),
  },
  dotActive: {
    backgroundColor: AppColors.blue_001,
  },
  dotInactive: {
    backgroundColor: AppColors.white_008,
  },
});

export default OffersSection;
