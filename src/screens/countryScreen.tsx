import React, { useEffect, useState, useRef, useCallback } from 'react';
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
  Share,
} from 'react-native';
import CountryHeader from '../components/countryscreen/CountryHeader';
import VisaInfoCard from '../components/countryscreen/VisaInfoCard';
import DocumentsRequiredCard from '../components/countryscreen/DocumentsRequiredCard';
import SecurityNote from '../components/countryscreen/SecurityNote';
import ImportantThingsToKnowCard from '../components/countryscreen/ImportantThingsToKnowCard';
import WhatsInThePriceCard from '../components/countryscreen/WhatsInThePriceCard';
import { ScaleFont } from '../common/ScaleFonts';
import { Fonts } from '../common/Fonts';
import FaqSection from '../components/homescreen/FaqSection';
import { fetchVisaInfo, VisaInfo } from '../services/visaInfoService';
import StickyApplyNowBar from '../components/homescreen/StickyApplyNowBar';
import HowToGetVisaSection from '../components/homescreen/HowToGetVisaSection';
import WhatWillYouGetSection from '../components/homescreen/WhatWillYouGetSection';
import CompanyHighlight from '../components/homescreen/CompanyHighlight';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigations/AppNavigator';
import FaqSectionCountry from '../components/countryscreen/FaqSectionCountry';
import VisaInfoCardSkeleton from '../components/skeletons/VisaInfoCardSkeleton';
import CountryHeaderSkeleton from '../components/skeletons/CountryHeaderSkeleton';
import CommonToast from '../common/CommonToast'
import { SafeAreaView } from 'react-native-safe-area-context';
import { CountryHeaderBar } from '../components/countryscreen/CountryHeader';
import { Images } from '../assets/images';
import { AppColors } from '../common/Colors';
import { trackEvent } from '../analytics/tracker';
import { EventConstants } from '../common/EventsConstant';
import { B2C_ENTITY_ID } from '../services/b2cConfig';
import {
  getCountryDetails,
  getSkuDetails,
  getVisaSkusForDestination,
  toHeaderData,
  toVisaInfoFromSku,
  unwrapSkuDetails,
} from '../services/b2cService';


const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');

