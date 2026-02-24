import React from 'react';
import { Image, Linking, Pressable, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import LinearGradient from 'react-native-linear-gradient';
import { Fonts } from '../../common/Fonts';
import { ScaleFont } from '../../common/ScaleFonts';
import type { FooterData } from '../../services/visaInfoService';
import { useTranslation } from "react-i18next";
import { Images } from '../../assets/images';
import { AppColors } from '../../common/Colors';

type Props = { data: FooterData };

const FooterSection: React.FC<Props> = ({ data }) => {
  const TOP_CROP_PX = ScaleFont(140); // Crop top portion
const { t } = useTranslation();
  const handleMusafirPress = () => {
    Linking.openURL('https://in.musafir.com/').catch(err =>
      console.error("Couldn't open Musafir link", err),
    );
  };

  return (
    <View style={styles.wrapper}>
      {/* Background Image Layer with cropping effect */}
      <View style={styles.backgroundWrapper}>
        <Image
          source={Images.footerBackgroundIcon}
          style={[
            styles.backgroundImage,
            { 
              top: -TOP_CROP_PX, // Shift image up to crop top
              height: ScaleFont(220) + TOP_CROP_PX, // Reduced height but still shows bottom clouds
            }
          ]}
          resizeMode="cover"
        />
        
        {/* Gradient Overlay - matches web version */}
        <LinearGradient
          colors={[
            'rgba(250, 250, 250, 1)',
            'rgba(250, 250, 250, 0.5)',
            'rgba(163, 38, 247, 0.1)'
          ]}
          locations={[0, 0.5, 1]}
          style={styles.gradientOverlay}
        />
      </View>

      {/* Content Layer */}
      <View style={styles.container}>
        <Pressable
          onPress={handleMusafirPress}
          accessibilityRole="link"
          accessibilityLabel="Visit Musafir website"
        >
          <Image
            style={styles.mainLogo}
            source={resolveIcon(data.musafirLogo)}
          />
        </Pressable>
        
        <View style={styles.poweredRow}>
          <View style={{ justifyContent: 'center' }}>
            <Text style={styles.powered}>
             {t("powered_by")}
              </Text>
          </View>
          <Image
            style={styles.subLogo}
            source={resolveIcon(data.jettLogo)}
            accessibilityLabel="JETT logo"
          />
        </View>
      </View>
    </View>
  );
};

function resolveIcon(path: string) {
  const map: Record<string, any> = {
    '../../assets/logo.png': Images.logoIcon,
    '../../assets/jettLogo.png': Images.jettLogoIcon,
    '../assets/logo.png': Images.logoIcon,
    '../assets/jettLogo.png': Images.jettLogoIcon
  };
  return map[path] ?? Images.logoIcon;
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
    width: '100%',
    height: ScaleFont(220), // Reduced from 314 to 220
    overflow: 'hidden',
  },
  backgroundWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  backgroundImage: {
    position: 'absolute',
    left: 0,
    width: '100%',
    // Dynamic top and height applied inline
  },
  gradientOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: ScaleFont(24), // Reduced padding
    paddingHorizontal: ScaleFont(20),
    gap: ScaleFont(16),
    zIndex: 2,
  },
  poweredRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  powered: {
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.blue_003,
    fontSize: ScaleFont(13),
  },
  mainLogo: {
    width: ScaleFont(148),
    height: ScaleFont(20),
    resizeMode: 'contain',
  },
  subLogo: {
    width: ScaleFont(40),
    height: ScaleFont(13),
    resizeMode: 'contain',
  },
});

export default FooterSection;