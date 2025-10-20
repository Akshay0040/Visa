import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Linking,
  StyleSheet,
  Image,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';

const CompanyHighlight = () => {
  const [brandingData] = useState({
    mainBranding: '10+ years of visa expertise',
    trustBanner: 'Trusted by 50,000+ travelers for faster visa approvals',
    valuePropositions: [
      {
        title: 'Step by step guidance',
        description: 'From eligibility, we guide you throughout the process',
      },
      {
        title: 'Fast track documents',
        description: 'Our AI-powered system speeds up your application',
      },
      {
        title: '100% safe & secure',
        description: 'Your data is protected with bank-level encryption',
      },
    ],
    contactDetails: {
      whatsapp: '+1234567890',
      phone: '+1234567890',
      email: 'support@visaservice.com',
    },
  });

  const handleWhatsApp = () => {
    const phoneNumber = brandingData.contactDetails.whatsapp.replace(/\+/g, '');
    Linking.openURL(`whatsapp://send?phone=${phoneNumber}`);
  };

  const handleCall = () => {
    Linking.openURL(`tel:${brandingData.contactDetails.phone}`);
  };

  const handleEmail = () => {
    Linking.openURL(`mailto:${brandingData.contactDetails.email}`);
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#D6E9ED', '#BADEF4', '#CDD2ED', '#E2E1F0']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradientContainer}
      >
        {/* Main Branding */}
        <View style={styles.brandingSection}>
          <Text style={styles.mainBrandingText}>
            {brandingData.mainBranding}
          </Text>

          {/* Trust Banner - Full Width Wrapped */}
          <View style={styles.trustBannerContainer}>
            <View style={styles.trustBanner}>
              <Image
                source={require('../../assets/yellow_star.png')}
                style={styles.starIcon}
              />
              <Text style={styles.trustBannerText}>
                {brandingData.trustBanner}
              </Text>
              <Image
                source={require('../../assets/yellow_star.png')}
                style={styles.starIcon}
              />
            </View>
          </View>
        </View>

        {/* Horizontal Scroller for Value Propositions */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollViewContent}
          snapToInterval={296}
          decelerationRate="fast"
          style={styles.scrollView}
        >
          {brandingData.valuePropositions.map((item, index) => (
            <View key={index} style={styles.valueCard}>
              <View style={styles.cardImageContainer}>
                <Image
                  source={require('../../assets/stair_step.png')}
                  style={styles.cardImage}
                />
              </View>

              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardDescription}>{item.description}</Text>
            </View>
          ))}
        </ScrollView>

        {/* Communication Buttons */}
        <View style={styles.communicationButtons}>
          <TouchableOpacity
            onPress={handleWhatsApp}
            style={styles.iconButton}
            activeOpacity={0.7}
          >
            <Image
              source={require('../../assets/whatsapp.png')}
              style={styles.starIcon}
            />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleCall}
            style={styles.iconButton}
            activeOpacity={0.7}
          >
            <Image
              source={require('../../assets/phone.png')}
              style={styles.starIcon}
            />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleEmail}
            style={styles.iconButton}
            activeOpacity={0.7}
          >
            <Image
              source={require('../../assets/email.png')}
              style={styles.starIcon}
            />
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignSelf: 'center',
    paddingHorizontal: ScaleFont(28),
    paddingVertical: ScaleFont(10),
    marginVertical: ScaleFont(10),
  },
  gradientContainer: {
    borderRadius: ScaleFont(24),
    overflow: 'hidden',
    paddingVertical: ScaleFont(20),
  },
  brandingSection: {
    paddingHorizontal: ScaleFont(24),
    alignItems: 'center',
  },
  mainBrandingText: {
    fontSize: ScaleFont(16),
    fontFamily: Fonts.PoppinsMedium,
    color: '#00366B',
    marginBottom: ScaleFont(16),
    textAlign: 'center',
  },
  trustBannerContainer: {
    alignItems: 'center',
    marginBottom: ScaleFont(24),
    marginHorizontal: -24,
  },
  trustBanner: {
    backgroundColor: '#E3E3FF',
    paddingHorizontal: ScaleFont(32),
    paddingVertical: ScaleFont(6),
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomLeftRadius: ScaleFont(10),
    borderBottomRightRadius: ScaleFont(10),
  },
  starIcon: {
    width: ScaleFont(18),
    height: ScaleFont(18),
    resizeMode: 'contain',
    marginHorizontal: ScaleFont(4),
  },
  trustBannerText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: '#00366B',
    textAlign: 'center',
    flex: 1,
    paddingHorizontal: ScaleFont(8),
    lineHeight: ScaleFont(18),
  },
  scrollView: {
    paddingLeft: 16,
    marginBottom: 24,
  },
  scrollViewContent: {
    paddingRight: 16,
  },
  valueCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: ScaleFont(6),
    padding: ScaleFont(10),
    width: 280,
    marginRight: 16,
    alignItems: 'center',
  },
  cardImageContainer: {
    backgroundColor: '#f2f4f899',
    width: ScaleFont(60), // total width
    height: ScaleFont(60), // total height
    borderRadius: ScaleFont(30), // half of width/height
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: ScaleFont(10),
  },
  cardImage: {
    width: ScaleFont(30),
    height: ScaleFont(30),
    resizeMode: 'contain',
  },
  cardTitle: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
    color: '#00366B',
    marginBottom: ScaleFont(8),
    textAlign: 'center',
  },
  cardDescription: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: '#00366B',
    textAlign: 'center',
    lineHeight: ScaleFont(20),
  },
  communicationButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    paddingHorizontal: ScaleFont(24),
    marginBottom: ScaleFont(10)
  },
  iconButton: {
    backgroundColor: '#F0FFF1',
    borderRadius: ScaleFont(6),
    padding: ScaleFont(10),
    width: ScaleFont(40),
    height: ScaleFont(40),
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default CompanyHighlight;
