import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import type { HowToApplyItem } from '../../services/visaInfoService';
import { useTranslation } from "react-i18next";
import { Images } from '../../assets/images';
import { AppColors } from '../../common/Colors';
type Props = { items: HowToApplyItem[] };

const HowToApplySection: React.FC<Props> = ({ items }) => {
  const { t } = useTranslation();
  return (
    <View style={styles.container}>
      <Text style={styles.heading}> {t("how_to_apply")}</Text>
      <View style={styles.grid}>
        {items.map((item, index) => (
          <View key={index} style={styles.card}>
            <View style={styles.row}>
              <View style={styles.iconWrap}>
                <Image source={resolveIcon(item.icon)} style={styles.icon} resizeMode="contain" />
              </View>
              <View style={styles.textWrap}>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.desc}>{item.description}</Text>
              </View>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
};

function resolveIcon(path: string) {
  const map: Record<string, any> = {
    // Legacy paths
    '../assets/favorite_location.webp': Images.favoriteLocationIcon,
    '../assets/favorite_location.png': Images.favoriteLocationIcon,
    '../assets/bookmark.webp': Images.bookmarkIcon,
    '../assets/bookmark.png': Images.bookmarkIcon,
    '../assets/pencil.webp': Images.pencilIcon,
    '../assets/pencil.png': Images.pencilIcon,
    '../assets/option_done.webp': Images.optionDoneIcon,
    '../assets/option_done.png': Images.optionDoneIcon,
    // API icon names
    'step1.webp': Images.favoriteLocationIcon,
    'step2.webp': Images.bookmarkIcon,
    'step3.webp': Images.pencilIcon,
    'step4.webp': Images.optionDoneIcon,
  };
  return map[path] ?? Images.favoriteLocationIcon;
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: ScaleFont(28),
    paddingVertical: ScaleFont(20),
    backgroundColor: AppColors.blue_011,
    marginVertical: ScaleFont(10)
  },
  heading: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(16),
    color: AppColors.blue_004,
    marginBottom: ScaleFont(12),
  },
  grid: {
    gap: ScaleFont(16),
  },
  card: {
    borderRadius: ScaleFont(25),
    backgroundColor: AppColors.white,
    borderWidth: ScaleFont(1),
    borderColor: AppColors.blue_024,
  },
  row: {
    flexDirection: 'column',
    padding: ScaleFont(16),
    rowGap: ScaleFont(10)
  },
  iconWrap: {
    width: ScaleFont(36),
    height: ScaleFont(36),
    borderRadius: ScaleFont(18),
    backgroundColor: AppColors.blue_011,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: ScaleFont(12),
  },
  icon: { width: ScaleFont(18), height: ScaleFont(18) },
  textWrap: { flex: 1 },
  title: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(14),
    color: AppColors.blue_004,
    marginBottom: ScaleFont(2),
  },
  desc: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: AppColors.blue_004,
  },
});

export default HowToApplySection;

