import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Linking,
  StyleSheet,
  Image,
  Animated,
  I18nManager,
  AppState,
  Platform,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import ApiService from '../../services/ApiService';
import CompanyHighlightSkeleton from '../skeletons/CompanyHighlightSkeleton';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTranslation } from 'react-i18next';
import { Images } from '../../assets/images';
import { AppColors } from '../../common/Colors';
import { trackEvent } from '../../analytics/tracker';
import { EventConstants } from '../../common/EventsConstant';

const FALLBACK_BRANDING_DATA = {
  mainBranding: 'Why book with Musafir?',
  trustBanner: 'Trusted visa assistance from eligibility to approval',
  valuePropositions: [
    {
      icon: Images.trustIcon,
      title: 'Expert support',
      description: 'Get guided at every step of your visa application.',
    },
    {
      icon: Images.securityIcon,
      title: 'Secure documents',
      description: 'Your documents are handled with bank-grade care.',
    },
    {
      icon: Images.liveChatIcon,
      title: 'Help when needed',
      description: 'Reach support if you need help completing your journey.',
    },
  ],
  contactIcons: [],
};

const imageSource = (source: any) =>
  typeof source === 'string' ? { uri: source } : source;

const CARD_WIDTH = ScaleFont(180);
const CARD_SPACING = ScaleFont(16);
const CARD_STRIDE = CARD_WIDTH + CARD_SPACING;
const AUTO_SCROLL_MS = 2500;

