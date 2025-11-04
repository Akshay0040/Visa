import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Dimensions,
  Text,
  TouchableOpacity,
  Animated,
} from 'react-native';
import CountryHeader from '../components/countryscreen/CountryHeader';
import VisaInfoCard from '../components/countryscreen/VisaInfoCard';
import DocumentsRequiredCard from '../components/countryscreen/DocumentsRequiredCard';
import SecurityNote from '../components/countryscreen/SecurityNote';
import { ScaleFont } from '../common/ScaleFonts';
import { Fonts } from '../common/Fonts';
import FaqSection from '../components/homescreen/FaqSection';
import { fetchVisaInfo, VisaInfo } from '../services/visaInfoService';
import ChatbotLauncher from '../components/homescreen/ChatbotLauncher';
import StickyApplyNowBar from '../components/homescreen/StickyApplyNowBar';
import HowToGetVisaSection from '../components/homescreen/HowToGetVisaSection';
import WhatWillYouGetSection from '../components/homescreen/WhatWillYouGetSection';
import CompanyHighlight from '../components/homescreen/CompanyHighlight';
import CountryHeaderSkeleton from '../components/skeletons/CountryHeaderSkeleton';
import HeaderRowSkeleton from '../components/skeletons/CountryHeaderRowSkeleton';
import VisaInfoCardSkeleton from '../components/skeletons/VisaInfoCardSkeleton';
import DocumentsRequiredCardSkeleton from '../components/skeletons/DocumentsRequiredCardSkeleton';
import SecurityNoteSkeleton from '../components/skeletons/SecurityNoteSkeleton';
import HowToGetVisaSectionSkeleton from '../components/skeletons/HowToGetVisaSectionSkeleton';
import CompanyHighlightSkeleton from '../components/skeletons/CompanyHighlightSkeleton';
import WhatWillYouGetSkeleton from '../components/skeletons/WhatWillYouGetSkeleton';
import FaqSkeleton from '../components/skeletons/FaqSkeleton';
import CountryFooterSkeleton from '../components/skeletons/CountryFooterSkeleton';
import { useRoute, useNavigation } from '@react-navigation/native';
import ApiService from '../services/ApiService';
import { useTranslation } from 'react-i18next';
import CommonToast from '../common/CommonToast';
import { useApiLanguage } from '../hooks/useApiLanguage';

const { height } = Dimensions.get('window');

const CountryScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { selectedCountry }: any = route.params || {};
  const [data, setData] = useState<VisaInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [showTabs, setShowTabs] = useState(false); // Only becomes true once scrolled
  const [activeTab, setActiveTab] = useState(0);
  const [showHeaderTitle, setShowHeaderTitle] = useState(false);
  const [faqData, setFaqData] = useState<any[]>([]);
  const [faqLoading, setFaqLoading] = useState(true);
  const [faqError, setFaqError] = useState<string | null>(null);
  const { t, i18n } = useTranslation();

  const currentLang = useApiLanguage();

  console.log("currentLang....", currentLang)

  const scrollViewRef = useRef<ScrollView>(null);
  const tabScrollViewRef = useRef<ScrollView>(null); // 👈 NEW: Reference for horizontal tab scroll
  const sectionYPositions = useRef<Record<string, number>>({});
  const sectionHeights = useRef<Record<string, number>>({});
  const tabXPositions = useRef<Record<number, number>>({}); // 👈 NEW: Store X positions of tabs
  const [toastVisible, setToastVisible] = useState(false);

  const handleToastHide = () => {
    setToastVisible(false);
  };

  const showToast = () => {
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 3000);
  };

  // Animated value for scroll position
  const scrollY = useRef(new Animated.Value(0)).current;

  // Interpolate scroll position to translate the content container upward
  // When scrollY = 0, translateY = 0 (initial position)
  // When scrollY = 150, translateY = -150 (moves up by 150px)
  const contentTranslateY = scrollY.interpolate({
    inputRange: [0, 250],
    outputRange: [0, -200],
    extrapolate: 'clamp',
  });

  // Define sections with labels
  const SECTIONS = [
    { key: 'about', label: t('about_visa') },
    { key: 'documents', label: t('documents') },
    { key: 'howToGet', label: `${t('how_to_get')} German ${t('small_visa')}?` },
    { key: 'companyHighlights', label: t('why_us') },
    { key: 'sampleVisa', label: t('sample_visa') },
    { key: 'faq', label: t('faqs') },
  ];

  // Capture layout (Y position & height) of each section
  const handleSectionLayout = (key: string) => (event: any) => {
    const { y, height } = event.nativeEvent.layout;
    sectionYPositions.current[key] = y;
    sectionHeights.current[key] = height;
  };

  // 👈 NEW: Capture X position of each tab
  const handleTabLayout = (index: number) => (event: any) => {
    const { x } = event.nativeEvent.layout;
    tabXPositions.current[index] = x;
  };

  // 👈 NEW: Scroll tab into view
  const scrollTabIntoView = (index: number) => {
    const tabX = tabXPositions.current[index];
    if (tabX !== undefined && tabScrollViewRef.current) {
      tabScrollViewRef.current.scrollTo({ x: tabX - 50, animated: true });
    }
  };

  // Handle scroll: show tabs once, track active section
  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
    {
      useNativeDriver: true,
      listener: (event: any) => {
        const scrollYValue = event.nativeEvent.contentOffset.y;

        // Show tabs if scrolled more than 50px, hide if less than 50px
        if (scrollYValue > 50) {
          if (!showTabs) setShowTabs(true);
        } else {
          if (showTabs) setShowTabs(false);
        }

        // Show "Germany" title when user scrolls beyond ~150px
        setShowHeaderTitle(scrollYValue > 150);

        // 🔧 FIXED: Better section detection logic - loop backwards
        let activeIndex = 0;

        // Find which section the user is currently viewing
        for (let i = SECTIONS.length - 1; i >= 0; i--) {
          const key = SECTIONS[i].key;
          const y = sectionYPositions.current[key] || 0;

          // If scrolled past the start of this section (with offset)
          if (scrollYValue >= y - 150) {
            activeIndex = i;
            break;
          }
        }

        setActiveTab(activeIndex);
        scrollTabIntoView(activeIndex); // 👈 NEW: Auto-scroll tab into view
      },
    },
  );

  // Scroll to a section smoothly
  const scrollToSection = (index: number) => {
    const key = SECTIONS[index].key;
    const y = sectionYPositions.current[key];
    if (y !== undefined && scrollViewRef.current) {
      scrollViewRef.current.scrollTo({ y: y - 10, animated: true });
      scrollTabIntoView(index); // 👈 NEW: Ensure tab is visible when clicked
    }
  };

  //FAQ API
  const fetchFaqData = async (countryCode: string) => {
    console.log('📡 Fetching FAQs for:', countryCode);
    try {
      setFaqLoading(true);
      const response = await ApiService.request<any>(
        `countries/FAQs?CountryCode=${countryCode}&Language=${currentLang}`,
        {},
        'GET',
        true // ✅ do NOT append language again
      );


      console.log("✅ Raw FAQ API Response:", response);

      const parsedFaqs =
        response?.response?.flatMap((section: any) =>
          section.items?.map((item: any) => ({
            question: item.question,
            answer: item.answer,
            category: section.name,
          })) || []
        ) || [];

      console.log("🧩 Parsed FAQs:", parsedFaqs);
      setFaqData(parsedFaqs);

      setFaqError(null);
    } catch (error: any) {
      console.log('❌ FAQ API Error:', error);
      setFaqError(error?.message || 'Failed to load FAQs');
    } finally {
      setFaqLoading(false);
      console.log('⏹️ FAQ Fetch Completed');
    }
  };

  // Fetch visa data
  useEffect(() => {
    if (selectedCountry?.code) {
      console.log('🌍 Country selected:', selectedCountry);
      fetchFaqData(selectedCountry.code);
    } else {
      console.warn('⚠️ No country selected');
      setFaqError('No country selected');
      setFaqLoading(false);
    }
  }, [selectedCountry, i18n.language]);

  // Loading state
  // ✅ NEW — Use your FAQ loading state instead
  if (faqLoading) {
    return (
      <View style={styles.container}>
        {/* 🔝 Fixed header skeleton */}
        <CountryHeaderSkeleton />

        {/* 🧭 Scrollable skeletons */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.skeletonScrollContainer}
        >
          <HeaderRowSkeleton />
          <VisaInfoCardSkeleton />
          <DocumentsRequiredCardSkeleton />
          <SecurityNoteSkeleton />
          <HowToGetVisaSectionSkeleton />
          <CompanyHighlightSkeleton />
          <WhatWillYouGetSkeleton />
          <FaqSkeleton />
        </ScrollView>

        {/* 🔚 Fixed sticky elements */}
        <View style={styles.stickyBarContainer}>
          <CountryFooterSkeleton />
        </View>
      </View>
    );
  }

  // Mock documents (replace with real data if needed)
  const documents = [
    {
      id: '1',
      name: 'Passport',
      desc: 'Auto scanned and auto filled',
      icon: require('../assets/passport_icon.png'),
    },
    {
      id: '2',
      name: 'Bank Statements',
      desc: 'Auto scanned and auto filled',
      icon: require('../assets/passport_icon.png'),
    },
    {
      id: '3',
      name: 'Pay Slips',
      desc: 'Auto scanned and auto filled',
      icon: require('../assets/passport_icon.png'),
    },
    {
      id: '4',
      name: 'Income Tax Returns',
      desc: 'Auto scanned and auto filled',
      icon: require('../assets/passport_icon.png'),
    },
    {
      id: '5',
      name: 'ID Proof',
      desc: 'Auto scanned and auto filled',
      icon: require('../assets/passport_icon.png'),
    },
    // {
    //   id: '6',
    //   name: 'ID 6',
    //   desc: 'Auto scanned and auto filled',
    //   icon: require('../assets/passport_icon.png'),
    // },
    // {
    //   id: '7',
    //   name: 'ID 6',
    //   desc: 'Auto scanned and auto filled',
    //   icon: require('../assets/passport_icon.png'),
    // },
    // {
    //   id: '8',
    //   name: 'ID 6',
    //   desc: 'Auto scanned and auto filled',
    //   icon: require('../assets/passport_icon.png'),
    // },
    // {
    //   id: '9',
    //   name: 'ID 6',
    //   desc: 'Auto scanned and auto filled',
    //   icon: require('../assets/passport_icon.png'),
    // },
    // {
    //   id: '10',
    //   name: 'ID 6',
    //   desc: 'Auto scanned and auto filled',
    //   icon: require('../assets/passport_icon.png'),
    // },
    // {
    //   id: '11',
    //   name: 'ID 6',
    //   desc: 'Auto scanned and auto filled',
    //   icon: require('../assets/passport_icon.png'),
    // },
    // {
    //   id: '12',
    //   name: 'ID 6',
    //   desc: 'Auto scanned and auto filled',
    //   icon: require('../assets/passport_icon.png'),
    // },
    // {
    //   id: '13',
    //   name: 'ID 6',
    //   desc: 'Auto scanned and auto filled',
    //   icon: require('../assets/passport_icon.png'),
    // },
  ];

  const handleComparePress = () => {
    navigation.navigate('CompareVisaScreen' as never, {
      selectedCountry,
    } as never);
  };
  // Get today's date and format it: DD Mon YY
  const today = new Date();
  const dateString = today.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: '2-digit',
  });
  const subtitleText = `If applied before ${dateString}, 09:00 pm GST`;

  // ✅ Add this for Get Date (3 days from today)
  const after3Days = new Date(today);
  after3Days.setDate(after3Days.getDate() + 3);

  const getDateText = `Get on ${after3Days.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric', // or '2-digit' if you want like 25
  })}`;

  return (
    <View style={styles.container}>
      {/* Fixed Country Header */}
      <CountryHeader
        countryName={selectedCountry?.name || 'Country'}
        backgroundImage="https://images.unsplash.com/photo-1505761671935-60b3a7427bad"
        subtitle={subtitleText}
        badgeText="Get visa in 3 days"
        bannerText="75,000 of Visas processed by Musafir"
        showHeaderTitle={showHeaderTitle}
      />

      {/* Scrollable Content */}
      <Animated.View
        style={[
          styles.contentContainer,
          {
            transform: [{ translateY: contentTranslateY }],
          },
        ]}
      >
        <Animated.ScrollView
          ref={scrollViewRef}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={
            showTabs ? styles.scrollTabInner : styles.scrollInner
          }
          onScroll={handleScroll}
          scrollEventThrottle={16}
          stickyHeaderIndices={showTabs ? [0] : []} // 👈 Make tabs sticky
        >
          {/* 📌 Jump-to Tabs — appear once scrolled and stay */}
          {showTabs && (
            <View style={styles.tabsContainer}>
              <ScrollView
                ref={tabScrollViewRef} // 👈 NEW: Add reference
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
                    onLayout={handleTabLayout(index)} // 👈 NEW: Capture tab position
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
            </View>
          )}

          {/* === SECTIONS === */}
          <View style={showTabs && styles.contentSectionsWrapper}>
            {/* About Visa */}
            <View onLayout={handleSectionLayout('about')}>
              <View style={styles.headerRow}>
                <Text style={styles.aboutText}>{t('about_visa')}</Text>
                <TouchableOpacity onPress={handleComparePress}>
                  <Text style={styles.compareText}>{t('Compare')}</Text>
                </TouchableOpacity>
              </View>
              <VisaInfoCard
                price="₹2100"
                visaType="Tourist e-Visa  •  30 days stay  •  Single entry"
                stayValidity="90 days within 180 days (rolling)"
                getDate={getDateText}
                validity="Validity: 60 days"
                onShowToast={showToast}
                countryName={selectedCountry?.name}
              />
            </View>

            {/* Documents Required */}
            <View onLayout={handleSectionLayout('documents')}>
              <DocumentsRequiredCard documents={documents} />
            </View>

            <SecurityNote />

            {/* How to Get + Security + What You Get */}
            <View onLayout={handleSectionLayout('howToGet')}>
              <HowToGetVisaSection
                countryName={selectedCountry?.name}
                code={selectedCountry?.code}
              />
            </View>

            {/* Company Highlight */}
            <View onLayout={handleSectionLayout('companyHighlights')}>
              <CompanyHighlight />
            </View>

            {/* Sample Visa */}
            <View onLayout={handleSectionLayout('sampleVisa')}>
              <WhatWillYouGetSection />
            </View>

            {/* FAQs */}
            <View onLayout={handleSectionLayout('faq')}>
              <FaqSection items={faqData} />
            </View>
            {/* FAQs */}
            {/* {faqData && faqData.length > 0 && (
              <View onLayout={handleSectionLayout('faq')}>
                <FaqSection items={faqData} />
              </View>
            )} */}
          </View>
        </Animated.ScrollView>
      </Animated.View>

      {/* Sticky Elements - Outside animated container to stay fixed */}
      <View style={styles.stickyChatBotContainer}>
        <ChatbotLauncher />
      </View>
      <View style={styles.stickyBarContainer}>
        <StickyApplyNowBar />
      </View>

      {/* Toast Notification */}
      <CommonToast
        visible={toastVisible}
        message="Requirements updated. Please review before proceeding."
        onHide={handleToastHide}
        icon={require('../assets/info.png')}
      />
    </View>
  );
};

