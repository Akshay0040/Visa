// import React, { useEffect, useState, useRef } from 'react';
// import {
//   View,
//   StyleSheet,
//   ScrollView,
//   Dimensions,
//   Text,
//   TouchableOpacity,
//   ActivityIndicator,
//   Animated,
//   Platform,
// } from 'react-native';
// import CountryHeader from '../components/countryscreen/CountryHeader';
// import VisaInfoCard from '../components/countryscreen/VisaInfoCard';
// import DocumentsRequiredCard from '../components/countryscreen/DocumentsRequiredCard';
// import SecurityNote from '../components/countryscreen/SecurityNote';
// import { ScaleFont } from '../common/ScaleFonts';
// import { Fonts } from '../common/Fonts';
// import FaqSection from '../components/homescreen/FaqSection';
// import { fetchVisaInfo, VisaInfo } from '../services/visaInfoService';
// import ChatbotLauncher from '../components/homescreen/ChatbotLauncher';
// import StickyApplyNowBar from '../components/homescreen/StickyApplyNowBar';
// import HowToGetVisaSection from '../components/homescreen/HowToGetVisaSection';
// import WhatWillYouGetSection from '../components/homescreen/WhatWillYouGetSection';
// import CompanyHighlight from '../components/homescreen/CompanyHighlight';
// import { useRoute } from '@react-navigation/native';

// const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');

// // Define sections with labels
// const SECTIONS = [
//   { key: 'about', label: 'About visa' },
//   { key: 'documents', label: 'Documents' },
//   { key: 'howToGet', label: 'How to get German visa?' },
//   { key: 'faq', label: 'FAQs' },
// ];

// const CountryScreen: React.FC = () => {
//   const [data, setData] = useState<VisaInfo | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [showTabs, setShowTabs] = useState(false); // Only becomes true once scrolled
//   const [activeTab, setActiveTab] = useState(0);
//   const [showHeaderTitle, setShowHeaderTitle] = useState(false);
//   const route = useRoute();
//   const { selectedCountry }: any = route.params || {};
//   const scrollViewRef = useRef<ScrollView>(null);
//   const sectionYPositions = useRef<Record<string, number>>({});
//   const sectionHeights = useRef<Record<string, number>>({});
//   const [showSubHeaderTitle, setShowSubHeaderTitle] = useState(false);
//   const subHeaderHeightRef = useRef<number>(0);
//   const tabsHeightRef = useRef<number>(ScaleFont(50)); // approximate tabs height

//   // Animated value for scroll position
//   const scrollY = useRef(new Animated.Value(0)).current;

//   // Border radius animation - reduces as user scrolls
//   const borderRadius = scrollY.interpolate({
//     inputRange: [0, 300],
//     outputRange: [30, 0], // from 30 radius to 0 when scrolled up
//     extrapolate: 'clamp',
//   });

//   // Capture layout (Y position & height) of each section
//   const handleSectionLayout = (key: string) => (event: any) => {
//     const { y, height } = event.nativeEvent.layout;
//     sectionYPositions.current[key] = y;
//     sectionHeights.current[key] = height;
//   };

//   // Handle scroll: show tabs once, track active section
//   const handleScroll = Animated.event(
//     [{ nativeEvent: { contentOffset: { y: scrollY } } }],
//     {
//       useNativeDriver: true,
//       listener: (event: any) => {
//         const scrollYValue = event.nativeEvent.contentOffset.y;

//         if (!showTabs && scrollYValue > 50) {
//           setShowTabs(true);
//         }

//         // 👇 Show "Germany" title when user scrolls beyond ~150px
//         setShowHeaderTitle(scrollYValue > 150);
//         // Show sub-header when scrolled past header height (around 300-400px)
//         // Adjust threshold based on your header height
//         const headerHeight = Platform.OS === 'android' ? 359 : 380;
//         setShowSubHeaderTitle(scrollYValue > headerHeight * 0.7);
//         // determine active section
//         let activeIndex = 0;
//         for (let i = 0; i < SECTIONS.length; i++) {
//           const key = SECTIONS[i].key;
//           const y = sectionYPositions.current[key] || 0;
//           const h = sectionHeights.current[key] || 0;
//           if (scrollYValue >= y - 100 && scrollYValue < y + h - 50) {
//             activeIndex = i;
//             break;
//           }
//         }
//         setActiveTab(activeIndex);
//       },
//     }
//   );
//   const today = new Date();
//   const dateString = today.toLocaleDateString('en-GB', {
//     day: '2-digit',
//     month: 'short',
//     year: '2-digit',
//   });
//   const subtitleText = `If applied before ${dateString}, 09:00 pm GST`;

