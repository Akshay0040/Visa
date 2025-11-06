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

  // Only apply transforms when RTL is active (Arabic)
  // For Arabic: Prevent RTL layout changes, flip back text/images to keep UI same, only contact icons need special handling
  const isRTL = I18nManager.isRTL;

  return (
    <View style={styles.container}>
      {/* Wrap with transform when RTL to prevent layout changes, then flip back content */}
      {isRTL ? (
        <View style={styles.forceLTRWrapper}>
          <LinearGradient
            colors={['#D6E9ED', '#BADEF4', '#CDD2ED', '#E2E1F0']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.gradientContainer}
          >
            {/* Header */}
            <View style={styles.brandingSection}>
              <View style={styles.textFlipBack}>
                <Text style={styles.mainBrandingText}>
                  {brandingData.mainBranding}
                </Text>
              </View>
            </View>

            {/* Value Propositions */}
            <FlatList
              data={brandingData.valuePropositions}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(_, index) => index.toString()}
              contentContainerStyle={styles.scrollViewContent}
              style={[styles.scrollView, { marginTop: ScaleFont(60) }]}
              inverted={false}
              renderItem={({ item }) => (
                <View style={styles.valueCard}>
                  <View style={styles.cardImageContainer}>
                    <Image
                      source={require('../../assets/stair_step.png')}
                      style={[styles.cardImage, styles.imageFlipBack]}
                    />
                  </View>
                  <View style={styles.textFlipBack}>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                    <Text style={styles.cardDescription}>{item.description}</Text>
                  </View>
                </View>
              )}
            />

            {/* Contact Buttons - Only these icons get flipped back */}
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
                    style={[styles.starIcon, styles.contactIconFlipBack]}
                  />
                </TouchableOpacity>
              ))}
            </View>
          </LinearGradient>

          {/* Trust Banner - Flip container back to maintain same position */}
          <View style={[styles.trustBannerContainer, styles.trustBannerContainerFlipBack]}>
            <View style={styles.trustBanner}>
              <Image
                source={require('../../assets/yellow_star.png')}
                style={[styles.starIcon, styles.imageFlipBack]}
              />
              <View style={styles.textFlipBack}>
                <Text style={styles.trustBannerText}>{brandingData.trustBanner}</Text>
              </View>
              <Image
                source={require('../../assets/yellow_star.png')}
                style={[styles.starIcon, styles.imageFlipBack]}
              />
            </View>
          </View>

          {/* Polygon Decorations - Flip containers back to maintain same position */}
          <View style={styles.polygonContainerFlipBack}>
            <Image
              source={require('../../assets/polygon1.png')}
              style={[styles.leftPolygon, styles.imageFlipBack]}
            />
            <Image
              source={require('../../assets/polygon2.png')}
              style={[styles.rightPolygon, styles.imageFlipBack]}
            />
          </View>
        </View>
      ) : (
        // Original structure for non-RTL languages (English, etc.) - no changes
        <>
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
              contentContainerStyle={styles.scrollViewContent}
              style={[styles.scrollView, { marginTop: ScaleFont(60) }]}
              inverted={false}
              renderItem={({ item }) => (
                <View style={styles.valueCard}>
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
            style={styles.leftPolygon}
          />
          <Image
            source={require('../../assets/polygon2.png')}
            style={styles.rightPolygon}
          />
        </>
      )}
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
  forceLTRWrapper: {
    transform: [{ scaleX: -1 }],
  },
  textFlipBack: {
    transform: [{ scaleX: -1 }],
  },
  imageFlipBack: {
    transform: [{ scaleX: -1 }],
  },
  contactIconFlipBack: {
    transform: [{ scaleX: -1 }],
  },
  gradientContainer: {
    borderRadius: ScaleFont(24),
    overflow: 'hidden',
    // paddingVertical: ScaleFont(20),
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
    bottom: ScaleFont(300), // 220 + 60 to compensate for the 60px margin added to cards
    alignItems: 'center',
    zIndex: 5,
  },
  trustBannerContainerFlipBack: {
    transform: [{ scaleX: -1 }],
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
  leftTriangle: {
    width: ScaleFont(20),
    height: ScaleFont(30),
    resizeMode: 'contain',
    marginRight: ScaleFont(5),
  },
  rightTriangle: {
    width: ScaleFont(20),
    height: ScaleFont(30),
    resizeMode: 'contain',
    marginLeft: ScaleFont(5),
  },
  polygonContainerFlipBack: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    transform: [{ scaleX: -1 }],
  },
  leftPolygon: {
    position: 'absolute',
    left: ScaleFont(12),
    bottom: ScaleFont(340), // Position above the banner
    width: ScaleFont(20),
    height: ScaleFont(20),
    resizeMode: 'contain',
  },
  rightPolygon: {
    position: 'absolute',
    right: ScaleFont(12),
    bottom: ScaleFont(340), // Position above the banner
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
    // flexShrink: 1, // ensure text doesn't push stars away
  },
  scrollView: {
    paddingLeft: 16,
    marginBottom: 24,
  },
  scrollViewContent: {
    paddingRight: 16,
  },
  valueCard: {
    backgroundColor: '#fff',
    borderRadius: ScaleFont(6),
    padding: ScaleFont(10),
    width: ScaleFont(200),
    marginRight: ScaleFont(16),
    alignItems: 'center',
  },
  cardImageContainer: {
    backgroundColor: '#f2f4f899',
    width: ScaleFont(60), // total width
    height: ScaleFont(60), // total height
    borderRadius: ScaleFont(30), // half of width/height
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
