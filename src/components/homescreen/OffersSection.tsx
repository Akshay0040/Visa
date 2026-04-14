import React, { useRef, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  View,
  Image,
  Dimensions,
  TouchableOpacity,
  I18nManager,
  ImageSourcePropType,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { Text } from 'react-native-paper';
import LinearGradient from 'react-native-linear-gradient';
import { Fonts } from '../../common/Fonts';
import { ScaleFont } from '../../common/ScaleFonts';
import { useTranslation } from 'react-i18next';
import { AppColors } from '../../common/Colors';
import { Images } from '../../assets/images';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH - ScaleFont(32);
const CARD_HEIGHT = ScaleFont(126);

type Offer = {
  id: string;
  title: string;
  subtitle: string;
  image: ImageSourcePropType;
};

// Mock data — will be replaced with Strapi CMS data
const mockOffers: Offer[] = [
  {
    id: '1',
    title: 'UAE Family Bundle',
    subtitle: 'Based on your nationality',
    image: Images.sampleCountryImgIcon,
  },
  {
    id: '2',
    title: 'Schengen Special',
    subtitle: 'Limited time offer',
    image: Images.gradientBackgroundIcon,
  },
];

const OffersSection: React.FC = () => {
  const { t } = useTranslation();
  const isRTL = I18nManager.isRTL;
  const [activeIndex, setActiveIndex] = useState(0);
  const listRef = useRef<FlatList<Offer>>(null);

  const handleMomentumEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / (CARD_WIDTH + ScaleFont(12)));
    setActiveIndex(index);
  };

  const renderCard = ({ item }: { item: Offer }) => (
    <TouchableOpacity activeOpacity={0.9} style={styles.card}>
      <Image source={item.image} style={styles.cardImage} resizeMode="cover" />
      <LinearGradient
        colors={[AppColors.black_049, AppColors.black_067]}
        style={styles.cardGradient}
      >
        <Text style={styles.cardTitle}>{item.title}</Text>
        <Text style={styles.cardSubtitle}>{item.subtitle}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>{t('offers')}</Text>
      <FlatList
        ref={listRef}
        data={mockOffers}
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
      {mockOffers.length > 1 && (
        <View style={styles.indicators}>
          {mockOffers.map((_, i) => (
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
    color: AppColors.black,
    marginBottom: ScaleFont(12),
    paddingHorizontal: ScaleFont(16),
  },
  listContent: {
    paddingHorizontal: ScaleFont(16),
  },
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: ScaleFont(20),
    overflow: 'hidden',
    marginRight: ScaleFont(12),
  },
  cardImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  cardGradient: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: ScaleFont(16),
  },
  cardTitle: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(18),
    color: AppColors.white,
  },
  cardSubtitle: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: AppColors.white,
    opacity: 0.9,
  },
  indicators: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: ScaleFont(10),
  },
  dot: {
    width: ScaleFont(6),
    height: ScaleFont(6),
    borderRadius: ScaleFont(3),
    marginHorizontal: ScaleFont(3),
  },
  dotActive: {
    backgroundColor: AppColors.blue_034,
  },
  dotInactive: {
    backgroundColor: AppColors.white_008,
  },
});

export default OffersSection;