//   // Scroll to a section smoothly
//   const scrollToSection = (index: number) => {
//     const key = SECTIONS[index].key;
//     const y = sectionYPositions.current[key];
//     if (y !== undefined && scrollViewRef.current) {
//       scrollViewRef.current.scrollTo({ y, animated: true });
//     }
//   };

//   // Fetch visa data
//   useEffect(() => {
//     let mounted = true;
//     fetchVisaInfo().then(res => {
//       if (mounted) {
//         setData(res);
//         setLoading(false);
//       }
//     });
//     return () => {
//       mounted = false;
//     };
//   }, []);

//   // Loading state
//   if (loading || !data) {
//     return (
//       <View>
//         <ActivityIndicator />
//       </View>
//     );
//   }

//   // Mock documents (replace with real data if needed)
//   const documents = [
//     {
//       id: '1',
//       name: 'Passport',
//       desc: 'Auto scanned and auto filled',
//       icon: require('../assets/passport_icon.png'),
//     },
//     {
//       id: '2',
//       name: 'ID 2',
//       desc: 'Auto scanned and auto filled',
//       icon: require('../assets/passport_icon.png'),
//     },
//     {
//       id: '3',
//       name: 'ID 3',
//       desc: 'Auto scanned and auto filled',
//       icon: require('../assets/passport_icon.png'),
//     },
//     {
//       id: '4',
//       name: 'ID 4',
//       desc: 'Auto scanned and auto filled',
//       icon: require('../assets/passport_icon.png'),
//     },
//     {
//       id: '5',
//       name: 'ID 5',
//       desc: 'Auto scanned and auto filled',
//       icon: require('../assets/passport_icon.png'),
//     },
//     {
//       id: '6',
//       name: 'ID 6',
//       desc: 'Auto scanned and auto filled',
//       icon: require('../assets/passport_icon.png'),
//     },
//   ];

//   const handleComparePress = () => {
//     console.log('Compare pressed');
//   };

//   // Handle sub-header layout to get actual height
//   const handleSubHeaderLayout = (event: any) => {
//     const { height } = event.nativeEvent.layout;
//     subHeaderHeightRef.current = height;
//   };

//   return (
//     <View style={styles.container}>
//       {/* Fixed Sub-Header - appears when scrolled */}
//       {showSubHeaderTitle && (
//         <View style={styles.stickySubHeader} onLayout={handleSubHeaderLayout}>
//           <CountryHeader
//             countryName={selectedCountry?.name || 'Country'}
//             backgroundImage="https://images.unsplash.com/photo-1505761671935-60b3a7427bad"
//             subtitle={subtitleText}
//             badgeText="Get visa in 3 days"
//             bannerText="75,000 of Visas processed by Musafir"
//             showHeaderTitle={false}
//             showSubHeaderTitle={true}
//           />
//         </View>
//       )}

//       {/* Fixed Sticky Tabs - appears below sub-header when both are visible */}
//       {showSubHeaderTitle && showTabs && (
//         <View 
//           style={[styles.stickyTabsContainer, { top: subHeaderHeightRef.current || (Platform.OS === 'ios' ? ScaleFont(80) : ScaleFont(60)) }]}
//           onLayout={(event) => {
//             tabsHeightRef.current = event.nativeEvent.layout.height;
//           }}
//         >
//           <ScrollView
//             horizontal
//             showsHorizontalScrollIndicator={false}
//             bounces={false}
//             contentContainerStyle={styles.tabsScrollContent}
//           >
//             {SECTIONS.map((section, index) => (
//               <TouchableOpacity
//                 key={section.key}
//                 style={[
//                   styles.tabItem,
//                   activeTab === index && styles.activeTabItem,
//                 ]}
//                 onPress={() => scrollToSection(index)}
//               >
//                 <Text
//                   style={[
//                     styles.tabText,
//                     activeTab === index && styles.activeTabText,
//                   ]}
//                 >
//                   {section.label}
//                 </Text>
//               </TouchableOpacity>
//             ))}
//           </ScrollView>
//         </View>
//       )}

