import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import type { HowToApplyItem } from '../../services/visaInfoService';
import { useTranslation } from "react-i18next";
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
  console.log("path", path);
  const map: Record<string, any> = {
    // Legacy paths
    '../assets/favorite_location.webp': require('../../assets/favorite_location.png'),
    '../assets/bookmark.webp': require('../../assets/bookmark.png'),
    '../assets/pencil.webp': require('../../assets/pencil.png'),
    '../assets/option_done.webp': require('../../assets/option_done.png'),
    // API icon names
    'step1.webp': require('../../assets/favorite_location.png'),
    'step2.webp': require('../../assets/bookmark.png'),
    'step3.webp': require('../../assets/pencil.png'),
    'step4.webp': require('../../assets/option_done.png'),
  };
  return map[path] ?? require('../../assets/favorite_location.png');
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: ScaleFont(28),
    paddingVertical: ScaleFont(20),
    backgroundColor: '#EBF2FF',
    marginVertical: ScaleFont(10)
  },
  heading: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(16),
    color: '#003669',
    marginBottom: ScaleFont(12),
  },
  grid: {
    gap: ScaleFont(16),
  },
  card: {
    borderRadius: ScaleFont(25),
    backgroundColor: '#fff',
    borderWidth: ScaleFont(1),
    borderColor: "#DBE9F8"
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
    backgroundColor: '#EBF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: ScaleFont(12),
  },
  icon: { width: ScaleFont(18), height: ScaleFont(18) },
  textWrap: { flex: 1 },
  title: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(14),
    color: '#003669',
    marginBottom: ScaleFont(2),
  },
  desc: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: '#003669',
  },
});

export default HowToApplySection;


