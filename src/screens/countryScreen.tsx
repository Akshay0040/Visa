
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

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');

const CountryScreen: React.FC = () => {
  const { t } = useTranslation();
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

          for (let i = 0; i < SECTIONS.length; i++) {
            const key = SECTIONS[i].key;
            const y = sectionYPositions.current[key];
            const h = sectionHeights.current[key] || 0;

            if (y !== undefined && y !== null && y > 0) {
              const sectionTop = y;
              const sectionBottom = y + h;

              if (scrollYValue >= sectionTop - viewportThreshold && scrollYValue < sectionBottom + viewportThreshold) {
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
              if (y !== undefined && y !== null && y > 0 && scrollYValue >= y - viewportThreshold) {
                activeIndex = i;
                break;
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

  const documents = [
    {
      id: '1',
      name: t('document_passport'),
      desc: t('document_auto_scanned_desc'),
      icon: require('../assets/passport_icon.png'),
    },
    {
      id: '2',
      name: t('document_id_2'),
      desc: t('document_auto_scanned_desc'),
      icon: require('../assets/passport_icon.png'),
    },
    {
      id: '3',
      name: t('document_id_3'),
      desc: t('document_auto_scanned_desc'),
      icon: require('../assets/passport_icon.png'),
    },
    {
      id: '4',
      name: t('document_id_4'),
      desc: t('document_auto_scanned_desc'),
      icon: require('../assets/passport_icon.png'),
    },
    {
      id: '5',
      name: t('document_id_5'),
      desc: t('document_auto_scanned_desc'),
      icon: require('../assets/passport_icon.png'),
    },
    {
      id: '6',
      name: t('document_id_6'),
      desc: t('document_auto_scanned_desc'),
      icon: require('../assets/passport_icon.png'),
    },
  ];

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
          <CountryHeader
            countryName={selectedCountry?.name || t('country')}
            backgroundImage="https://images.unsplash.com/photo-1505761671935-60b3a7427bad"
            subtitle={subtitleText}
            badgeText={t('visa_badge')}
            bannerText={t('visa_banner')}
            showHeaderTitle={false}
            showSubHeaderTitle={true}
            hideImageBackground={true}
          />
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
        <CountryHeader
          countryName={selectedCountry?.name || 'Country'}
          backgroundImage="https://images.unsplash.com/photo-1505761671935-60b3a7427bad"
          subtitle={subtitleText}
          badgeText={t('visa_badge')}
          bannerText={t('visa_banner')}
          showHeaderTitle={showHeaderTitle}
          showSubHeaderTitle={false}
          hideImageBackground={showTabs}
        />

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
              <TouchableOpacity onPress={handleComparePress}>
                <Text style={styles.compareText}>{t('Compare')}</Text>
              </TouchableOpacity>
            </View>
            <VisaInfoCard
              countryName={selectedCountry?.name || t('country')}
              isoCode2={selectedCountry?.code || ''}
            />

          </View>


          {/* Documents Required */}
          <View onLayout={handleSectionLayout('documents')}>
            <DocumentsRequiredCard documents={documents} />
          </View>

          <SecurityNote />

          {/* How to Get */}
          <View onLayout={handleSectionLayout('howToGet')}>
            <HowToGetVisaSection
             countryName={selectedCountry?.name || t('country')}
              code={selectedCountry?.code || ''} />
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
            <FaqSection items={data.faq} />
          </View>
        </Animated.View>
      </Animated.ScrollView>

      {/* Sticky Elements */}
      <View style={styles.stickyBarContainer}>
        <StickyApplyNowBar />
      </View>
    </View>
  );
};

export default CountryScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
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