import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import type { HowToApplyItem } from '../../services/visaInfoService';

type Props = { items: HowToApplyItem[] };

 const HowToApplySection: React.FC<Props> = ({ items }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>How to apply</Text>
      <View style={styles.grid}>
        {items.map((item, index) => (
          <View key={index} style={styles.card}>
            <View style={styles.row}>
              <View style={styles.iconWrap}>
                {/* <Image source={resolveIcon(item.icon)} style={styles.icon} resizeMode="contain" /> */}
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

//  function resolveIcon(path: string) {
//    const map: Record<string, any> = {
//      '../assets/instant.png': require('../../assets/instant.png'),
//      '../assets/visaType.png': require('../../assets/visaType.png'),
//      '../assets/sticker.png': require('../../assets/sticker.png'),
//      '../assets/week.png': require('../../assets/week.png'),
//      '../assets/evisa.png': require('../../assets/evisa.png'),
//      '../assets/others.png': require('../../assets/others.png'),
//      '../assets/secure.png': require('../../assets/secure.png'),
//      '../assets/fast.png': require('../../assets/fast.png'),
//    };
//    return map[path] ?? require('../../assets/instant.png');
//  }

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