//       {/* Scrollable Content */}
//       <View style={styles.contentContainer}>
//         <Animated.ScrollView
//           ref={scrollViewRef}
//           showsVerticalScrollIndicator={false}
//           contentContainerStyle={
//             showSubHeaderTitle && showTabs
//               ? { ...styles.scrollTabInner, paddingTop: (subHeaderHeightRef.current || ScaleFont(80)) + tabsHeightRef.current }
//               : showTabs
//               ? styles.scrollTabInner
//               : styles.scrollInner
//           }
//           onScroll={handleScroll}
//           scrollEventThrottle={16}
//           stickyHeaderIndices={showTabs && !showSubHeaderTitle ? [1] : []} // 👈 Make tabs sticky only when sub-header is not visible
//         >
//           {/* Scrollable Country Header */}
//           <CountryHeader
//             countryName={selectedCountry?.name || 'Country'}
//             backgroundImage="https://images.unsplash.com/photo-1505761671935-60b3a7427bad"
//             subtitle={subtitleText}
//             badgeText="Get visa in 3 days"
//             bannerText="75,000 of Visas processed by Musafir"
//             showHeaderTitle={showHeaderTitle}
//             showSubHeaderTitle={false}
//           />
//           {/* 📌 Jump-to Tabs — appear once scrolled and stay */}
//           {showTabs && (
//             <View style={styles.tabsContainer}>
//               <ScrollView
//                 horizontal
//                 showsHorizontalScrollIndicator={false}
//                 bounces={false}
//                 contentContainerStyle={styles.tabsScrollContent}
//               >
//                 {SECTIONS.map((section, index) => (
//                   <TouchableOpacity
//                     key={section.key}
//                     style={[
//                       styles.tabItem,
//                       activeTab === index && styles.activeTabItem,
//                     ]}
//                     onPress={() => scrollToSection(index)}
//                   >
//                     <Text
//                       style={[
//                         styles.tabText,
//                         activeTab === index && styles.activeTabText,
//                       ]}
//                     >
//                       {section.label}
//                     </Text>
//                   </TouchableOpacity>
//                 ))}
//               </ScrollView>
//             </View>
//           )}

//           {/* === SECTIONS === */}
//           <Animated.View 
//             style={[
//               styles.contentSectionsWrapper,
//               {
//                 borderTopLeftRadius: borderRadius,
//                 borderTopRightRadius: borderRadius,
//                 backgroundColor: '#fff',
//                 overflow: 'hidden',
//                 marginTop: Platform.OS === 'android' ? -ScaleFont(30) : -ScaleFont(30),
//               }
//             ]}
//           >
//             {/* About Visa */}
//             <View
//               onLayout={handleSectionLayout('about')}
//             >
//               <View style={styles.headerRow}>
//                 <Text style={styles.aboutText}>About visa</Text>
//                 <TouchableOpacity onPress={handleComparePress}>
//                   <Text style={styles.compareText}>Compare</Text>
//                 </TouchableOpacity>
//               </View>
//               <VisaInfoCard
//                 price="₹2100"
//                 visaType="Tourist e-Visa • 30 days stay • Single entry"
//                 getDate="Get on 11 Oct 2025"
//                 validity="Validity: 60 days"
//               />
//             </View>

//             {/* Documents Required */}
//             <View
//               onLayout={handleSectionLayout('documents')}
//             >
//               <DocumentsRequiredCard documents={documents} />
//             </View>

//             <SecurityNote />

//             {/* How to Get + Security + What You Get */}
//             <View
//               onLayout={handleSectionLayout('howToGet')}
//             >
//               <HowToGetVisaSection />
//             </View>

//             {/* Company Highlight */}
//             <CompanyHighlight />

//             <WhatWillYouGetSection />

//             {/* FAQs */}
//             <View
//               onLayout={handleSectionLayout('faq')}
//             >
//               <FaqSection items={data.faq} />
//             </View>
//           </Animated.View>
//         </Animated.ScrollView>
//       </View>

//       {/* Sticky Elements - Outside animated container to stay fixed */}
//       <View style={styles.stickyChatBotContainer}>
//         <ChatbotLauncher />
//       </View>
//       <View style={styles.stickyBarContainer}>
//         <StickyApplyNowBar />
//       </View>
//     </View>
//   );
// };

// export default CountryScreen;

