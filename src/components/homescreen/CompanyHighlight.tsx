import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Linking,
  StyleSheet,
  Image,
  FlatList,
  I18nManager,
  AppState,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import ApiService from '../../services/ApiService'; // 👈 adjust path if needed
import CompanyHighlightSkeleton from '../skeletons/CompanyHighlightSkeleton';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTranslation } from 'react-i18next';

const CompanyHighlight = () => {
  const [brandingData, setBrandingData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { i18n } = useTranslation();

  const fetchCompanyHighlight = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Get current API language from AsyncStorage
      const apiLanguage = await AsyncStorage.getItem('apiLanguage') || 'en-US';
      
      console.log('🌐 Fetching company highlight with language:', apiLanguage);
      
      const response = await ApiService.request<any>(
        'countries/companyhighlights?EntityId=68df7149872198361965b962',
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
        setError('No company highlight data found');
      }
    } catch (err: any) {
      console.error('❌ API Fetch Error:', err);
      setError('Failed to load company highlight');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanyHighlight();
  }, []);

  // Refetch data when language changes
  useEffect(() => {
    const handleLanguageChange = () => {
      fetchCompanyHighlight();
    };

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

  const handleContactPress = (iconName: string) => {
    if (iconName.includes('whatsapp')) {
      Linking.openURL('https://wa.me/1234567890');
    } else if (iconName.includes('phone')) {
      Linking.openURL('tel:+1234567890');
    } else if (iconName.includes('email')) {
      Linking.openURL('mailto:support@visaservice.com');
    }
  };

  if (loading) {
    return <CompanyHighlightSkeleton />;
  }

  if (error || !brandingData) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.errorText}>{error || 'No data found'}</Text>
      </View>
    );
  }

  const isRTL = I18nManager.isRTL;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#D6E9ED', '#BADEF4', '#CDD2ED', '#E2E1F0']}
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
        <FlatList
          data={brandingData.valuePropositions}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(_, index) => index.toString()}
          contentContainerStyle={[
            styles.scrollViewContent,
            isRTL && styles.scrollViewContentRTL
          ]}
          style={[
            styles.scrollView,
            { marginTop: ScaleFont(60) },
            isRTL && styles.scrollViewRTL
          ]}
          inverted={false}
          renderItem={({ item }) => (
            <View style={[
              styles.valueCard,
              isRTL && styles.valueCardRTL
            ]}>
              <View style={styles.cardImageContainer}>
                <Image
                  source={require('../../assets/stair_step.png')}
                  style={styles.cardImage}
                />
              </View>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardDescription}>{item.description}</Text>
            </View>
          )}
        />

        {/* Contact Buttons */}
        <View style={styles.communicationButtons}>
          {brandingData.contactIcons.map((item: any, index: number) => (
            <TouchableOpacity
              key={index}
              onPress={() => handleContactPress(item.icon)}
              style={styles.iconButton}
              activeOpacity={0.7}
            >
              <Image
                source={
                  item.icon.includes('whatsapp')
                    ? require('../../assets/whatsapp.png')
                    : item.icon.includes('phone')
                    ? require('../../assets/phone.png')
                    : require('../../assets/email.png')
                }
                style={styles.starIcon}
              />
            </TouchableOpacity>
          ))}
        </View>
      </LinearGradient>

      {/* Trust Banner */}
      <View style={styles.trustBannerContainer}>
        <View style={styles.trustBanner}>
          <Image
            source={require('../../assets/yellow_star.png')}
            style={styles.starIcon}
          />
          <Text style={styles.trustBannerText}>{brandingData.trustBanner}</Text>
          <Image
            source={require('../../assets/yellow_star.png')}
            style={styles.starIcon}
          />
        </View>
      </View>

      {/* Polygon Decorations */}
      <Image
        source={require('../../assets/polygon1.png')}
        style={isRTL ? styles.rightPolygon : styles.leftPolygon}
      />
      <Image
        source={require('../../assets/polygon2.png')}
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
    borderColor: '#F2F2F8',
  },
  brandingSection: {
    paddingHorizontal: ScaleFont(24),
    alignItems: 'center',
    paddingTop: ScaleFont(20),
  },
  mainBrandingText: {
    fontSize: ScaleFont(16),
    fontFamily: Fonts.PoppinsMedium,
    color: '#00366B',
    marginBottom: ScaleFont(16),
    textAlign: 'center',
  },
  trustBannerContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: ScaleFont(300),
    alignItems: 'center',
    zIndex: 5,
  },
  trustBanner: {
    backgroundColor: '#E3E3FF',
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
    bottom: ScaleFont(340),
    width: ScaleFont(20),
    height: ScaleFont(20),
    resizeMode: 'contain',
  },
  rightPolygon: {
    position: 'absolute',
    right: ScaleFont(12),
    bottom: ScaleFont(340),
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
    color: '#00366B',
    textAlign: 'center',
    paddingHorizontal: 0,
    lineHeight: ScaleFont(18),
  },
  scrollView: {
    paddingLeft: 16,
    marginBottom: 24,
  },
  scrollViewRTL: {
    paddingLeft: 0,
    paddingRight: 16,
  },
  scrollViewContent: {
    paddingRight: 16,
  },
  scrollViewContentRTL: {
    paddingLeft: 16,
    paddingRight: 0,
  },
  valueCard: {
    backgroundColor: '#fff',
    borderRadius: ScaleFont(6),
    padding: ScaleFont(10),
    width: ScaleFont(200),
    marginRight: ScaleFont(16),
    alignItems: 'center',
  },
  valueCardRTL: {
    marginRight: 0,
    marginLeft: ScaleFont(16),
  },
  cardImageContainer: {
    backgroundColor: '#f2f4f899',
    width: ScaleFont(60),
    height: ScaleFont(60),
    borderRadius: ScaleFont(30),
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: ScaleFont(10),
  },
  cardImage: {
    width: ScaleFont(30),
    height: ScaleFont(30),
    resizeMode: 'contain',
  },
  cardTitle: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
    color: '#00366B',
    marginBottom: ScaleFont(8),
    textAlign: 'center',
  },
  cardDescription: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: '#00366B',
    textAlign: 'center',
    lineHeight: ScaleFont(20),
  },
  communicationButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    paddingHorizontal: ScaleFont(24),
    marginBottom: ScaleFont(5),
    paddingBottom: ScaleFont(20),
  },
  iconButton: {
    backgroundColor: '#F0FFF1',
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
    color: 'red',
  },
});

export default CompanyHighlight;