export default CountryScreen;

// ===== STYLES =====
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
  contentContainer: {
    flex: 1,
    backgroundColor: '#fff',
    borderTopLeftRadius: ScaleFont(30),
    borderTopRightRadius: ScaleFont(30),
    marginTop: -ScaleFont(85), // overlap with header
    marginBottom: -ScaleFont(150), // Extend below viewport to prevent gap when sliding up
    paddingBottom: ScaleFont(50), // Add padding to compensate
    zIndex: 10,
    elevation: ScaleFont(10),
    overflow: 'hidden',
  },
  scrollInner: {
    paddingTop: ScaleFont(15),
    paddingBottom: ScaleFont(0), // extra space to avoid sticky bar overlap
  },
  scrollTabInner: {
    paddingBottom: ScaleFont(60), // extra space to avoid sticky bar overlap
  },
  contentSectionsWrapper: {
    // paddingHorizontal: ScaleFont(25),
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

  // 🔗 Jump Tabs
  tabsContainer: {
    backgroundColor: '#fff',
    paddingTop: ScaleFont(15),
    paddingBottom: ScaleFont(8),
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

  // Sticky UI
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
  skeletonScrollContainer: {
    // paddingHorizontal: ScaleFont(10),
    // paddingTop: ScaleFont(10),
    paddingBottom: ScaleFont(150), // space for sticky bottom
    backgroundColor: '#fff',
  },
});