// // ===== STYLES =====
// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#fff',
//   },
//   loadingContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     backgroundColor: '#fff',
//   },
//   contentContainer: {
//     flex: 1,
//     backgroundColor: '#fff',
//     marginBottom: -ScaleFont(150), // Extend below viewport to prevent gap when sliding up
//     paddingBottom: ScaleFont(50), // Add padding to compensate
//     zIndex: 10,
//     elevation: ScaleFont(10),
//   },
//   stickySubHeader: {
//     position: 'absolute',
//     top: Platform.OS === 'ios' ? 0 : 0,
//     left: 0,
//     right: 0,
//     zIndex: 100,
//     elevation: 100,
//     backgroundColor: '#fff',
//   },
//   stickyTabsContainer: {
//     position: 'absolute',
//     left: 0,
//     right: 0,
//     backgroundColor: '#fff',
//     paddingTop: ScaleFont(15),
//     paddingBottom: ScaleFont(8),
//     zIndex: 99,
//     elevation: 99,
//     borderBottomWidth: 1,
//     borderBottomColor: '#E5E5E5',
//   },
//   scrollInner: {
//     paddingTop: ScaleFont(15),
//     paddingBottom: ScaleFont(0), // extra space to avoid sticky bar overlap
//   },
//   scrollTabInner: {
//     paddingBottom: ScaleFont(60), // extra space to avoid sticky bar overlap
//   },
//   contentSectionsWrapper: {
//     paddingTop: ScaleFont(30), // Add padding to compensate for negative margin
//     // paddingHorizontal: ScaleFont(25),
//   },
//   headerRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     paddingHorizontal: ScaleFont(28),
//   },
//   aboutText: {
//     fontSize: ScaleFont(16),
//     color: '#00366B',
//     fontFamily: Fonts.PoppinsMedium,
//   },
//   compareText: {
//     fontSize: ScaleFont(12),
//     color: '#0080FF',
//     fontFamily: Fonts.PoppinsMedium,
//   },

//   // 🔗 Jump Tabs
//   tabsContainer: {
//     backgroundColor: '#fff',
//     paddingTop: ScaleFont(15),
//     paddingBottom: ScaleFont(8),
//   },
//   tabsScrollContent: {
//     paddingHorizontal: ScaleFont(14),
//     flexGrow: 1,
//   },
//   tabItem: {
//     paddingHorizontal: ScaleFont(16),
//     paddingVertical: ScaleFont(8),
//     marginRight: ScaleFont(8),
//   },
//   activeTabItem: {
//     // backgroundColor: '#E6F2FF',
//   },
//   tabText: {
//     fontSize: ScaleFont(12),
//     color: '#A7A7A7',
//     fontFamily: Fonts.PoppinsRegular,
//   },
//   activeTabText: {
//     color: '#0080FF',
//     fontSize: ScaleFont(12),
//     fontFamily: Fonts.PoppinsMedium,
//   },

//   // Sticky UI
//   stickyBarContainer: {
//     position: 'absolute',
//     bottom: 0,
//     left: 0,
//     right: 0,
//     zIndex: 10,
//     backgroundColor: '#fff',
//     elevation: 8,
//   },
//   stickyChatBotContainer: {
//     position: 'absolute',
//     bottom: 200,
//     right: 10,
//     zIndex: 10,
//   },
// });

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
import ChatbotLauncher from '../components/homescreen/ChatbotLauncher';
import StickyApplyNowBar from '../components/homescreen/StickyApplyNowBar';
import HowToGetVisaSection from '../components/homescreen/HowToGetVisaSection';
import WhatWillYouGetSection from '../components/homescreen/WhatWillYouGetSection';
import CompanyHighlight from '../components/homescreen/CompanyHighlight';
import { useRoute } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');

// Calculate margin offset responsively based on screen width (since ScaleFont scales by width)
// The header height uses ScaleFont(359), so margin offset should scale proportionally
// Base offset for reference device (720p width)
// Poco C75: 720px width → ScaleFont(85) = 85 * (720/375) = 163.2px
// Poco M2 Pro: 1080px width → ScaleFont(85) = 85 * (1080/375) = 244.8px
const getMarginTopOffset = () => {
  // Base offset value (unscaled)
  const baseOffset = 85;

  // Calculate the scale factor (same as ScaleFont uses)
  const scaleFactor = SCREEN_WIDTH / 375;

  // Calculate base scaled offset
  let scaledOffset = baseOffset * scaleFactor;

  // For wider screens (like Poco M2 Pro), we need to increase the offset
  // to properly overlap the header and eliminate gaps
  // This is because the header content positioning might be different on taller screens
  if (SCREEN_WIDTH >= 1080) {
    // For Poco M2 Pro and similar wide screens, add extra offset
    // to ensure proper overlap and eliminate gaps
    // Increase by 15-20px scaled to ensure no gap appears
    const extraOffset = 15 * scaleFactor; // Additional 15px scaled manually
    scaledOffset = scaledOffset + extraOffset;
  }

  return scaledOffset;
};

