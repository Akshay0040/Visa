import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import {
  SafeAreaProvider,
} from 'react-native-safe-area-context';
import { fetchVisaInfo, type VisaInfo } from '../services/visaInfoService';

// Sections
import BannerSection from '../components/homescreen/BannerSection';
import WhereCanITravelEasilySection from '../components/homescreen/WhereCanITravelEasilySection';
import TopDestinations from '../components/homescreen/TopDestinations';
import NationalityWidget from '../components/homescreen/NationalityWidget';
import HowToApplySection from '../components/homescreen/HowToApplySection';
import WhyChooseSection from '../components/homescreen/WhyChooseSection';
import TestimonialsCarousel from '../components/homescreen/TestimonialsCarousel';
import FaqSection from '../components/homescreen/FaqSection';
import FooterSection from '../components/homescreen/FooterSection';
import OffersSection from '../components/homescreen/OffersSection';
import AddNationalityBanner from '../components/homescreen/AddNationalityBanner';

// Skeleton
import BannerSkeleton from '../components/skeletons/BannerSkeleton';
import TopDestinationsSkeleton from '../components/skeletons/TopDestinationsSkeleton';
import NationalityWidgetSkeleton from '../components/skeletons/NationalityWidgetSkeleton';
import HowToApplySkeleton from '../components/skeletons/HowToApplySkeleton';
import WhyChooseSkeleton from '../components/skeletons/WhyChooseSkeleton';
import TestimonialsSkeleton from '../components/skeletons/TestimonialsSkeleton';
import FaqSkeleton from '../components/skeletons/FaqSkeleton';
import FooterSkeleton from '../components/skeletons/FooterSkeleton';
import OfferSkeleton from '../components/skeletons/OfferSkeleton';
import ChatbotLauncher from '../components/homescreen/ChatbotLauncher';
import { AppColors } from '../common/Colors';
import B2CDomainSwitcher from '../components/homescreen/B2CDomainSwitcher';

const VisaInfoSection: React.FC = () => {
  const [data, setData] = useState<VisaInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const [bannerHeight, setBannerHeight] = useState(0);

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

  return (
    <SafeAreaProvider>
      <View style={styles.wrapper}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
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
            {!loading && <WhereCanITravelEasilySection />}
            {loading ? <TopDestinationsSkeleton /> : <TopDestinations />}
            {loading ? <OfferSkeleton /> : <OffersSection />}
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
        <AddNationalityBanner />
        <B2CDomainSwitcher />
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
  scrollContent: {
    backgroundColor: AppColors.white,
  },
  chatbotLauncherFixed: {
    position: 'absolute',
    bottom: 80,
    right: 10,
    zIndex: 2000,
  },
});

export default VisaInfoSection;
