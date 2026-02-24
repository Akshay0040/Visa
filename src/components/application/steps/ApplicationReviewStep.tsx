import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { ScaleFont } from '../../../common/ScaleFonts';
import { Fonts } from '../../../common/Fonts';
import TravelerDetailsList from '../applicationComponents/TravelerDetailsList';
import TravelItineraryBox from '../applicationComponents/TravelItineraryBox';
import WhyChooseReview from '../applicationComponents/WhyChooseMusafirReview';
import { Traveler } from '../../../utils/travelers';
import { useTranslation } from 'react-i18next';
import { Images } from '../../../assets/images';
import WhatWillYouGetReviewSection from '../applicationComponents/WhatWillYouGetReviewSection';
import { AppColors } from '../../../common/Colors';
interface ApplicationReviewStepProps {
  travelers: Traveler[];
  itinerary: {
    country?: string;
    visaType?: string;
    dates?: string;
  };
  whyChooseMusafir: any[];
  onAddTraveler: () => void; // ✅ typed callback
  onEditTraveler?: (index: number, traveler: Traveler) => void; // ✅ optional callback
  onViewTraveler?: (index: number, traveler: Traveler) => void; // ✅ optional callback
  onDeleteTraveler?: (index: number, traveler: Traveler) => void; // ✅ optional callback
}

const ApplicationReviewStep: React.FC<ApplicationReviewStepProps> = ({
  travelers,
  itinerary,
  whyChooseMusafir,
  onAddTraveler,
  onEditTraveler,
  onViewTraveler,
  onDeleteTraveler,
}) => {
  const { t } = useTranslation();
  const safeTravelers: Traveler[] = Array.isArray(travelers) ? travelers : [];
  const safeItinerary = {
    country: itinerary?.country ?? '',
    visaType: itinerary?.visaType ?? '',
    dates: itinerary?.dates ?? '',
  };
  const safeWhyChoose: any[] = Array.isArray(whyChooseMusafir)
    ? whyChooseMusafir
    : [];

  const handleEditTraveler = (index: number) => {
    if (onEditTraveler) {
      const traveler = safeTravelers[index];
      if (traveler) {
        onEditTraveler(index, traveler);
      }
    }
  };

  const handleViewTraveler = (index: number) => {
    if (onViewTraveler) {
      const traveler = safeTravelers[index];
      if (traveler) {
        onViewTraveler(index, traveler);
      }
    }
  };

  const handleDeleteTraveler = (index: number) => {
    if (onDeleteTraveler) {
      const traveler = safeTravelers[index];
      if (traveler) {
        onDeleteTraveler(index, traveler);
      }
    }
  };

  // 🗓 Generate today's date dynamically
  const today = new Date();

  // Example: show +5 days from today (optional)
  const visaDate = new Date(today);
  visaDate.setDate(today.getDate() + 5);

  // Format date as "11 Nov 2025"
  const formattedDate = visaDate.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  return (
    <View style={styles.container}>
      {/* ✅ Visa guaranteed box */}
      <View style={styles.successBox}>
        <Image
          source={Images.productIcon}
          style={styles.successIcon}
        />
        <Text style={styles.successText}>
          {t('visa_guaranteed_on', { date: formattedDate })}
        </Text>
      </View>

      {/* ✅ Traveler Section */}
      {/* ✅ Traveler Details Component */}
      <TravelerDetailsList
        travelers={safeTravelers}
        onEditPress={handleEditTraveler}
        onViewPress={handleViewTraveler}
        onDeletePress={handleDeleteTraveler}
        onAddTraveler={onAddTraveler}
      />

      {/* ✅ Travel Itinerary */}
      <TravelItineraryBox
        country={safeItinerary.country}
        visaType={safeItinerary.visaType}
        dates={safeItinerary.dates}
      />

      {/* Sample Visa */}
      <View>
        <WhatWillYouGetReviewSection />
      </View>

      <WhyChooseReview items={safeWhyChoose as any} />
    </View>
  );
};

export default ApplicationReviewStep;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: ScaleFont(30),
    paddingVertical: ScaleFont(5),
  },

  successBox: {
    flexDirection: 'row',
    backgroundColor: AppColors.green_001,
    padding: ScaleFont(12),
    borderRadius: ScaleFont(12),
    marginBottom: ScaleFont(20),
    alignItems: 'center',
  },
  successIcon: {
    width: ScaleFont(20),
    height: ScaleFont(20),
    marginRight: ScaleFont(8),
  },
  successText: {
    color: AppColors.green_002,
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(14),
    marginTop: ScaleFont(2),
  },

  sectionTitle: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(14),
    color: AppColors.blue_003,
    marginBottom: ScaleFont(10),
  },

  travelerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: AppColors.blue_030,
    padding: ScaleFont(12),
    borderRadius: ScaleFont(10),
    marginBottom: ScaleFont(10),
  },
  travelerName: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(13),
    color: AppColors.blue_003,
  },
  addTraveler: {
    color: AppColors.blue_015,
    fontFamily: Fonts.PoppinsMedium,
    marginTop: 4,
    marginBottom: 20,
    textAlign: 'center',
  },

  infoBox: {
    backgroundColor: AppColors.blue_030,
    padding: ScaleFont(15),
    borderRadius: ScaleFont(10),
  },
  label: { color: AppColors.white_004, fontFamily: Fonts.PoppinsRegular, marginTop: 6 },
  value: { color: AppColors.blue_003, fontFamily: Fonts.PoppinsMedium },
});