const CountryScreen: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [data, setData] = useState<VisaInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [showTabs, setShowTabs] = useState(false);
  console.log("####showTabs",showTabs)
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
  const [isFavorite, setIsFavorite] = useState(false);
  const [hideChatbotLauncher, setHideChatbotLauncher] = useState(false);
  const [visaInfo, setVisaInfo] = useState({
    price: '',
    visaType: '',
    getDate: '',
    validity: '',
    purposeCode: '',
    stayValidity: '',
    isPrimary: false,
  });
  const [toastVisible, setToastVisible] = useState(false);
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>('success');

  const [toastMessage, setToastMessage] = useState('');
  const [isNearAboutSection, setIsNearAboutSection] = useState(true);
  const [isNearBottom, setIsNearBottom] = useState(false);
  const [hasVisaData, setHasVisaData] = useState(false);


  const handleToastHide = () => {
    setToastVisible(false);
  };


  const SECTIONS = [
    { key: 'about', label: t('about_visa') },
    { key: 'whatsInThePrice', label: t('whats_in_the_price') },
    { key: 'documents', label: t('documents') },
    { key: 'importantThingsToKnow', label: t('important_things_to_know') },
    { key: 'howToGet', label: `${t('how_to_get')} ${t('small_visa')}?` },
    { key: 'companyHighlights', label: t('why_us') },
    { key: 'sampleVisa', label: t('sample_visa') },
    { key: 'faq', label: t('faqs') },
  ];

  const scrollY = useRef(new Animated.Value(0)).current;
  
  // Animated values for smooth transitions
  const tabsOpacity = useRef(new Animated.Value(0)).current;
  const tabsTranslateY = useRef(new Animated.Value(-10)).current;
  const headerTitleOpacity = useRef(new Animated.Value(0)).current;
  const headerBarOpacity = useRef(new Animated.Value(0)).current;
  const headerBarTranslateY = useRef(new Animated.Value(-10)).current;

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
      scrollPosition = Math.max(0, scrollPosition - centerOffset + ScaleFont(14));
      tabScrollViewRef.current.scrollTo({
        x: scrollPosition,
        animated: true,
      });
    }
  };

  const trackDestinationView = async () => {
    const params = {
      entry_method: 'Test',
      entry_method_type: 'Test',
      sku_id: 'Test',
      destination: 'Test',
      visa_purpose: 'Test',
      visa_entry: 'Test',
      visa_mode: 'Test',
      offer_code_applied: 'Test',
    };
    await trackEvent(EventConstants.VISA_DESTINATION_VIEW, params);
  }

  useEffect(() => {
    trackDestinationView();
  }, []);

 useEffect(() => {
    let mounted = true;

    const fetchData = async () => {
      try {
        const isoCode2 = selectedCountry?.code || 'DE';
        const [detailsResponse, skuResponse] = await Promise.all([
          getCountryDetails(isoCode2),
          getVisaSkusForDestination(
            isoCode2,
            selectedCountry?.nationalityCode,
            selectedCountry?.residencyCode,
          ),
        ]);

        if (mounted && detailsResponse?.Context?.StatusCode === 200) {
          setHeaderData(toHeaderData(detailsResponse.Response));

          const primarySku =
            skuResponse.find(sku => sku.IsPrimary) || skuResponse[0];

          if (primarySku) {
            const skuDetails = primarySku.Code
              ? unwrapSkuDetails(
                  await getSkuDetails({
                    IsoCode2: isoCode2,
                    SkuCode: primarySku.Code,
                    Nationality: selectedCountry?.nationalityCode,
                    Residency: selectedCountry?.residencyCode,
                  }),
                )
              : undefined;
            setVisaInfo(
              toVisaInfoFromSku(
                primarySku,
                t,
                skuDetails,
                detailsResponse.Response?.StartingPrice,
              ),
            );
            setVisaSKUCode(primarySku.Code || '');
            setHasVisaData(true);
          } else {
            setHasVisaData(false);
          }
        } else {
          setHasVisaData(false);
        }
      } catch (error) {
        console.error('Error fetching visa info:', error);
        if (mounted) {
          setHasVisaData(false);
        }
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
  }, [
    selectedCountry?.code,
    selectedCountry?.entityId,
    selectedCountry?.nationalityCode,
    selectedCountry?.residencyCode,
    t,
  ]);

   useEffect(() => {
    }, [showSubHeaderTitle]);

  // Animate tabs visibility
  useEffect(() => {
    Animated.parallel([
      Animated.timing(tabsOpacity, {
        toValue: showTabs ? 1 : 0,
        duration: 350,
        useNativeDriver: true,
      }),
      Animated.timing(tabsTranslateY, {
        toValue: showTabs ? 0 : -10,
        duration: 350,
        useNativeDriver: true,
      }),
    ]).start();
  }, [showTabs]);

  // Animate header title visibility
  useEffect(() => {
    Animated.timing(headerTitleOpacity, {
      toValue: showHeaderTitle ? 1 : 0,
      duration: 350,
      useNativeDriver: true,
    }).start();
  }, [showHeaderTitle]);

  const today = new Date();
  const dateString = today.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: '2-digit',
  });

  // const subtitleText = `If applied before ${dateString}, 09:00 pm GST`;
  const subtitleText = t('subtitle', { date: dateString });
  const showSubHeaderBar =
    showSubHeaderTitle && activeTab === 0 && isNearAboutSection && !isNearBottom;
  const defaultSubHeaderHeight = Platform.OS === 'ios' ? ScaleFont(55) : ScaleFont(55);
  const defaultTabsHeight = ScaleFont(50);
  const subHeaderHeight = subHeaderHeightRef.current || defaultSubHeaderHeight;
  const tabsHeight = tabsHeightRef.current || defaultTabsHeight;
  // Show tabs when showTabs is true (simplified condition)
  const stickyTabsVisible = showTabs;
  const stickyPaddingTop = stickyTabsVisible
    ? (showSubHeaderBar ? subHeaderHeight : 0) + tabsHeight
    : 0;


  // Animate CountryHeaderBar visibility (same pattern as tabs)
  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerBarOpacity, {
        toValue: showSubHeaderTitle && showSubHeaderBar ? 1 : 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(headerBarTranslateY, {
        toValue: showSubHeaderTitle && showSubHeaderBar ? 0 : -10,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();
  }, [showSubHeaderTitle, showSubHeaderBar]);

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
        
        if (!showTabs && scrollYValue > 150) {
          setShowTabs(true);
        } else if (showTabs && scrollYValue < 150) {
          setShowTabs(false);
        }
        
        // 👇 place chatbot visibility logic **here** (inside listener)
        const sampleVisaY = sectionYPositions.current['sampleVisa'];
        const sampleVisaHeight = sectionHeights.current['sampleVisa'] || 0;
        
        if (sampleVisaY !== undefined) {
          const sectionTop = sampleVisaY + 300; // buffer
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
        if (scrollYValue < 400) {
          console.log("####SCROLL123", scrollYValue)
          setActiveTab(0)
        }
        const aboutTop = sectionYPositions.current['about'] ?? 0;
        const aboutHeight = sectionHeights.current['about'] || ScaleFont(200);
        const aboutBottom = aboutTop + aboutHeight;
        const aboutBufferTop = Math.max(0, aboutTop - ScaleFont(80));
        const aboutBufferBottom = aboutBottom + ScaleFont(120);
        setIsNearAboutSection(prev => {
          const next =
          scrollYValue >= aboutBufferTop && scrollYValue <= aboutBufferBottom;
          return prev === next ? prev : next;
        });
        // console.error("####SCROLL", scrollYValue)
        if(scrollYValue<10){
          console.error("####SCROLL124", scrollYValue)
          
          setShowHeaderTitle(false);
        }

        setShowHeaderTitle(scrollYValue > 150);

        const headerHeight = Platform.OS === 'android' ? ScaleFont(159) : ScaleFont(180);
        const showThreshold = headerHeight * 0.7;
        const hideThresholdUp = headerHeight * 0.5;
        const hideThresholdDown = headerHeight * 2.5;

        const isScrollingDown = scrollYValue > lastScrollY.current;
        console.log("@@#showThreshold",showThreshold)
        console.log("@@#hideThresholdUp",hideThresholdUp)
        console.log("@@#hideThresholdDown",hideThresholdDown)



        if (showSubHeaderTitle) {
          if (scrollYValue <= hideThresholdUp || scrollYValue >= hideThresholdDown) {
            console.log("@@#Values",false)
            setShowSubHeaderTitle(false);
          }
        } else {
          if (scrollYValue >= showThreshold && scrollYValue < hideThresholdDown) {
            console.log("@@#Values",true)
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
        const nearBottom = contentSize.height - layoutMeasurement.height - scrollYValue < 100;
        setIsNearBottom(prev => (prev === nearBottom ? prev : nearBottom));

          // Check if we're at or near the bottom - automatically select FAQ (last section)
          if (nearBottom) {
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
            if (scrollYValue < 400) {
              return 0;
            }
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


  const scrollToSection = (index: number) => {
    const key = SECTIONS[index].key;
    const y = sectionYPositions.current[key];
    if (y !== undefined && y !== null && scrollViewRef.current) {
      let offset = y;
      if (stickyTabsVisible) {
        offset = y - (showSubHeaderBar ? subHeaderHeight : 0) - tabsHeight;
      } else if (showTabs) {
        offset = y - tabsHeight;
      }
      offset = Math.max(0, offset - 20) + ScaleFont(showSubHeaderBar ? 330 : 280);
      scrollViewRef?.current?.scrollTo({ y: offset, animated: true });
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
  
  useFocusEffect(
    useCallback(() => {
      const params: any = route.params || {};
      if (params.showToast && params.toastMessage) {
        setToastMessage(params.toastMessage);
        setToastType(params.toastType || 'success');
        setToastVisible(true);
        // Clear the params to prevent showing toast again
        navigation.setParams({
          ...params,
          showToast: false,
          toastMessage: undefined,
          toastType: undefined,
        } as any);
      }
    }, [route.params, navigation])
  );

  // Handlers for CountryHeaderBar
  const handleBackPress = () => {
    navigation.goBack();
  };

  const handleFavoritePress = async () => {
    setIsFavorite(prev => !prev);
    await trackEvent(EventConstants.VISA_WISHLIST_CLICK, {
      sku_id: '1234567890',
      destination: 'Test',
    });
    // TODO: Add favorite logic (API call, toast, etc.)
  };

  const handleSharePress = async () => {
    try {
      const shareUrl = `https://example.com/${headerData?.Name?.replace(/\s+/g, '-').toLowerCase()}`;
      const message = `Check out this amazing destination: ${headerData?.Name}! 🌍\n${subtitleText}\n\nLearn more here:\n${shareUrl}`;
      
      await Share.share({
        title: `Explore ${headerData?.Name}`,
        message,
        url: shareUrl,
      });
    } catch (error: any) {
      console.error('Share error:', error);
    }
  };

  // if (loading || !data) {
  //   return (
  //     <View style={styles.loadingContainer}>
  //       <ActivityIndicator size="large" color="#0080FF" />
  //     </View>
  //   );
  // }

  const handleComparePress = async () => {
    // Extract purposeCode from visaType (format: "PURPOSECODE • DURATION • ENTRY")
    const rawPurposeCode = visaInfo.purposeCode || (visaInfo.visaType ? visaInfo.visaType.split(' • ')[0] : undefined);
    // Clean purposeCode by removing "visa" suffix if present
    const cleanedPurposeCode = rawPurposeCode ? rawPurposeCode.replace(/\s+visa$/i, '').trim() : undefined;
    console.log("##CountryScreen - PurposeCode Values:", {
      raw: rawPurposeCode,
      cleaned: cleanedPurposeCode
    });

    await trackEvent(EventConstants.VISA_COMPARE_OPEN, {
      sku_id: '1234567890',
      destination: 'Test',
    });

    navigation.navigate("CompareVisaScreen", {
      entityId: B2C_ENTITY_ID,
      isoCode: selectedCountry?.code || 'DE',
      purposeCode: cleanedPurposeCode
    });
  };

  const futureDate = new Date();
  futureDate.setDate(today.getDate() + 3);

  const formattedDate = futureDate.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const handleApplyNow = async () => {
    const params = {
      sku_id: '1234567890', //if available
      amount: 500,
      currency: 'INR',
      destination: 'Test',
      total_steps: 3,
    };
    await trackEvent(EventConstants.VISA_APPLY_CLICK, params);
  };

  // 👇 Render function for tabs to avoid duplication
  const renderTabs = () => (
    <ScrollView
      ref={tabScrollViewRef}
      horizontal
      showsHorizontalScrollIndicator={false}
      bounces={false}
      contentContainerStyle={[
        styles.tabsScrollContent,
        Platform.OS === 'ios' && !showSubHeaderBar && { marginTop: ScaleFont(0) },
        {flexDirection: I18nManager.isRTL ? 'row-reverse' : 'row'},
      ]}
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

  const handleViewAllTerms = async() => {
    await trackEvent(EventConstants.VISA_TERMS_VIEW_ALL_CLICK, {
      sku_id: '1234567890',
      destination: 'Test',
    });
  };

  const handleViewFullList = async() => {
    await trackEvent(EventConstants.VISA_PRICE_INCLUSIONS_VIEW_CLICK, {
      sku_id: '1234567890',
      destination: 'Test',
    });
  };

  const handleViewAllDocuments = async() => {
    await trackEvent(EventConstants.VISA_DOCS_VIEW_ALL_CLICK, {
      sku_id: '1234567890',
      destination: 'Test',
    });
  };

  const handleViewAllSteps = async() => {
    await trackEvent(EventConstants.VISA_STEPS_VIEW_ALL_CLICK, {
      sku_id: '1234567890',
      destination: 'Test',
    });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent' }}>
      <View style={styles.container}>
        {/* Fixed Sub-Header Bar */}
        {showSubHeaderBar && (
          <View
            style={styles.stickySubHeader}
            onLayout={(event) => {
              subHeaderHeightRef.current = event.nativeEvent.layout.height;
            }}
          >
            {!headerLoading ? (
              <CountryHeader
                countryName={headerData?.Name}
                backgroundImage={headerData?.Images?.[0]?.Filename}
                subtitle={subtitleText}
                // badgeText={t('visa_badge') + " " + headerData?.GetVisaDays + t('days')}
                badgeText={t('visa_badge') + " " + headerData?.GetVisaDays + " " + t('days')}
                bannerText={headerData?.Label}
                showHeaderTitle={showHeaderTitle}
                showSubHeaderTitle={showSubHeaderTitle}
                showHeaderBar={showSubHeaderBar}
                hideImageBackground={showTabs}
                visaProcessed={headerData?.VisaProcessed}
                getVisaDays={headerData?.GetVisaDays}
                appliedBefore={headerData?.appliedBefore}
              />
            ) : (
              <CountryHeaderSkeleton />
            )}
          </View>
        )}

        {/* Fixed CountryHeaderBar - Same pattern as tabs */}
        {showSubHeaderTitle && showSubHeaderBar && (
          <Animated.View
            style={[
              styles.stickyHeaderBarContainer,
              {
                top: 0,
                opacity: headerBarOpacity,
                transform: [{ translateY: headerBarTranslateY }],
              },
            ]}
            onLayout={(event) => {
              // Optional: track height if needed
            }}
          >
            <CountryHeaderBar
              countryName={headerData?.Name || ''}
              isFavorite={isFavorite}
              onBack={handleBackPress}
              onLike={handleFavoritePress}
              onShare={handleSharePress}
            />
          </Animated.View>
        )}

        {/* Fixed Tabs */}
        {stickyTabsVisible && (
          <Animated.View
            style={[
              styles.stickyTabsContainer,
              {
                top: showSubHeaderBar
                  ? subHeaderHeight
                  : 0,
                opacity: tabsOpacity,
                transform: [{ translateY: tabsTranslateY }],
              },
            ]}
            onLayout={(event) => {
              tabsHeightRef.current = event.nativeEvent.layout.height;
            }}
          >
            {renderTabs()}
          </Animated.View>
        )}

        {/* Scrollable Content */}
        <Animated.ScrollView
          ref={scrollViewRef}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          onScroll={handleScroll}
          scrollEventThrottle={8}
          // stickyHeaderIndices={showTabs && !showSubHeaderTitle ? [1] : []}
        >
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
          {/* {showTabs && !showSubHeaderTitle && (
            <View style={styles.tabsContainer}>
              {renderTabs()}
            </View>
          )} */}

          {/* SECTIONS */}
          <Animated.View
            style={[
              styles.contentSectionsWrapper,
              {
                borderTopLeftRadius: borderRadius,
                borderTopRightRadius: borderRadius,
                backgroundColor: AppColors.white,
                overflow: 'hidden',
                marginTop: -ScaleFont(30),
                borderTopWidth: 1,
                borderTopColor: AppColors.white_016,
                zIndex: 10,
              }
            ]}
          >
            {/* About Visa */}
            <View onLayout={handleSectionLayout('about')}>
              <View style={styles.headerRow}>
                <Text style={styles.aboutText}>{t('about_visa')}</Text>
                <TouchableOpacity onPress={handleComparePress} style={{ flexDirection: 'row' }}>
                  <Image
                    source={Images.compareIcon}
                    style={[styles.icon, I18nManager.isRTL && { transform: [{ scaleX: -1 }] }]}
                  />
                  <Text style={styles.compareText}>{t('Compare')}</Text>
                </TouchableOpacity>
              </View>

              {hasVisaData ? (
                <VisaInfoCard
                  price={visaInfo.price}
                  visaType={visaInfo.visaType}
                  getDate={visaInfo.getDate}
                  validity={visaInfo.validity}
                  stayValidity={visaInfo.stayValidity}
                  countryName={selectedCountry?.name || t('country')}
                  onVisaUpdate={(updatedVisa) => {
                    // Extract purposeCode from visaType (format: "PURPOSECODE • DURATION • ENTRY") and preserve stayValidity
                    const extractedPurposeCode = updatedVisa.visaType?.split(' • ')[0] || visaInfo.purposeCode;
                    setVisaInfo({
                      ...updatedVisa,
                      purposeCode: extractedPurposeCode,
                      stayValidity: updatedVisa.stayValidity || visaInfo.stayValidity,
                      isPrimary: visaInfo.isPrimary,
                    });
                  }}
                  code={selectedCountry?.code || ''}
                  nationalityCode={selectedCountry?.nationalityCode}
                  residencyCode={selectedCountry?.residencyCode}
                  setToastVisible={(val)=>{
                    setToastType('info')
                    setToastVisible(val)}}
                  setToastMessage={setToastMessage}
                />
              ) : (
                <VisaInfoCardSkeleton />
              )}
            </View>

            <View onLayout={handleSectionLayout('whatsInThePrice')}>
              <WhatsInThePriceCard onPressViewFullList={handleViewFullList} />
            </View>

            {/* Documents Required */}
            <View onLayout={handleSectionLayout('documents')}>
              <DocumentsRequiredCard onPressViewAllDocuments={handleViewAllDocuments} />
            </View>

            <SecurityNote />

            {/* Important Things To Know Section */}
            <View onLayout={handleSectionLayout('importantThingsToKnow')}>
              <ImportantThingsToKnowCard onPressViewAllTerms={handleViewAllTerms} />
            </View>
            
            {/* How to Get */}
            <View onLayout={handleSectionLayout('howToGet')}>
              <HowToGetVisaSection
                countryName={selectedCountry?.name || t('country')}
                code={selectedCountry?.code || ''}
                nationality={selectedCountry?.nationality || t('country')}
                onPressViewAllSteps={handleViewAllSteps} />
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
          <StickyApplyNowBar
            hideChatbotLauncher={hideChatbotLauncher}
            isPrimary={visaInfo.isPrimary}
            hasVisaData={hasVisaData}
            loading={headerLoading}
            onApplyNow={handleApplyNow}
          />
        </View>

        {/* Toast Notification */}
        <CommonToast
          visible={toastVisible}
          message={toastMessage}
          onHide={handleToastHide}
          type={toastType}
        />
      </View>
    </SafeAreaView>
  );
};

export default CountryScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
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
    backgroundColor: AppColors.white,
  },
  stickySubHeader: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 0 : 0,
    left: 0,
    right: 0,
    zIndex: 100,
    // elevation: 100,
    // backgroundColor: '#fff',
  },
  stickyHeaderBarContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    backgroundColor: AppColors.white,
    zIndex: 1000,
    elevation: Platform.OS === 'android' ? 4 : 0,
    shadowColor: AppColors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  stickyTabsContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    backgroundColor: AppColors.white,
    paddingTop: ScaleFont(5),
    paddingBottom: ScaleFont(8),
    zIndex: 99,
    elevation: 100,
    borderBottomWidth: 1,
    marginTop:-2,
    borderBottomColor: AppColors.white_016,
  },
  scrollContent: {
    paddingBottom: ScaleFont(100),
    borderTopLeftRadius: ScaleFont(30),
    borderTopRightRadius: ScaleFont(30),
    // backgroundColor: 'red',
    
  },
  contentSectionsWrapper: {
    paddingHorizontal: ScaleFont(2),
    paddingTop: ScaleFont(30),
    borderTopLeftRadius: ScaleFont(30),
    borderTopRightRadius: ScaleFont(30),
    overflow: 'hidden',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: ScaleFont(28),

  },
  aboutText: {
    fontSize: ScaleFont(16),
    color: AppColors.blue_003,
    fontFamily: Fonts.PoppinsMedium,
  },
  compareText: {
    fontSize: ScaleFont(12),
    color: AppColors.blue_015,
    fontFamily: Fonts.PoppinsMedium,
    marginStart: ScaleFont(5),
    marginTop: ScaleFont(2)
  },
  tabsContainer: {
    backgroundColor: AppColors.white,
    paddingTop: ScaleFont(15),
    paddingBottom: ScaleFont(8),
    borderBottomWidth: 1,
    marginTop:-2,
    borderBottomColor: AppColors.white_016,
  },
  tabsScrollContent: {
    paddingHorizontal: ScaleFont(14),
    // flexGrow: 1,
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
    color: AppColors.black_047,
    fontFamily: Fonts.PoppinsRegular,
  },
  activeTabText: {
    color: AppColors.blue_015,
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
  },
  stickyBarContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    backgroundColor: AppColors.white,
    elevation: 8,
  },
  stickyChatBotContainer: {
    position: 'absolute',
    bottom: 200,
    right: 10,
    zIndex: 10,
  },
});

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
//   Image,
//   I18nManager,
// } from 'react-native';
// import CountryHeader from '../components/countryscreen/CountryHeader';
// import VisaInfoCard from '../components/countryscreen/VisaInfoCard';
// import DocumentsRequiredCard from '../components/countryscreen/DocumentsRequiredCard';
// import SecurityNote from '../components/countryscreen/SecurityNote';
// import { ScaleFont } from '../common/ScaleFonts';
// import { Fonts } from '../common/Fonts';
// import FaqSection from '../components/homescreen/FaqSection';
// import { fetchVisaInfo, VisaInfo } from '../services/visaInfoService';
// import StickyApplyNowBar from '../components/homescreen/StickyApplyNowBar';
// import HowToGetVisaSection from '../components/homescreen/HowToGetVisaSection';
// import WhatWillYouGetSection from '../components/homescreen/WhatWillYouGetSection';
// import CompanyHighlight from '../components/homescreen/CompanyHighlight';
// import { useNavigation, useRoute } from '@react-navigation/native';
// import { useTranslation } from 'react-i18next';
// import { NativeStackNavigationProp } from '@react-navigation/native-stack';
// import { RootStackParamList } from '../navigations/AppNavigator';
// import ApiService, { ENTITY_ID } from '../services/ApiService';
// import FaqSectionCountry from '../components/countryscreen/FaqSectionCountry';
// import VisaInfoCardSkeleton from '../components/skeletons/VisaInfoCardSkeleton';
// import CountryHeaderSkeleton from '../components/skeletons/CountryHeaderSkeleton';
// import CommonToast from '../common/CommonToast'

// const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');

// const CountryScreen: React.FC = () => {
//   const { t, i18n } = useTranslation();
//   const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

//   const [data, setData] = useState<VisaInfo | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [showTabs, setShowTabs] = useState(false);
//   const [activeTab, setActiveTab] = useState(0);
//   const [showHeaderTitle, setShowHeaderTitle] = useState(false);
//   const route = useRoute();
//   const { selectedCountry }: any = route.params || {};
//   const scrollViewRef = useRef<ScrollView>(null);
//   const tabScrollViewRef = useRef<ScrollView>(null);
//   const sectionYPositions = useRef<Record<string, number>>({});
//   const sectionHeights = useRef<Record<string, number>>({});
//   const [showSubHeaderTitle, setShowSubHeaderTitle] = useState(false);
//   const subHeaderHeightRef = useRef<number>(0);
//   const tabsHeightRef = useRef<number>(ScaleFont(50));
//   const lastScrollY = useRef<number>(0);
//   const tabWidthsRef = useRef<number[]>([]);
//   const [headerData, setHeaderData] = useState<any>(null);
//   const [headerLoading, setHeaderLoading] = useState(true);
//   const [visaSKUCode, setVisaSKUCode] = useState("");
//   const [hideChatbotLauncher, setHideChatbotLauncher] = useState(false);
//   const [visaInfo, setVisaInfo] = useState({
//     price: '',
//     visaType: '',
//     getDate: '',
//     validity: '',
//     purposeCode: '',
//     stayValidity: '',
//   });
//   const [toastVisible, setToastVisible] = useState(false);
//   const [toastMessage, setToastMessage] = useState('');
//   const [isNearAboutSection, setIsNearAboutSection] = useState(true);
//   const [isNearBottom, setIsNearBottom] = useState(false);

//   const handleToastHide = () => {
//     setToastVisible(false);
//   };

//   const SECTIONS = [
//     { key: 'about', label: t('about_visa') },
//     { key: 'documents', label: t('documents') },
//     { key: 'howToGet', label: `${t('how_to_get')} ${t('small_visa')}?` },
//     { key: 'companyHighlights', label: t('why_us') },
//     { key: 'sampleVisa', label: t('sample_visa') },
//     { key: 'faq', label: t('faqs') },
//   ];

//   const scrollY = useRef(new Animated.Value(0)).current;

//   const borderRadius = scrollY.interpolate({
//     inputRange: [0, 300],
//     outputRange: [30, 0],
//     extrapolate: 'clamp',
//   });
  

//   const scrollTabIntoView = (index: number) => {
//     if (tabScrollViewRef.current && tabWidthsRef.current.length > 0) {
//       let scrollPosition = 0;
//       for (let i = 0; i < index; i++) {
//         scrollPosition += (tabWidthsRef.current[i] || ScaleFont(100)) + ScaleFont(8);
//       }

//       const centerOffset = (SCREEN_WIDTH / 2) - ((tabWidthsRef.current[index] || ScaleFont(100)) / 2);
//       scrollPosition = Math.max(0, scrollPosition - centerOffset + ScaleFont(14));

//       tabScrollViewRef.current.scrollTo({
//         x: scrollPosition,
//         animated: true,
//       });
//     }
//   };

//   useEffect(() => {
//     let mounted = true;

//     const fetchData = async () => {
//       try {
//         const url = `v1/visa/destination/headerSection?isoCode2=${selectedCountry.code}&entityId=${ENTITY_ID}`;
//         const res: any = await ApiService.request(url, '', 'GET');

//         if (mounted && res?.Context?.StatusCode === 200) {
//           if (res?.Response?.VisaSkuDetail?.length > 0) {
//             setHeaderData(res.Response.CountryDetails);
//             const skuCode = res.Response.VisaSkuDetail[0].VisaSKU_Code;
//             const visaUrl = `v1/visa/sku/selectbycode?skucode=${skuCode}`;
//             const visaDetails: any = await ApiService.request(visaUrl, '', 'GET');

//             if (visaDetails?.context?.statusCode === 200 && visaDetails?.response?.length > 0) {
//               const detail = visaDetails.response.find((item: any) => item.isPrimary) || visaDetails.response[0];

//               const formattedVisa = {
//                 price: `₹${detail.skuPricing}`,
//                 visaType: `${detail.purposeCode} • ${detail.stayDuration} • ${detail.entryType}`,
//                 getDate: `${t('get_date')} ${new Date(detail.deliveryDate).toLocaleDateString(i18n.language === 'ar' ? 'ar-EG' : 'en-GB', {
//                   day: '2-digit',
//                   month: 'short',
//                   year: 'numeric',
//                 })}`,
//                 validity: `${detail.validity}`,
//                 stayValidity: detail.stayWindow ?? '',
//                 isPrimary: detail.isPrimary,
//                 purposeCode: detail.purposeCode || ''
//               };

//               setVisaInfo(formattedVisa);
//             }
//           }
//         }
//       } catch (error) {
//         console.error('Error fetching visa info:', error);
//       } finally {
//         if (mounted) {
//           setLoading(false);
//           setHeaderLoading(false);
//         }
//       }
//     };

//     fetchData();

//     return () => {
//       mounted = false;
//     };
//   }, [selectedCountry?.code, selectedCountry?.entityId]);

//   const handleSectionLayout = (key: string) => (event: any) => {
//     const { y, height } = event.nativeEvent.layout;
//     sectionYPositions.current[key] = y;
//     sectionHeights.current[key] = height;
//   };

//   const handleScroll = Animated.event(
//     [{ nativeEvent: { contentOffset: { y: scrollY } } }],
//     {
//       useNativeDriver: true,
//       listener: (event: any) => {
//         const scrollYValue = event.nativeEvent.contentOffset.y;
//         const isScrollingUp = scrollYValue < lastScrollY.current;
//         lastScrollY.current = scrollYValue;

//         // ===== TAB VISIBILITY =====
//         if (!showTabs && scrollYValue > 250) {
//           setShowTabs(true);
//         } else if (showTabs && scrollYValue <= 50) {
//           setShowTabs(false);
//           setActiveTab(0);
//           return;
//         }

//         // ===== EARLY RETURN FOR TOP SCROLL =====
//         if (scrollYValue < 400) {
//           setActiveTab(0);
//         }

//         // ===== CHATBOT VISIBILITY =====
//         const sampleVisaY = sectionYPositions.current['sampleVisa'];
//         const sampleVisaHeight = sectionHeights.current['sampleVisa'] || 0;

//         if (sampleVisaY !== undefined) {
//           const sectionTop = sampleVisaY - 150;
//           const sectionBottom = sampleVisaY + sampleVisaHeight + 150;

//           setHideChatbotLauncher(scrollYValue >= sectionTop && scrollYValue <= sectionBottom);
//         }

//         // ===== ABOUT SECTION CHECK =====
//         const aboutTop = sectionYPositions.current['about'] ?? 0;
//         const aboutHeight = sectionHeights.current['about'] || ScaleFont(200);
//         const aboutBottom = aboutTop + aboutHeight;
//         const aboutBufferTop = Math.max(0, aboutTop - ScaleFont(80));
//         const aboutBufferBottom = aboutBottom + ScaleFont(120);

//         const isNearAbout = scrollYValue >= aboutBufferTop && scrollYValue <= aboutBufferBottom;
//         setIsNearAboutSection(isNearAbout);

//         // ===== BOTTOM CHECK =====
//         const { contentSize, layoutMeasurement } = event.nativeEvent;
//         const nearBottom =
//           contentSize.height - layoutMeasurement.height - scrollYValue < 100;
//         setIsNearBottom(nearBottom);

//         // ===== HEADER TITLE =====
//         setShowHeaderTitle(scrollYValue > 150);

//         // ===== ACTIVE TAB DETECTION (single source of truth) =====
//         let computedActiveIndex = 0;

//         if (showTabs) {
//           let activeIndex = 0;
//           let bestMatch = { index: 0, distance: Infinity };
//           const viewportThreshold = 150;

//           if (nearBottom) {
//             const lastSectionIndex = SECTIONS.length - 1;
//             const lastSectionKey = SECTIONS[lastSectionIndex].key;
//             const lastSectionY = sectionYPositions.current[lastSectionKey];

//             if (
//               lastSectionY !== undefined &&
//               lastSectionY !== null &&
//               lastSectionY > 0
//             ) {
//               activeIndex = lastSectionIndex;
//             }
//           } else {
//             for (let i = 0; i < SECTIONS.length; i++) {
//               const key = SECTIONS[i].key;
//               const y = sectionYPositions.current[key];
//               const h = sectionHeights.current[key] || 0;

//               if (y !== undefined && y !== null && y > 0) {
//                 const sectionTop = y;
//                 const sectionBottom = y + h;
//                 const isLastSection = i === SECTIONS.length - 1;
//                 const threshold = isLastSection
//                   ? viewportThreshold + 200
//                   : viewportThreshold;

//                 if (
//                   scrollYValue >= sectionTop - threshold &&
//                   scrollYValue < sectionBottom + threshold
//                 ) {
//                   const distance = Math.abs(scrollYValue - sectionTop);

//                   if (distance < bestMatch.distance) {
//                     bestMatch = { index: i, distance };
//                   }

//                   if (scrollYValue >= sectionTop - 50) {
//                     activeIndex = i;
//                   }
//                 }
//               }
//             }

//             if (bestMatch.distance < Infinity) {
//               if (isScrollingUp) {
//                 const bestY =
//                   sectionYPositions.current[SECTIONS[bestMatch.index].key];
//                 if (bestY !== undefined && scrollYValue >= bestY - viewportThreshold) {
//                   activeIndex = bestMatch.index;
//                 }
//               } else {
//                 activeIndex = bestMatch.index;
//               }
//             }

//             if (bestMatch.distance === Infinity) {
//               for (let i = SECTIONS.length - 1; i >= 0; i--) {
//                 const key = SECTIONS[i].key;
//                 const y = sectionYPositions.current[key];
//                 if (y !== undefined && y !== null && y > 0) {
//                   const isLastSection = i === SECTIONS.length - 1;
//                   const threshold = isLastSection
//                     ? viewportThreshold + 200
//                     : viewportThreshold;

//                   if (scrollYValue >= y - threshold) {
//                     activeIndex = i;
//                     break;
//                   }
//                 }
//               }
//             }
//           }

//           const nextIndex = scrollYValue < 400 ? 0 : activeIndex;
//           computedActiveIndex = nextIndex;

//           setActiveTab(prevActiveTab => {
//             if (prevActiveTab !== nextIndex) {
//               scrollTabIntoView(nextIndex);
//               return nextIndex;
//             }
//             return prevActiveTab;
//           });
//         } else {
//           computedActiveIndex = 0;
//         }

//         // ===== SUB-HEADER VISIBILITY =====
//         const headerHeight =
//           Platform.OS === 'android' ? ScaleFont(359) : ScaleFont(380);
//         const aboutSectionStart =
//           sectionYPositions.current['about'] ?? headerHeight;

//         let shouldShowSubHeader = false;

//         // Show sub-header when scrolled past header but in "About Visa" section
//         if (computedActiveIndex === 0 && scrollYValue > headerHeight * 0.5) {
//           if (isScrollingUp) {
//             // When scrolling UP - show if past halfway through header
//             shouldShowSubHeader =
//               scrollYValue >= headerHeight * 0.5 &&
//               scrollYValue < aboutSectionStart + ScaleFont(250) &&
//               !nearBottom;
//           } else {
//             // When scrolling DOWN - show after 60% of header
//             shouldShowSubHeader =
//               scrollYValue >= headerHeight * 0.6 &&
//               scrollYValue < aboutSectionStart + ScaleFont(200) &&
//               isNearAbout &&
//               !nearBottom;
//           }
//         }

//         if (showSubHeaderTitle !== shouldShowSubHeader) {
//           setShowSubHeaderTitle(shouldShowSubHeader);
//         }
//       },
//     }
//   );

//   const today = new Date();
//   const dateString = today.toLocaleDateString('en-GB', {
//     day: '2-digit',
//     month: 'short',
//     year: '2-digit',
//   });

//   const subtitleText = t('subtitle', { date: dateString });
//   const showSubHeaderBar =
//     showSubHeaderTitle && isNearAboutSection && !isNearBottom;
//   const defaultSubHeaderHeight = Platform.OS === 'ios' ? ScaleFont(80) : ScaleFont(60);
//   const defaultTabsHeight = ScaleFont(50);
//   const subHeaderHeight = subHeaderHeightRef.current || defaultSubHeaderHeight;
//   const tabsHeight = tabsHeightRef.current || defaultTabsHeight;
//   const stickyTabsVisible =
//     showSubHeaderBar || (showSubHeaderTitle && showTabs && !isNearBottom);
//   const stickyPaddingTop = stickyTabsVisible
//     ? (showSubHeaderBar ? subHeaderHeight : 0) + tabsHeight
//     : 0;

//   const scrollToSection1 = (index: number) => {
//     const key = SECTIONS[index].key;
//     const y = sectionYPositions.current[key];
//     if (y !== undefined && y !== null && scrollViewRef.current) {
//       let offset = y;
//       if (stickyTabsVisible) {
//         offset = y - (showSubHeaderBar ? subHeaderHeight : 0) - tabsHeight;
//       } else if (showTabs) {
//         offset = y - tabsHeight;
//       }
//       offset = Math.max(0, offset - 20);
//       scrollViewRef.current.scrollTo({ y: offset, animated: true });
//       setActiveTab(index);
//       scrollTabIntoView(index);
//     }
//   };


//   const scrollToSection = (index: number) => {
//     const key = SECTIONS[index].key;
//     const y = sectionYPositions.current[key];
//     if (y !== undefined && y !== null && scrollViewRef.current) {
//       let offset = y;
//       if (stickyTabsVisible) {
//         offset = y - (showSubHeaderBar ? subHeaderHeight : 0) - tabsHeight;
//       } else if (showTabs) {
//         offset = y - tabsHeight;
//       }
//       offset = Math.max(0, offset - 20);
//       scrollViewRef.current.scrollTo({ y: offset, animated: true });
//       setActiveTab(index);
//       scrollTabIntoView(index);

//       // Hide sub-header when navigating away from "About" tab
//       if (index !== 0) {
//         setShowSubHeaderTitle(false);
//       }
//     }
//   };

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

//   // Hide sub-header when active tab is not "About Visa" (index 0)
//   useEffect(() => {
//     if (activeTab !== 0 && showSubHeaderTitle) {
//       setShowSubHeaderTitle(false);
//     }
//   }, [activeTab]);

//   const handleComparePress = () => {
//     const rawPurposeCode = visaInfo.purposeCode || (visaInfo.visaType ? visaInfo.visaType.split(' • ')[0] : undefined);
//     const cleanedPurposeCode = rawPurposeCode ? rawPurposeCode.replace(/\s+visa$/i, '').trim() : undefined;

//     navigation.navigate("CompareVisaScreen", {
//       entityId: ENTITY_ID,
//       isoCode: selectedCountry?.code || 'DE',
//       purposeCode: cleanedPurposeCode
//     });
//   };

//   const futureDate = new Date();
//   futureDate.setDate(today.getDate() + 3);

//   const formattedDate = futureDate.toLocaleDateString('en-GB', {
//     day: 'numeric',
//     month: 'short',
//     year: 'numeric',
//   });

//   const renderTabs = () => (
//     <ScrollView
//       ref={tabScrollViewRef}
//       horizontal
//       showsHorizontalScrollIndicator={false}
//       bounces={false}
//       contentContainerStyle={[
//         styles.tabsScrollContent,
//         Platform.OS === 'ios' && !showSubHeaderBar && { marginTop: ScaleFont(20) }
//       ]}
//     >
//       {SECTIONS.map((section, index) => (
//         <TouchableOpacity
//           key={section.key}
//           style={[
//             styles.tabItem,
//             activeTab === index && styles.activeTabItem,
//           ]}
//           onPress={() => scrollToSection(index)}
//           onLayout={(e) => {
//             tabWidthsRef.current[index] = e.nativeEvent.layout.width;
//           }}
//         >
//           <Text
//             style={[
//               styles.tabText,
//               activeTab === index && styles.activeTabText,
//             ]}
//           >
//             {section.label}
//           </Text>
//         </TouchableOpacity>
//       ))}
//     </ScrollView>
//   );

//   return (
//     <View style={styles.container}>
//       {/* Fixed Sub-Header Bar */}
//       {showSubHeaderBar && (
//         <View
//           style={styles.stickySubHeader}
//           onLayout={(event) => {
//             subHeaderHeightRef.current = event.nativeEvent.layout.height;
//           }}
//         >
//           {!headerLoading ? (
//             <CountryHeader
//               countryName={headerData?.Name}
//               backgroundImage={headerData?.Images?.[0]?.Filename}
//               subtitle={subtitleText}
//               badgeText={t('visa_badge') + " " + headerData?.GetVisaDays + " " + t('days')}
//               bannerText={headerData?.Label}
//               showHeaderTitle={showHeaderTitle}
//               showSubHeaderTitle={showSubHeaderTitle}
//               showHeaderBar={true}
//               hideImageBackground={showTabs}
//               visaProcessed={headerData?.VisaProcessed}
//               getVisaDays={headerData?.GetVisaDays}
//               appliedBefore={headerData?.appliedBefore}
//             />
//           ) : (
//             <CountryHeaderSkeleton />
//           )}
//         </View>
//       )}

//       {/* Fixed Tabs */}
//       {stickyTabsVisible && (
//         <View
//           style={[
//             styles.stickyTabsContainer,
//             {
//               top: showSubHeaderBar ? subHeaderHeight : 0,
//             },
//           ]}
//           onLayout={(event) => {
//             tabsHeightRef.current = event.nativeEvent.layout.height;
//           }}
//         >
//           {renderTabs()}
//         </View>
//       )}

//       {/* Scrollable Content */}
//       <Animated.ScrollView
//         ref={scrollViewRef}
//         showsVerticalScrollIndicator={false}
//         contentContainerStyle={
//           stickyPaddingTop > 0
//             ? { ...styles.scrollContent, paddingTop: stickyPaddingTop }
//             : styles.scrollContent
//         }
//         onScroll={handleScroll}
//         scrollEventThrottle={8}
//         stickyHeaderIndices={showTabs && !showSubHeaderTitle ? [1] : []}
//       >
//         {!headerLoading ? (
//           <CountryHeader
//             countryName={headerData?.Name}
//             backgroundImage={headerData?.Images?.[0]?.Filename}
//             subtitle={subtitleText}
//             badgeText={t('visa_badge') + " " + headerData?.GetVisaDays + " " + t('days')}
//             bannerText={headerData?.Label}
//             showHeaderTitle={showHeaderTitle}
//             showSubHeaderTitle={false}
//             hideImageBackground={showTabs}
//             visaProcessed={headerData?.VisaProcessed}
//             getVisaDays={headerData?.GetVisaDays}
//             appliedBefore={headerData?.appliedBefore}
//           />
//         ) : (
//           <CountryHeaderSkeleton />
//         )}

//         {/* Jump-to Tabs */}
//         {showTabs && !showSubHeaderTitle && (
//           <View style={styles.tabsContainer}>
//             {renderTabs()}
//           </View>
//         )}

//         {/* SECTIONS */}
//         <Animated.View
//           style={[
//             styles.contentSectionsWrapper,
//             {
//               borderTopLeftRadius: borderRadius,
//               borderTopRightRadius: borderRadius,
//               backgroundColor: '#fff',
//               overflow: 'hidden',
//               marginTop: Platform.OS === 'android' ? -ScaleFont(30) : -ScaleFont(30),
//               borderTopWidth: 1,
//               borderTopColor: '#E5E5E5',
//             }
//           ]}
//         >
//           {/* About Visa */}
//           <View onLayout={handleSectionLayout('about')}>
//             <View style={styles.headerRow}>
//               <Text style={styles.aboutText}>{t('about_visa')}</Text>
//               <TouchableOpacity onPress={handleComparePress} style={{ flexDirection: 'row' }}>
//                 <Image
//                   source={require('../assets/compare_icon.png')}
//                   style={[styles.icon, I18nManager.isRTL && { transform: [{ scaleX: -1 }] }]}
//                 />
//                 <Text style={styles.compareText}>{t('Compare')}</Text>
//               </TouchableOpacity>
//             </View>

//             {visaInfo.price ? (
//               <VisaInfoCard
//                 price={visaInfo.price}
//                 visaType={visaInfo.visaType}
//                 getDate={visaInfo.getDate}
//                 validity={visaInfo.validity}
//                 stayValidity={visaInfo.stayValidity}
//                 countryName={selectedCountry?.name || t('country')}
//                 onVisaUpdate={(updatedVisa) => {
//                   const extractedPurposeCode = updatedVisa.visaType?.split(' • ')[0] || visaInfo.purposeCode;
//                   setVisaInfo({
//                     ...updatedVisa,
//                     purposeCode: extractedPurposeCode,
//                     stayValidity: updatedVisa.stayValidity || visaInfo.stayValidity
//                   });
//                 }}
//                 code={selectedCountry?.code || ''}
//                 setToastVisible={setToastVisible}
//                 setToastMessage={setToastMessage}
//               />
//             ) : (
//               <VisaInfoCardSkeleton />
//             )}
//           </View>

//           {/* Documents Required */}
//           <View onLayout={handleSectionLayout('documents')}>
//             <DocumentsRequiredCard />
//           </View>

//           <SecurityNote />

//           {/* How to Get */}
//           <View onLayout={handleSectionLayout('howToGet')}>
//             <HowToGetVisaSection
//               countryName={selectedCountry?.name || t('country')}
//               code={selectedCountry?.code || ''}
//               nationality={selectedCountry?.nationality || t('country')} />
//           </View>

//           {/* Company Highlight */}
//           <View onLayout={handleSectionLayout('companyHighlights')}>
//             <CompanyHighlight />
//           </View>

//           {/* Sample Visa */}
//           <View onLayout={handleSectionLayout('sampleVisa')}>
//             <WhatWillYouGetSection
//               code={selectedCountry?.code || ''}
//             />
//           </View>

//           {/* FAQs */}
//           <View onLayout={handleSectionLayout('faq')}>
//             <FaqSectionCountry items={selectedCountry} />
//           </View>
//         </Animated.View>
//       </Animated.ScrollView>

//       {/* Sticky Elements */}
//       <View style={styles.stickyBarContainer}>
//         <StickyApplyNowBar hideChatbotLauncher={hideChatbotLauncher} />
//       </View>

//       {/* Toast Notification */}
//       <CommonToast
//         visible={toastVisible}
//         message={toastMessage}
//         onHide={handleToastHide}
//       />
//     </View>
//   );
// };

// export default CountryScreen;

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#fff',
//   },
//   icon: {
//     width: ScaleFont(20),
//     height: ScaleFont(20),
//     resizeMode: 'contain',
//   },
//   loadingContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     backgroundColor: '#fff',
//   },
//   stickySubHeader: {
//     position: 'absolute',
//     top: Platform.OS === 'ios' ? 0 : 0,
//     left: 0,
//     right: 0,
//     zIndex: 100,
//   },
//   stickyTabsContainer: {
//     position: 'absolute',
//     left: 0,
//     right: 0,
//     backgroundColor: 'white',
//     paddingTop: ScaleFont(5),
//     paddingBottom: ScaleFont(8),
//     zIndex: 99,
//     elevation: 100,
//     borderBottomWidth: 1,
//     borderBottomColor: '#E5E5E5',
//   },
//   scrollContent: {
//     paddingBottom: ScaleFont(100),
//   },
//   contentSectionsWrapper: {
//     paddingTop: ScaleFont(30),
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
//     marginStart: ScaleFont(5),
//     marginTop: ScaleFont(2)
//   },
//   tabsContainer: {
//     backgroundColor: '#fff',
//     paddingTop: ScaleFont(15),
//     paddingBottom: ScaleFont(8),
//     borderBottomWidth: 1,
//     borderBottomColor: '#E5E5E5',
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