// Calculate margin offset once to ensure consistency (prevents flicker)
const MARGIN_TOP_OFFSET = getMarginTopOffset();

// Define sections with labels
const SECTIONS1 = [
  { key: 'about', label: 'About visa' },
  { key: 'documents', label: 'Documents' },
  { key: 'howToGet', label: 'How to get German visa?' },
  { key: 'faq', label: 'FAQs' },
];


const CountryScreen: React.FC = () => {
  const { t } = useTranslation();

  const [data, setData] = useState<VisaInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [showTabs, setShowTabs] = useState(false); // Only becomes true once scrolled
  const [activeTab, setActiveTab] = useState(0);
  const [showHeaderTitle, setShowHeaderTitle] = useState(false);
  const route = useRoute();
  const { selectedCountry }: any = route.params || {};
  const scrollViewRef = useRef<ScrollView>(null);
  const sectionYPositions = useRef<Record<string, number>>({});
  const sectionHeights = useRef<Record<string, number>>({});
  const [showSubHeaderTitle, setShowSubHeaderTitle] = useState(false);

  const SECTIONS = [
  { key: 'about', label: t('about_visa') },
  { key: 'documents', label: t('documents') },
  { key: 'howToGet', label: `${t('how_to_get')} ${t('small_visa')}?` },
  { key: 'companyHighlights', label: t('why_us') },
  { key: 'sampleVisa', label: t('sample_visa') },
  { key: 'faq', label: t('faqs') },
];
  // Animated value for scroll position
  const scrollY = useRef(new Animated.Value(0)).current;

  // Interpolate scroll position to translate the content container upward
  // When scrollY = 0, translateY = 0 (initial position)
  // When scrollY = 250, translateY = -200 (moves up by 200px)
  // Also incorporates marginTop animation (from -85 to 0) into translateY
  // Margin change from -85 to 0 means element moves DOWN by 85px, so we add +85 to translateY
  const contentTranslateY = scrollY.interpolate({
    inputRange: [0, 250],
    outputRange: [0, -200],
    extrapolate: 'clamp',
  });
  const borderRadius = scrollY.interpolate({
    inputRange: [0, 300],
    outputRange: [30, 0], // from 30 radius to 0 when scrolled up
    extrapolate: 'clamp',
  });
  // Combined translateY that includes both the upward movement and margin adjustment
  // Combined: goes from 0 to -350 + 90 = -260
  // This simulates marginTop changing from -90 to 0 (moving down 90px) while also moving up 350px
  // Using pre-calculated constant prevents flicker from precision mismatches
  // IMPORTANT: To change the translateY value (e.g., from -350 to -400), update the calculation here:
  // outputRange: [0, -400 + MARGIN_TOP_OFFSET]
  // The constant ensures the margin offset matches exactly with the static marginTop in styles
  const combinedTranslateY1 = scrollY.interpolate({
    inputRange: [0, 400],
    outputRange: [0, -350 + MARGIN_TOP_OFFSET], // Use constant to ensure exact match with static marginTop
    extrapolate: 'clamp',
  });

  const combinedTranslateY = scrollY.interpolate({
    inputRange: [0, 400],
    outputRange: Platform.select({
      ios: [0, -300],
      android: [0, -350 + MARGIN_TOP_OFFSET],
    }),
    extrapolate: 'clamp',
  });

  // Capture layout (Y position & height) of each section
  const handleSectionLayout = (key: string) => (event: any) => {
    const { y, height } = event.nativeEvent.layout;
    sectionYPositions.current[key] = y;
    sectionHeights.current[key] = height;
  };

  // Handle scroll: show tabs once, track active section
  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
    {
      useNativeDriver: true,
      listener: (event: any) => {
        const scrollYValue = event.nativeEvent.contentOffset.y;

        if (!showTabs && scrollYValue > 50) {
          setShowTabs(true);
        }

        // 👇 Show "Germany" title when user scrolls beyond ~150px
        setShowHeaderTitle(scrollYValue > 150);
        if (scrollYValue > 200 && scrollYValue < 700) {
          setShowSubHeaderTitle(true);
        } else {
          setShowSubHeaderTitle(false);
        }
        // determine active section
        let activeIndex = 0;
        for (let i = 0; i < SECTIONS.length; i++) {
          const key = SECTIONS[i].key;
          const y = sectionYPositions.current[key] || 0;
          const h = sectionHeights.current[key] || 0;
          if (scrollYValue >= y - 100 && scrollYValue < y + h - 50) {
            activeIndex = i;
            break;
          }
        }
        setActiveTab(activeIndex);
      },
    }
  );
  const today = new Date();
  const dateString = today.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: '2-digit',
  });
  const subtitleText = `If applied before ${dateString}, 09:00 pm GST`;

  // Scroll to a section smoothly
  const scrollToSection = (index: number) => {
    const key = SECTIONS[index].key;
    const y = sectionYPositions.current[key];
    if (y !== undefined && scrollViewRef.current) {
      scrollViewRef.current.scrollTo({ y, animated: true });
    }
  };

  // Fetch visa data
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

  // Loading state
  if (loading || !data) {
    return (
      <View>
        <ActivityIndicator />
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
      name: 'ID 2',
      desc: 'Auto scanned and auto filled',
      icon: require('../assets/passport_icon.png'),
    },
    {
      id: '3',
      name: 'ID 3',
      desc: 'Auto scanned and auto filled',
      icon: require('../assets/passport_icon.png'),
    },
    {
      id: '4',
      name: 'ID 4',
      desc: 'Auto scanned and auto filled',
      icon: require('../assets/passport_icon.png'),
    },
    {
      id: '5',
      name: 'ID 5',
      desc: 'Auto scanned and auto filled',
      icon: require('../assets/passport_icon.png'),
    },
    {
      id: '6',
      name: 'ID 6',
      desc: 'Auto scanned and auto filled',
      icon: require('../assets/passport_icon.png'),
    },
  ];

  const handleComparePress = () => {
    console.log('Compare pressed');
  };

  // add 3 days
  const futureDate = new Date();
  futureDate.setDate(today.getDate() + 3);

  // format it nicely (e.g. "9 Nov 2025")
  const formattedDate = futureDate.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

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
        showSubHeaderTitle={showSubHeaderTitle}
      />

      {/* Scrollable Content */}
      <Animated.View
        style={[
          styles.contentContainer,
          {
            transform: [{ translateY: combinedTranslateY }],
            borderTopLeftRadius: borderRadius,
            borderTopRightRadius: borderRadius,
          },
        ]}
      >
        <Animated.ScrollView
          ref={scrollViewRef}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={showTabs ? styles.scrollTabInner : styles.scrollInner}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          stickyHeaderIndices={showTabs ? [0] : []} // 👈 Make tabs sticky
        >
          {/* 📌 Jump-to Tabs — appear once scrolled and stay */}
          {showTabs && (
            <View style={styles.tabsContainer}>
              <ScrollView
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
            <View
              onLayout={handleSectionLayout('about')}
            >
              <View style={styles.headerRow}>
                <Text style={styles.aboutText}>About visa</Text>
                <TouchableOpacity onPress={handleComparePress}>
                  <Text style={styles.compareText}>{t('Compare')}</Text>
                </TouchableOpacity>
              </View>
              <VisaInfoCard
                price="₹2100"
                visaType="Tourist e-Visa • 30 days stay • Single entry"
                getDate={`Get on ${formattedDate}`}
                validity="Validity: 60 days"
              />
            </View>

            {/* Documents Required */}
            <View
              onLayout={handleSectionLayout('documents')}
            >
              <DocumentsRequiredCard documents={documents} />
            </View>

            <SecurityNote />

            {/* How to Get + Security + What You Get */}
            <View
              onLayout={handleSectionLayout('howToGet')}
            >
              <HowToGetVisaSection />
            </View>

            {/* Company Highlight */}
            <CompanyHighlight />

            <WhatWillYouGetSection />

            {/* FAQs */}
            <View
              onLayout={handleSectionLayout('faq')}
            >
              <FaqSection items={data.faq} />
            </View>
          </View>
        </Animated.ScrollView>
      </Animated.View>

      {/* Sticky Elements - Outside animated container to stay fixed */}
      {/* <View style={styles.stickyChatBotContainer}>
        <ChatbotLauncher />
      </View> */}
      <View style={styles.stickyBarContainer}>
        <StickyApplyNowBar />
      </View>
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
    marginTop: -MARGIN_TOP_OFFSET, // Static overlap with header, must match MARGIN_TOP_OFFSET constant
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
});