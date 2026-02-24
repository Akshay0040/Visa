import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  Platform,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { fetchVisaInfo, type VisaInfo } from '../services/visaInfoService';
import Svg, { Defs, LinearGradient, Stop, Path } from 'react-native-svg';
import { ScaleFont } from '../common/ScaleFonts';

// Sections
import BannerSection from '../components/homescreen/BannerSection';
import TopDestinations from '../components/homescreen/TopDestinations';
import NationalityWidget from '../components/homescreen/NationalityWidget';
import HowToApplySection from '../components/homescreen/HowToApplySection';
import WhyChooseSection from '../components/homescreen/WhyChooseSection';
import TestimonialsCarousel from '../components/homescreen/TestimonialsCarousel';
import FaqSection from '../components/homescreen/FaqSection';
import FooterSection from '../components/homescreen/FooterSection';
import Navbar from '../components/homescreen/Navbar';

// Skeleton
import BannerSkeleton from '../components/skeletons/BannerSkeleton';
import TopDestinationsSkeleton from '../components/skeletons/TopDestinationsSkeleton';
import NationalityWidgetSkeleton from '../components/skeletons/NationalityWidgetSkeleton';
import HowToApplySkeleton from '../components/skeletons/HowToApplySkeleton';
import WhyChooseSkeleton from '../components/skeletons/WhyChooseSkeleton';
import TestimonialsSkeleton from '../components/skeletons/TestimonialsSkeleton';
import FaqSkeleton from '../components/skeletons/FaqSkeleton';
import FooterSkeleton from '../components/skeletons/FooterSkeleton';
import ChatbotLauncher from '../components/homescreen/ChatbotLauncher';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigations/AppNavigator';
import { AppColors } from '../common/Colors';

const { width } = Dimensions.get('window');
const CORNER_RADIUS = 30;

