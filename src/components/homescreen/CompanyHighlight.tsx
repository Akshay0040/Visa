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
        title: 'Document Review',
        description: 'We verify your documents to reduce rejection risk.',
      },
      {
        title: 'Step-by-Step Guidance',
        description:
          'From eligibility to submission, we guide you throughout the process.',
      },
      {
        title: 'Faster Approvals',
        description: 'Our optimized process speeds up your application.',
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
        </View>

        {/* Horizontal Scroller for Value Propositions */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollViewContent}
          snapToInterval={296}
          decelerationRate="fast"
          style={[styles.scrollView, { marginTop: ScaleFont(60) }]}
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
      {/* ✅ Full-width Trust Banner — OUTSIDE gradient */}
      <View style={styles.trustBannerContainer}>
        <View style={styles.trustBanner}>
          <Image
            source={require('../../assets/yellow_star.png')}
            style={styles.starIcon}
          />
          <Text style={styles.trustBannerText}>{brandingData.trustBanner}</Text>
          <Image
            source={require('../../assets/yellow_star.png')}
            style={styles.starIcon}
          />
        </View>
      </View>

      {/* Left Polygon */}
      <Image
        source={require('../../assets/polygon1.png')}
        style={styles.leftPolygon}
      />

      {/* Right Polygon */}
      <Image
        source={require('../../assets/polygon2.png')}
        style={styles.rightPolygon}
      />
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
    // paddingVertical: ScaleFont(20),
    borderWidth: ScaleFont(1),
    borderColor: "#F2F2F8",
  },
  brandingSection: {
    paddingHorizontal: ScaleFont(24),
    alignItems: 'center',
     paddingTop:ScaleFont(20)
  },
  mainBrandingText: {
    fontSize: ScaleFont(16),
    fontFamily: Fonts.PoppinsMedium,
    color: '#00366B',
    marginBottom: ScaleFont(16),
    textAlign: 'center',
  },
  trustBannerContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: ScaleFont(280), // 220 + 60 to compensate for the 60px margin added to cards
    alignItems: 'center',
    zIndex: 5,
  },
  trustBanner: {
    backgroundColor: '#E3E3FF',
    paddingHorizontal: ScaleFont(85),
    paddingVertical: ScaleFont(6),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomLeftRadius: ScaleFont(10),
    borderBottomRightRadius: ScaleFont(10),
    width: ScaleFont(350),
  },
  leftTriangle: {
    width: ScaleFont(20),
    height: ScaleFont(30),
    resizeMode: 'contain',
    marginRight: ScaleFont(5),
  },
  rightTriangle: {
    width: ScaleFont(20),
    height: ScaleFont(30),
    resizeMode: 'contain',
    marginLeft: ScaleFont(5),
  },
  leftPolygon: {
    position: 'absolute',
    left: ScaleFont(12),
    bottom: ScaleFont(320), // Position above the banner
    width: ScaleFont(20),
    height: ScaleFont(20),
    resizeMode: 'contain',
  },
  rightPolygon: {
    position: 'absolute',
    right: ScaleFont(12),
    bottom: ScaleFont(320), // Position above the banner
    width: ScaleFont(20),
    height: ScaleFont(20),
    resizeMode: 'contain',
  },
  starIcon: {
    width: ScaleFont(18),
    height: ScaleFont(18),
    resizeMode: 'contain',
  },
  trustBannerText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: '#00366B',
    textAlign: 'center',
    paddingHorizontal: 0,
    lineHeight: ScaleFont(18),
    // flexShrink: 1, // ensure text doesn't push stars away
  },
  scrollView: {
    paddingLeft: 16,
    marginBottom: 24,
  },
  scrollViewContent: {
    paddingRight: 16,
  },
  valueCard: {
    backgroundColor: '#fff',
    borderRadius: ScaleFont(6),
    padding: ScaleFont(10),
    width: ScaleFont(200),
    marginRight: ScaleFont(16),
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
    marginBottom: ScaleFont(5),
    paddingBottom:ScaleFont(20)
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
