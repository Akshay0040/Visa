import React, { useState } from 'react';
import { Image, StyleSheet, View, Pressable } from 'react-native';
import { Text } from 'react-native-paper';
import { Fonts } from '../../common/Fonts';
import { ScaleFont } from '../../common/ScaleFonts';
import type { WhyChooseItem } from '../../services/visaInfoService';
import { useTranslation } from "react-i18next";
import { Images } from '../../assets/images';
import { AppColors } from '../../common/Colors';

type Props = { items: WhyChooseItem[] };

const WhyChooseSection: React.FC<Props> = ({ items }) => {
  const { t } = useTranslation();
  return (
    <View style={styles.container}>
      <Text style={styles.heading}> {t("why_choose_musafir")}</Text>
      <View style={styles.grid}>
        {items.map((item, idx) => (
          <InteractiveCard key={idx} item={item} />
        ))}
      </View>
    </View>
  );
};

const InteractiveCard: React.FC<{ item: WhyChooseItem }> = ({ item }) => {
  const [elevated, setElevated] = useState(false);

  return (
    <Pressable
      onPressIn={() => setElevated(true)}
      onPressOut={() => setElevated(false)}
      style={[
        styles.card,
        elevated && styles.cardElevated,
      ]}
    >
      <View style={styles.cardInner}>
        <View style={styles.iconWrap}>
          <Image source={resolveIcon(item.icon)} style={styles.icon} resizeMode="contain" />
        </View>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.desc}>{item.description}</Text>
      </View>
    </Pressable>
  );
};

function resolveIcon(path: string) {
  const map: Record<string, any> = {
    // Legacy paths
    '../assets/tap.webp': Images.tapIcon,
    '../assets/tap.png': Images.tapIcon,
    '../assets/hour_clock.webp': Images.hourClockIcon,
    '../assets/hour_clock.png': Images.hourClockIcon,
    '../assets/mobile_app.webp': Images.mobileAppIcon,
    '../assets/mobile_app.png': Images.mobileAppIcon,
    '../assets/clear_pricing.webp': Images.clearPricingIcon,
    '../assets/clear_pricing.png': Images.clearPricingIcon,
    // API icon names
    'icon-visa-discovery.webp': Images.tapIcon,
    'icon-quick-trusted.webp': Images.hourClockIcon,
    'icon-online-guided.webp': Images.mobileAppIcon,
    'icon-transparent-pricing.webp': Images.clearPricingIcon,
    'icon-encryption.webp': Images.clearPricingIcon,
  };
  return map[path] ?? Images.tapIcon;
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: ScaleFont(28),
    paddingVertical: ScaleFont(10),
    marginVertical: ScaleFont(10),
  },
  heading: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(16),
    color: AppColors.blue_004,
    marginBottom: ScaleFont(12),
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: ScaleFont(16),
  },
  card: {
    width: '47%',
    borderRadius: ScaleFont(25),
    backgroundColor: AppColors.white,
    borderWidth: ScaleFont(1),
    borderColor: AppColors.blue_007,
    shadowColor: AppColors.black,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  cardElevated: {
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  cardInner: { padding: ScaleFont(16) },
  iconWrap: {
    width: ScaleFont(36),
    height: ScaleFont(36),
    borderRadius: ScaleFont(18),
    backgroundColor: AppColors.blue_061,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: ScaleFont(8),
  },
  icon: { width: ScaleFont(18), height: ScaleFont(18) },
  title: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(12),
    color: AppColors.blue_004,
    marginBottom: ScaleFont(4),
  },
  desc: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: AppColors.blue_004,
  },
});

export default WhyChooseSection;
