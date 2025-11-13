
import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Dimensions,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Animated,
  Platform,
  Image,
  I18nManager,
} from 'react-native';
import CountryHeader from '../components/countryscreen/CountryHeader';
import VisaInfoCard from '../components/countryscreen/VisaInfoCard';
import DocumentsRequiredCard from '../components/countryscreen/DocumentsRequiredCard';
import SecurityNote from '../components/countryscreen/SecurityNote';
import { ScaleFont } from '../common/ScaleFonts';
import { Fonts } from '../common/Fonts';
import FaqSection from '../components/homescreen/FaqSection';
import { fetchVisaInfo, VisaInfo } from '../services/visaInfoService';
import StickyApplyNowBar from '../components/homescreen/StickyApplyNowBar';
import HowToGetVisaSection from '../components/homescreen/HowToGetVisaSection';
import WhatWillYouGetSection from '../components/homescreen/WhatWillYouGetSection';
import CompanyHighlight from '../components/homescreen/CompanyHighlight';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigations/AppNavigator';
import ApiService from '../services/ApiService';
import FaqSectionCountry from '../components/countryscreen/FaqSectionCountry';
import VisaInfoCardSkeleton from '../components/skeletons/VisaInfoCardSkeleton';
import CountryHeaderSkeleton from '../components/skeletons/CountryHeaderSkeleton';
import CommonToast from '../common/CommonToast'

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');

