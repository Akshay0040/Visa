import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { fetchVisaInfo, type VisaInfo } from '../services/visaInfoService';

// Sections
import BannerSection from '../components/homescreen/BannerSection';
import TopDestinations from '../components/homescreen/TopDestinations';
import NationalityWidget from '../components/homescreen/NationalityWidget';
import HowToApplySection from '../components/homescreen/HowToApplySection';
import WhyChooseSection from '../components/homescreen/WhyChooseSection';
import TestimonialsCarousel from '../components/homescreen/TestimonialsCarousel';
import FaqSection from '../components/homescreen/FaqSection';
import FooterSection from '../components/homescreen/FooterSection';

// Skeleton
import BannerSkeleton from '../components/skeletons/BannerSkeleton';
import TopDestinationsSkeleton from '../components/skeletons/TopDestinationsSkeleton';
import OfferSkeleton from '../components/skeletons/OfferSkeleton';
import NationalityWidgetSkeleton from '../components/skeletons/NationalityWidgetSkeleton';
import HowToApplySkeleton from '../components/skeletons/HowToApplySkeleton';
import WhyChooseSkeleton from '../components/skeletons/WhyChooseSkeleton';
import TestimonialsSkeleton from '../components/skeletons/TestimonialsSkeleton';
import FaqSkeleton from '../components/skeletons/FaqSkeleton';
import FooterSkeleton from '../components/skeletons/FooterSkeleton';

const VisaInfoSection: React.FC = () => {
  const [data, setData] = useState<VisaInfo | null>(null);
  const [loading, setLoading] = useState(true);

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

  return (
    <SafeAreaProvider>
      <ScrollView contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag">
        <View style={styles.container}>
          {/* ✅ Banner skeleton during loading */}
          {loading ? <BannerSkeleton /> : <BannerSection />}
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
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: { backgroundColor: '#fff', paddingBottom: 40 },
});

export default VisaInfoSection;