const VisaInfoSection: React.FC = () => {
  const [data, setData] = useState<VisaInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const insets = useSafeAreaInsets();
  const [navbarHeight, setNavbarHeight] = useState(0);
  const [bannerHeight, setBannerHeight] = useState(0);
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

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

  const handleScroll = (event: any) => {
    const scrollY = event.nativeEvent.contentOffset.y;
    // Show navbar only when scrolling to top destinations section (after banner)
    setIsScrolled(scrollY > bannerHeight);
  };

  // Generate SVG path for rectangle with only bottom corners rounded
  const getBottomRoundedPath = (w: number, h: number, r: number) => {
    return `
      M0,0 
      H${w}
      V${h - r}
      Q${w},${h} ${w - r},${h}
      H${r}
      Q0,${h} 0,${h - r}
      Z
    `;
  };

  return (
    <SafeAreaProvider>
      <View style={styles.wrapper}>
        {/* Sticky Navbar - Only visible when scrolled */}
        {isScrolled && (
          <View
            style={[styles.stickyNavbar, { paddingTop: insets.top }]}
            onLayout={event => {
              const { height } = event.nativeEvent.layout;
              // Only count the actual content height, not including extra padding
              const contentHeight = height - insets.top;
              setNavbarHeight(contentHeight + insets.top);
            }}
          >
            {/* Gradient background with rounded bottom corners */}
            <View
              style={[
                styles.gradientContainer,
                { height: navbarHeight || 100 },
              ]}
            >
              <Svg height={navbarHeight || 100} width={width}>
                <Defs>
                  <LinearGradient
                    id="stickyGrad"
                    x1="0%"
                    y1="100%"
                    x2="100%"
                    y2="0%"
                  >
                    <Stop offset="0%" stopColor={AppColors.purple_003} stopOpacity="0.2" />
                    <Stop offset="35%" stopColor={AppColors.cyan_001} stopOpacity="0.4" />
                    <Stop offset="150%" stopColor={AppColors.purple_001} stopOpacity="0.2" />
                  </LinearGradient>
                  <LinearGradient
                    id="inspireBorderGrad"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="0%"
                  >
                    <Stop offset="0%" stopColor={AppColors.purple_001} />
                    <Stop offset="100%" stopColor={AppColors.blue_034} />
                  </LinearGradient>
                </Defs>
                {/* White background first */}
                <Path
                  d={getBottomRoundedPath(
                    width,
                    navbarHeight || 100,
                    CORNER_RADIUS,
                  )}
                  fill={AppColors.white}
                />
                {/* Gradient overlay */}
                <Path
                  d={getBottomRoundedPath(
                    width,
                    navbarHeight || 100,
                    CORNER_RADIUS,
                  )}
                  fill="url(#stickyGrad)"
                />
                {/* Bottom border as filled 1.5px strip - creates consistent visual width */}
                <Path
                  d={`M0,${(navbarHeight || 100) - CORNER_RADIUS}
                      Q0,${navbarHeight || 100} ${CORNER_RADIUS},${
                    navbarHeight || 100
                  }
                      L${width - CORNER_RADIUS},${navbarHeight || 100}
                      Q${width},${navbarHeight || 100} ${width},${
                    (navbarHeight || 100) - CORNER_RADIUS
                  }
                      L${width},${(navbarHeight || 100) - CORNER_RADIUS - 1.5}
                      Q${width},${(navbarHeight || 100) - 1.5} ${
                    width - (CORNER_RADIUS - 0.75)
                  },${(navbarHeight || 100) - 1.5}
                      L${CORNER_RADIUS - 0.75},${(navbarHeight || 100) - 1.5}
                      Q0,${(navbarHeight || 100) - 1.5} 0,${
                    (navbarHeight || 100) - CORNER_RADIUS - 1.5
                  }
                      Z`}
                  fill="url(#inspireBorderGrad)"
                />
              </Svg>
            </View>
            {/* Navbar content */}
            <View style={styles.navbarContent}>
              <Navbar isScrolled={true} />
            </View>
          </View>
        )}

        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          onScroll={handleScroll}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.container}>
            {/* ✅ Banner skeleton during loading */}
            {loading ? (
              <BannerSkeleton />
            ) : (
              <View
                onLayout={event => {
                  const { height } = event.nativeEvent.layout;
                  setBannerHeight(height);
                }}
              >
                <BannerSection />
              </View>
            )}
            {loading ? <TopDestinationsSkeleton /> : <TopDestinations />}
            {/* {loading ? <OfferSkeleton /> : <OfferSection />} */}
            {loading ? <NationalityWidgetSkeleton /> : <NationalityWidget />}
            {loading || !data ? (
              <HowToApplySkeleton />
            ) : (
              <HowToApplySection items={data.howToApply} />
            )}
            {loading || !data ? (
              <WhyChooseSkeleton />
            ) : (
              <WhyChooseSection items={data.whyChooseMusafir} />
            )}
            {loading ? <TestimonialsSkeleton /> : <TestimonialsCarousel />}
            {loading || !data ? (
              <FaqSkeleton />
            ) : (
              <FaqSection items={data.faq} />
            )}
            {loading || !data ? (
              <FooterSkeleton />
            ) : (
              <FooterSection data={data.footer} />
            )}
          </View>
        </ScrollView>
        {/* ✅ Sticky Chatbot Launcher */}
        {isScrolled && <View style={styles.chatbotLauncherFixed}>
          <ChatbotLauncher fromLauncher={false} />
        </View>}
      </View>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: AppColors.white,
  },
  container: {
    backgroundColor: AppColors.white,
  },
  stickyNavbar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    paddingHorizontal: ScaleFont(12),
    backgroundColor: AppColors.white,
    paddingBottom: 0,
  },
  gradientContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    overflow: 'hidden',
    zIndex: 0,
  },
  navbarContent: {
    zIndex: 1,
    paddingTop: 0,
    paddingBottom: 0,
    marginTop: 0,
    marginBottom: 0,
  },
  chatbotLauncherFixed: {
    position: 'absolute',
    bottom: 80,
    right: 10,
    zIndex: 2000,
  },
});

export default VisaInfoSection;