const CountryScreen: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [data, setData] = useState<VisaInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [showTabs, setShowTabs] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [showHeaderTitle, setShowHeaderTitle] = useState(false);
  const route = useRoute();
  const { selectedCountry }: any = route.params || {};
  const scrollViewRef = useRef<ScrollView>(null);
  const tabScrollViewRef = useRef<ScrollView>(null); // 👈 Add ref for tab ScrollView
  const sectionYPositions = useRef<Record<string, number>>({});
  const sectionHeights = useRef<Record<string, number>>({});
  const [showSubHeaderTitle, setShowSubHeaderTitle] = useState(false);
  const subHeaderHeightRef = useRef<number>(0);
  const tabsHeightRef = useRef<number>(ScaleFont(50));
  const lastScrollY = useRef<number>(0);
  const tabWidthsRef = useRef<number[]>([]); // 👈 Store actual tab widths
  const [headerData, setHeaderData] = useState<any>(null);
  const [headerLoading, setHeaderLoading] = useState(true);
  const [visaSKUCode, setVisaSKUCode] = useState("");
  const [hideChatbotLauncher, setHideChatbotLauncher] = useState(false);
  const [visaInfo, setVisaInfo] = useState({
    price: '',
    visaType: '',
    getDate: '',
    validity: '',
  });
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const handleToastHide = () => {
    setToastVisible(false);
  };

  const SECTIONS = [
    { key: 'about', label: t('about_visa') },
    { key: 'documents', label: t('documents') },
    { key: 'howToGet', label: `${t('how_to_get')} ${t('small_visa')}?` },
    { key: 'companyHighlights', label: t('why_us') },
    { key: 'sampleVisa', label: t('sample_visa') },
    { key: 'faq', label: t('faqs') },
  ];

  const scrollY = useRef(new Animated.Value(0)).current;

  const borderRadius = scrollY.interpolate({
    inputRange: [0, 300],
    outputRange: [30, 0],
    extrapolate: 'clamp',
  });

  // 👇 Function to auto-scroll tabs horizontally
  const scrollTabIntoView = (index: number) => {
    if (tabScrollViewRef.current && tabWidthsRef.current.length > 0) {
      // Calculate position based on actual tab widths
      let scrollPosition = 0;
      for (let i = 0; i < index; i++) {
        scrollPosition += (tabWidthsRef.current[i] || ScaleFont(100)) + ScaleFont(8);
      }

      // Center the active tab
      const centerOffset = (SCREEN_WIDTH / 2) - ((tabWidthsRef.current[index] || ScaleFont(100)) / 2);
      scrollPosition = Math.max(0, scrollPosition - centerOffset + ScaleFont(14)); // +14 for left padding

      tabScrollViewRef.current.scrollTo({
        x: scrollPosition,
        animated: true,
      });
    }
  };

  useEffect(() => {
    let mounted = true;

    const fetchData = async () => {
      try {
        const url = `v1/destination/GetHeaderSection?isoCode2=${selectedCountry.code}&entityId=68df7149872198361965b962`;
        const res: any = await ApiService.request(url, '', 'GET');

        if (mounted && res?.Context?.StatusCode === 200) {
          if (res?.Response?.VisaSkuDetail?.length > 0) {
            const skuCode = res.Response.VisaSkuDetail[0].VisaSKU_Code;
            const visaUrl = `v1/sku/visaselectionbycode?skucode=${skuCode}`;
            const visaDetails: any = await ApiService.request(visaUrl, '', 'GET');

            if (visaDetails?.context?.statusCode === 200 && visaDetails?.response?.length > 0) {
              // Find the first item where isPrimary is true, fallback to first item if none
              const detail = visaDetails.response.find(item => item.isPrimary) || visaDetails.response[0];

              const formattedVisa = {
                price: `₹${detail.skuPricing}`,
                visaType: `${detail.purposeCode} • ${detail.stayDuration} • ${detail.entryType}`,
                getDate: `${t('get_date')} ${new Date(detail.deliveryDate).toLocaleDateString(i18n.language === 'ar' ? 'ar-EG' : 'en-GB', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })}`,
                validity: `${detail.validity}`,
                stayValidity: detail.stayWindow ?? '',
                isPrimary: detail.isPrimary
              };

              setVisaInfo(formattedVisa);
            }

          }

          setHeaderData(res.Response.CountryDetails);
        }
      } catch (error) {
        console.error('Error fetching visa info:', error);
      } finally {
        if (mounted) {
          setLoading(false);
          setHeaderLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      mounted = false;
    };
  }, [selectedCountry?.code, selectedCountry?.entityId]);

  const handleSectionLayout = (key: string) => (event: any) => {
    const { y, height } = event.nativeEvent.layout;
    sectionYPositions.current[key] = y;
    sectionHeights.current[key] = height;
  };

  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
    {
      useNativeDriver: true,
      listener: (event: any) => {
        const scrollYValue = event.nativeEvent.contentOffset.y;

        if (!showTabs && scrollYValue > 250) {
          setShowTabs(true);
        }

          // 👇 place chatbot visibility logic **here** (inside listener)
      const sampleVisaY = sectionYPositions.current['sampleVisa'];
      const sampleVisaHeight = sectionHeights.current['sampleVisa'] || 0;

      if (sampleVisaY !== undefined) {
        const sectionTop = sampleVisaY - 150; // buffer
        const sectionBottom = sampleVisaY + sampleVisaHeight + 150;

        if (scrollYValue >= sectionTop && scrollYValue <= sectionBottom) {
          if (!hideChatbotLauncher) setHideChatbotLauncher(true);
        } else {
          if (hideChatbotLauncher) setHideChatbotLauncher(false);
        }
      }

        if (showTabs && scrollYValue <= 50) {
          setShowTabs(false);
          setActiveTab(0);
          return;
        }

        setShowHeaderTitle(scrollYValue > 150);

        const headerHeight = Platform.OS === 'android' ? ScaleFont(359) : ScaleFont(380);
        const showThreshold = headerHeight * 0.7;
        const hideThresholdUp = headerHeight * 0.5;
        const hideThresholdDown = headerHeight * 2.5;

        const isScrollingDown = scrollYValue > lastScrollY.current;

        if (showSubHeaderTitle) {
          if (scrollYValue <= hideThresholdUp || scrollYValue >= hideThresholdDown) {
            setShowSubHeaderTitle(false);
          }
        } else {
          if (scrollYValue >= showThreshold && scrollYValue < hideThresholdDown) {
            setShowSubHeaderTitle(true);
          }
        }

        const isScrollingUp = scrollYValue < lastScrollY.current;
        lastScrollY.current = scrollYValue;

        if (showTabs) {
          let activeIndex = 0;
          let bestMatch = { index: 0, distance: Infinity };

          const viewportThreshold = 150;
          const { contentSize, layoutMeasurement } = event.nativeEvent;
          const isNearBottom = contentSize.height - layoutMeasurement.height - scrollYValue < 100;

          // Check if we're at or near the bottom - automatically select FAQ (last section)
          if (isNearBottom) {
            const lastSectionIndex = SECTIONS.length - 1;
            const lastSectionKey = SECTIONS[lastSectionIndex].key;
            const lastSectionY = sectionYPositions.current[lastSectionKey];

            if (lastSectionY !== undefined && lastSectionY !== null && lastSectionY > 0) {
              activeIndex = lastSectionIndex;
            }
          } else {
            // Normal section detection logic
            for (let i = 0; i < SECTIONS.length; i++) {
              const key = SECTIONS[i].key;
              const y = sectionYPositions.current[key];
              const h = sectionHeights.current[key] || 0;

              if (y !== undefined && y !== null && y > 0) {
                const sectionTop = y;
                const sectionBottom = y + h;

                // For the last section (FAQ), use a more lenient check when near bottom
                const isLastSection = i === SECTIONS.length - 1;
                const threshold = isLastSection ? viewportThreshold + 200 : viewportThreshold;

                if (scrollYValue >= sectionTop - threshold && scrollYValue < sectionBottom + threshold) {
                  const distance = Math.abs(scrollYValue - sectionTop);

                  if (distance < bestMatch.distance) {
                    bestMatch = { index: i, distance };
                  }

                  if (scrollYValue >= sectionTop - 50) {
                    activeIndex = i;
                  }
                }
              }
            }

            if (bestMatch.distance < Infinity) {
              if (isScrollingUp) {
                const bestY = sectionYPositions.current[SECTIONS[bestMatch.index].key];
                if (bestY !== undefined && scrollYValue >= bestY - viewportThreshold) {
                  activeIndex = bestMatch.index;
                }
              } else {
                activeIndex = bestMatch.index;
              }
            }

            if (bestMatch.distance === Infinity) {
              for (let i = SECTIONS.length - 1; i >= 0; i--) {
                const key = SECTIONS[i].key;
                const y = sectionYPositions.current[key];
                if (y !== undefined && y !== null && y > 0) {
                  // For last section, check if scroll is past its top
                  const isLastSection = i === SECTIONS.length - 1;
                  const threshold = isLastSection ? viewportThreshold + 200 : viewportThreshold;

                  if (scrollYValue >= y - threshold) {
                    activeIndex = i;
                    break;
                  }
                }
              }
            }
          }

          // 👇 Update active tab and auto-scroll
          setActiveTab(prevActiveTab => {
            if (prevActiveTab !== activeIndex) {
              scrollTabIntoView(activeIndex); // 👈 Auto-scroll tabs
              return activeIndex;
            }
            return prevActiveTab;
          });
        }
      },
    }
  );

  const today = new Date();
  const dateString = today.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: '2-digit',
  });
  // const subtitleText = `If applied before ${dateString}, 09:00 pm GST`;
  const subtitleText = t('subtitle', { date: dateString });



  const scrollToSection = (index: number) => {
    const key = SECTIONS[index].key;
    const y = sectionYPositions.current[key];
    if (y !== undefined && y !== null && scrollViewRef.current) {
      let offset = y;
      if (showSubHeaderTitle && showTabs) {
        offset = y - (subHeaderHeightRef.current || ScaleFont(80)) - (tabsHeightRef.current || ScaleFont(50));
      } else if (showTabs) {
        offset = y - (tabsHeightRef.current || ScaleFont(50));
      }
      offset = Math.max(0, offset - 20);

      scrollViewRef.current.scrollTo({ y: offset, animated: true });
      setActiveTab(index);
      scrollTabIntoView(index); // 👈 Auto-scroll tabs when manually clicking
    }
  };

  useEffect(() => {
    let mounted = true;
    fetchVisaInfo().then(res => {
      if (mounted) {
        setData(res);
        setLoading(false);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  if (loading || !data) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0080FF" />
      </View>
    );
  }

  const handleComparePress = () => {
    navigation.navigate("CompareVisaScreen")

  };

  const futureDate = new Date();
  futureDate.setDate(today.getDate() + 3);

  const formattedDate = futureDate.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  // 👇 Render function for tabs to avoid duplication
  const renderTabs = () => (
    <ScrollView
      ref={tabScrollViewRef}
      horizontal
      showsHorizontalScrollIndicator={false}
      bounces={false}
      contentContainerStyle={styles.tabsScrollContent}
    >
      {SECTIONS.map((section, index) => (
        <TouchableOpacity
          key={section.key}
          style={[
            styles.tabItem,
            activeTab === index && styles.activeTabItem,
          ]}
          onPress={() => scrollToSection(index)}
          onLayout={(e) => {
            tabWidthsRef.current[index] = e.nativeEvent.layout.width;
          }}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === index && styles.activeTabText,
            ]}
          >
            {section.label}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  return (
    <View style={styles.container}>
      {/* Fixed Sub-Header Bar */}
      {showSubHeaderTitle && (
        <View
          style={styles.stickySubHeader}
          onLayout={(event) => {
            subHeaderHeightRef.current = event.nativeEvent.layout.height;
          }}
        >
          {/* <CountryHeader
            countryName={selectedCountry?.name || t('country')}
            backgroundImage="https://images.unsplash.com/photo-1505761671935-60b3a7427bad"
            subtitle={subtitleText}
            badgeText={t('visa_badge')}
            bannerText={t('visa_banner')}
            showHeaderTitle={false}
            showSubHeaderTitle={true}
            hideImageBackground={true}
          /> */}
          {!headerLoading ? (
            <CountryHeader
              countryName={headerData?.Name}
              backgroundImage={headerData?.Images?.[0]?.Filename}
              subtitle={subtitleText}
              // badgeText={t('visa_badge') + " " + headerData?.GetVisaDays + t('days')}
              badgeText={t('visa_badge') + " " + headerData?.GetVisaDays + " " + t('days')}
              bannerText={headerData?.Label}
              showHeaderTitle={showHeaderTitle}
              showSubHeaderTitle={true}
              hideImageBackground={showTabs}
              visaProcessed={headerData?.VisaProcessed}
              getVisaDays={headerData?.GetVisaDays}
              appliedBefore={headerData?.appliedBefore}
            />
          ) : (
            <CountryHeaderSkeleton />
          )}

          {/* <CountryHeader
            countryName={headerData?.Name}
            backgroundImage={headerData?.Images?.[0]?.Filename}
            subtitle={subtitleText}
            badgeText={t('visa_badge') + " " + headerData?.GetVisaDays + t('days')}
            bannerText={headerData?.Label}
            showHeaderTitle={showHeaderTitle}
            showSubHeaderTitle={true}
            hideImageBackground={showTabs}
            visaProcessed={headerData?.VisaProcessed}
            getVisaDays={headerData?.GetVisaDays}
            appliedBefore={headerData?.appliedBefore}
          /> */}
        </View>
      )}

      {/* Fixed Tabs */}
      {showSubHeaderTitle && showTabs && (
        <View
          style={[
            styles.stickyTabsContainer,
            { top: subHeaderHeightRef.current || (Platform.OS === 'ios' ? ScaleFont(80) : ScaleFont(60)) }
          ]}
          onLayout={(event) => {
            tabsHeightRef.current = event.nativeEvent.layout.height;
          }}
        >
          {renderTabs()}
        </View>
      )}

      {/* Scrollable Content */}
      <Animated.ScrollView
        ref={scrollViewRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={
          showSubHeaderTitle && showTabs
            ? { ...styles.scrollContent, paddingTop: (subHeaderHeightRef.current || ScaleFont(80)) + tabsHeightRef.current }
            : styles.scrollContent
        }
        onScroll={handleScroll}
        scrollEventThrottle={8}
        stickyHeaderIndices={showTabs && !showSubHeaderTitle ? [1] : []}
      >
        {/* Scrollable Country Header */}
        {/* <CountryHeader
          countryName={selectedCountry?.name || 'Country'}
          backgroundImage="https://images.unsplash.com/photo-1505761671935-60b3a7427bad"
          subtitle={subtitleText}
          badgeText={t('visa_badge')}
          bannerText={t('visa_banner')}
          showHeaderTitle={showHeaderTitle}
          showSubHeaderTitle={false}
          hideImageBackground={showTabs}
        /> */}


        {!headerLoading ? (
          <CountryHeader
            countryName={headerData?.Name}
            backgroundImage={headerData?.Images?.[0]?.Filename}
            subtitle={subtitleText}
            // badgeText={t('visa_badge') + " " + headerData?.GetVisaDays + t('days')}
            badgeText={t('visa_badge') + " " + headerData?.GetVisaDays + " " + t('days')}
            bannerText={headerData?.Label}
            showHeaderTitle={showHeaderTitle}
            showSubHeaderTitle={false}
            hideImageBackground={showTabs}
            visaProcessed={headerData?.VisaProcessed}
            getVisaDays={headerData?.GetVisaDays}
            appliedBefore={headerData?.appliedBefore}
          />
        ) : (
          <CountryHeaderSkeleton />
        )}


        {/* Jump-to Tabs */}
        {showTabs && !showSubHeaderTitle && (
          <View style={styles.tabsContainer}>
            {renderTabs()}
          </View>
        )}

        {/* SECTIONS */}
        <Animated.View
          style={[
            styles.contentSectionsWrapper,
            {
              borderTopLeftRadius: borderRadius,
              borderTopRightRadius: borderRadius,
              backgroundColor: '#fff',
              overflow: 'hidden',
              marginTop: Platform.OS === 'android' ? -ScaleFont(30) : -ScaleFont(30),
              borderTopWidth: 1,
              borderTopColor: '#E5E5E5',
            }
          ]}
        >
          {/* About Visa */}
          <View onLayout={handleSectionLayout('about')}>
            <View style={styles.headerRow}>
              <Text style={styles.aboutText}>{t('about_visa')}</Text>
              <TouchableOpacity onPress={handleComparePress} style={{flexDirection:'row'}}>
                <Image
                  source={require('../assets/compare_icon.png')}
                  // style={styles.icon}
                  style={[styles.icon, I18nManager.isRTL && { transform: [{ scaleX: -1 }] }]}
                />
                <Text style={styles.compareText}>{t('Compare')}</Text>
              </TouchableOpacity>
            </View>
            {/* <VisaInfoCard
              price="₹2100"
              visaType="Tourist e-Visa • 30 days stay • Single entry"
              getDate="Get on 11 Oct 2025"
              validity="Validity: 60 days"
              countryName={selectedCountry?.name || t('country')}
              isoCode2={selectedCountry?.code || ''}
            /> */}
            {visaInfo.price ? (
              <VisaInfoCard
                price={visaInfo.price}
                visaType={visaInfo.visaType}
                getDate={visaInfo.getDate}
                validity={visaInfo.validity}
                stayValidity={visaInfo.stayValidity}
                countryName={selectedCountry?.name || t('country')}
                onVisaUpdate={(updatedVisa) => setVisaInfo(updatedVisa)}
                code={selectedCountry?.code || ''}
                setToastVisible={setToastVisible}
                setToastMessage={setToastMessage}
              />
            ) : (
              <VisaInfoCardSkeleton />
            )}
          </View>

          {/* Documents Required */}
          <View onLayout={handleSectionLayout('documents')}>
            <DocumentsRequiredCard />
          </View>

          <SecurityNote />

          {/* How to Get */}
          <View onLayout={handleSectionLayout('howToGet')}>
            <HowToGetVisaSection
              countryName={selectedCountry?.name || t('country')}
              code={selectedCountry?.code || ''} 
              nationality={selectedCountry?.nationality || t('country')}/>
          </View>

          {/* Company Highlight */}
          <View onLayout={handleSectionLayout('companyHighlights')}>
            <CompanyHighlight />
          </View>

          {/* Sample Visa */}
          <View onLayout={handleSectionLayout('sampleVisa')}>
            <WhatWillYouGetSection
              code={selectedCountry?.code || ''}
            />
          </View>

          {/* FAQs */}
          <View onLayout={handleSectionLayout('faq')}>
            <FaqSectionCountry items={selectedCountry} />
          </View>
        </Animated.View>
      </Animated.ScrollView>

      {/* Sticky Elements */}
      <View style={styles.stickyBarContainer}>
        <StickyApplyNowBar hideChatbotLauncher={hideChatbotLauncher} />
      </View>

      {/* Toast Notification */}
      <CommonToast
        visible={toastVisible}
        message={toastMessage}
        onHide={handleToastHide}
      />
    </View>
  );
};

export default CountryScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  icon: {
    width: ScaleFont(20),
    height: ScaleFont(20),
    resizeMode: 'contain',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  stickySubHeader: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 0 : 0,
    left: 0,
    right: 0,
    zIndex: 100,
    // elevation: 100,
    // backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  stickyTabsContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    backgroundColor: 'white',
    paddingTop: ScaleFont(15),
    paddingBottom: ScaleFont(8),
    zIndex: 99,
    elevation: 100,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  scrollContent: {
    paddingBottom: ScaleFont(100),
  },
  contentSectionsWrapper: {
    paddingTop: ScaleFont(30),
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: ScaleFont(28),
  },
  aboutText: {
    fontSize: ScaleFont(16),
    color: '#00366B',
    fontFamily: Fonts.PoppinsMedium,
  },
  compareText: {
    fontSize: ScaleFont(12),
    color: '#0080FF',
    fontFamily: Fonts.PoppinsMedium,
    marginStart:ScaleFont(5),
  },
  tabsContainer: {
    backgroundColor: '#fff',
    paddingTop: ScaleFont(15),
    paddingBottom: ScaleFont(8),
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  tabsScrollContent: {
    paddingHorizontal: ScaleFont(14),
    flexGrow: 1,
    marginTop: Platform.OS === "ios" ? ScaleFont(20) : 0,
  },
  tabItem: {
    paddingHorizontal: ScaleFont(16),
    paddingVertical: ScaleFont(8),
    marginRight: ScaleFont(8),
  },
  activeTabItem: {
    // backgroundColor: '#E6F2FF',
  },
  tabText: {
    fontSize: ScaleFont(12),
    color: '#A7A7A7',
    fontFamily: Fonts.PoppinsRegular,
  },
  activeTabText: {
    color: '#0080FF',
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
  },
  stickyBarContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    backgroundColor: '#fff',
    elevation: 8,
  },
  stickyChatBotContainer: {
    position: 'absolute',
    bottom: 200,
    right: 10,
    zIndex: 10,
  },
});