const CompanyHighlight = () => {
  const [brandingData, setBrandingData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const cardIndexRef = useRef(0);
  const carouselTranslateX = useRef(new Animated.Value(0)).current;
  const { t, i18n } = useTranslation();

  const fetchCompanyHighlight = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get current API language from AsyncStorage
      const apiLanguage = await AsyncStorage.getItem('apiLanguage') || 'en-US';
      const response = await ApiService.request<any>(
        'v1/visa/meta/companyhighlights',
        {},
        'GET',
      );

      if (
        response?.context?.statusCode === 200 &&
        response?.response?.length
      ) {
        const aboutUs = response.response[0]?.aboutUs?.contents;
        // Use the current API language, fallback to 'en-US' if not available
        const localized = aboutUs?.localized?.[apiLanguage] || aboutUs?.localized?.['en-US'] || {};

        const formattedData = {
          mainBranding: localized?.header || '',
          trustBanner: localized?.subHeader || '',
          valuePropositions: localized?.cards || [],
          contactIcons: aboutUs?.contactUs || [],
        };

        setBrandingData(formattedData);
      } else {
        setBrandingData(FALLBACK_BRANDING_DATA);
      }
    } catch (err: any) {
      setBrandingData(FALLBACK_BRANDING_DATA);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanyHighlight();
  }, []);

  useEffect(() => {
    const cardCount = brandingData?.valuePropositions?.length || 0;
    if (cardCount < 2) return;

    cardIndexRef.current = 0;
    carouselTranslateX.setValue(0);
    const timer = setInterval(() => {
      const nextIndex = (cardIndexRef.current + 1) % cardCount;
      cardIndexRef.current = nextIndex;
      Animated.timing(carouselTranslateX, {
        toValue: -nextIndex * CARD_STRIDE,
        duration: 450,
        useNativeDriver: true,
      }).start();
    }, AUTO_SCROLL_MS);

    return () => clearInterval(timer);
  }, [brandingData?.valuePropositions?.length, carouselTranslateX]);

  // Refetch data when language changes
  useEffect(() => {
    // Listen for app state changes (when app comes back from restart after language change)
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active') {
        fetchCompanyHighlight();
      }
    });

    return () => {
      subscription?.remove();
    };
  }, [i18n.language]);

  const handleContactPress = async (iconName: string, value: string) => {
    const params = {
      type: iconName.includes('whatsapp') ? 'whatsapp' : iconName.includes('phone') ? 'phone' : iconName.includes('email') ? 'email' : null,
      entry_method: 'destination',
      sku_id: 'Test',
      destination: 'Test'
    };
    await trackEvent(EventConstants.VISA_SUPPORT_CONTACT_CLICK, params);
    if (iconName.includes('whatsapp')) {
      // Format phone number for WhatsApp (remove any non-digit characters except +)
      const phoneNumber = value.replace(/[^\d+]/g, '');
      Linking.openURL(`https://wa.me/${phoneNumber}`);
    } else if (iconName.includes('phone')) {
      // Format phone number for tel: (remove any non-digit characters except +)
      const phoneNumber = value.replace(/[^\d+]/g, '');
      Linking.openURL(`tel:${phoneNumber}`);
    } else if (iconName.includes('email') || iconName.includes('gmail')) {
      Linking.openURL(`mailto:${value}`);
    }
  };

  if (loading) {
    return <CompanyHighlightSkeleton />;
  }

  if (error || !brandingData) return null;

  const isRTL = I18nManager.isRTL;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[AppColors.green_004, AppColors.blue_016, AppColors.blue_017, AppColors.blue_018]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradientContainer}
      >
        {/* Header */}
        <View style={styles.brandingSection}>
          <Text style={styles.mainBrandingText}>
            {brandingData.mainBranding}
          </Text>
        </View>

        {/* Value Propositions */}
        <View
          style={[
            styles.carouselViewport,
            { marginTop: ScaleFont(60) },
            isRTL && styles.scrollViewRTL
          ]}
        >
          <Animated.View
            style={[
              styles.carouselTrack,
              isRTL && styles.carouselTrackRTL,
              { transform: [{ translateX: carouselTranslateX }] },
            ]}
          >
            {brandingData.valuePropositions.map((item: any, index: number) => (
              <View style={[
                styles.valueCard,
                isRTL && styles.valueCardRTL
              ]} key={`${item.title || 'value'}-${index}`}>
                <View style={styles.cardImageContainer}>
                  <Image
                    source={imageSource(item.icon)}
                    style={styles.cardImage}
                  />
                </View>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.cardDescription}>{item.description}</Text>
              </View>
            ))}
          </Animated.View>
        </View>

        {/* Contact Buttons */}
        <View style={styles.communicationButtons}>
          {brandingData.contactIcons.map((item: any, index: number) => (
            <TouchableOpacity
              key={index}
              onPress={() => handleContactPress(item.icon, item.value)}
              style={styles.iconButton}
              activeOpacity={0.7}
            >
              <Image
                source={imageSource(item.icon)}
                style={styles.starIcon}
                resizeMode="contain"
              />
            </TouchableOpacity>
          ))}
        </View>
      </LinearGradient>

      {/* Trust Banner */}
      <View style={styles.trustBannerContainer}>
        <View style={styles.trustBanner}>
          <Image
            source={Images.yellowStarIcon}
            style={styles.starIcon}
          />
          <Text style={styles.trustBannerText}>{brandingData.trustBanner}</Text>
          <Image
            source={Images.yellowStarIcon}
            style={styles.starIcon}
          />
        </View>
      </View>

      {/* Polygon Decorations */}
      <Image
        source={Images.polygon1Icon}
        style={isRTL ? styles.rightPolygon : styles.leftPolygon}
      />
      <Image
        source={Images.polygon2Icon}
        style={isRTL ? styles.leftPolygon : styles.rightPolygon}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignSelf: 'center',
    paddingHorizontal: ScaleFont(28),
    paddingVertical: ScaleFont(10),
    marginVertical: ScaleFont(10),
  },
  gradientContainer: {
    borderRadius: ScaleFont(24),
    overflow: 'hidden',
    borderWidth: ScaleFont(1),
    borderColor: AppColors.blue_007,
  },
  brandingSection: {
    paddingHorizontal: ScaleFont(24),
    alignItems: 'center',
    paddingTop: ScaleFont(20),
  },
  mainBrandingText: {
    fontSize: ScaleFont(16),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.blue_003,
    marginBottom: ScaleFont(16),
    textAlign: 'center',
  },
  trustBannerContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    // bottom: ScaleFont(280),
    top: ScaleFont(65),
    alignItems: 'center',
    zIndex: 5,
  },
  trustBanner: {
    backgroundColor: AppColors.blue_042,
    paddingHorizontal: ScaleFont(85),
    paddingVertical: ScaleFont(6),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomLeftRadius: ScaleFont(10),
    borderBottomRightRadius: ScaleFont(10),
    width: ScaleFont(350),


  },
  leftPolygon: {
    position: 'absolute',
    left: ScaleFont(12),
    // bottom: ScaleFont(320),
    top: ScaleFont(52),
    width: ScaleFont(20),
    height: ScaleFont(20),
    resizeMode: 'contain',
  },
  rightPolygon: {
    position: 'absolute',
    right: ScaleFont(12),
    // bottom: ScaleFont(320),
    top: ScaleFont(52),
    width: ScaleFont(20),
    height: ScaleFont(20),
    resizeMode: 'contain',
  },
  starIcon: {
    width: ScaleFont(18),
    height: ScaleFont(18),
    resizeMode: 'contain',
  },
  trustBannerText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    fontWeight: '400',
    color: AppColors.blue_003,
    textAlign: 'center',
    paddingHorizontal: 0,
    lineHeight: ScaleFont(18),
  },
  carouselViewport: {
    paddingLeft: 16,
    marginBottom: 24,
    overflow: 'hidden',
  },
  scrollViewRTL: {
    paddingLeft: 0,
    paddingRight: 16,
  },
  carouselTrack: {
    flexDirection: 'row',
  },
  carouselTrackRTL: {
    flexDirection: 'row-reverse',
  },
  valueCard: {
    backgroundColor: AppColors.white,
    borderRadius: ScaleFont(6),
    padding: ScaleFont(10),
    width: CARD_WIDTH,
    // height: ScaleFont(130),
    marginRight: CARD_SPACING,
    alignItems: 'center',
  },
  valueCardRTL: {
    marginRight: 0,
    marginLeft: ScaleFont(16),
  },
  cardImageContainer: {
    backgroundColor: AppColors.white_019,
    width: ScaleFont(40),
    height: ScaleFont(40),
    borderRadius: ScaleFont(30),
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: ScaleFont(10),
    marginTop: Platform.OS === "ios" && !I18nManager.isRTL ? 25 : 0,
  },
  cardImage: {
    width: ScaleFont(40),
    height: ScaleFont(40),
    resizeMode: 'contain',
  },
  cardTitle: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.blue_003,
    marginBottom: ScaleFont(8),
    textAlign: 'center',
  },
  cardDescription: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    fontWeight: '400',
    color: AppColors.blue_003,
    textAlign: 'center',
  },
  communicationButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    paddingHorizontal: ScaleFont(24),
    marginBottom: ScaleFont(5),
    paddingBottom: ScaleFont(20),
    marginTop: I18nManager.isRTL ? Platform.OS === "ios" ? ScaleFont(25) : ScaleFont(15) : 0
  },
  iconButton: {
    backgroundColor: AppColors.green_006,
    borderRadius: ScaleFont(6),
    padding: ScaleFont(10),
    width: ScaleFont(40),
    height: ScaleFont(40),
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.red,
  },
});

export default CompanyHighlight;
