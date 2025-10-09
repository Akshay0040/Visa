import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator } from 'react-native-paper';
import { fetchVisaInfo, type VisaInfo } from '../services/visaInfoService';
import HowToApplySection from '../components/homescreen/HowToApplySection';
import WhyChooseSection from '../components/homescreen/WhyChooseSection';
import TestimonialsCarousel from '../components/homescreen/TestimonialsCarousel';
import FaqSection from '../components/homescreen/FaqSection';
import FooterSection from '../components/homescreen/FooterSection';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import BannerSection from '../components/homescreen/BannerSection';
import NationalityWidget from '../components/homescreen/NationalityWidget';
import TopDestinations from '../components/homescreen/TopDestinations';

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

  if (loading || !data) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.container}>
          <BannerSection />
          <TopDestinations/>
          <NationalityWidget/> 
          <HowToApplySection items={data.howToApply} />
          <WhyChooseSection items={data.whyChooseMusafir} />
          <TestimonialsCarousel />
          <FaqSection items={data.faq} />
          <FooterSection data={data.footer} />
        </View>
      </ScrollView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: { paddingBottom: 24, backgroundColor: '#fff' },
  container: { paddingBottom: 10, backgroundColor: '#fff' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});

export default VisaInfoSection;
