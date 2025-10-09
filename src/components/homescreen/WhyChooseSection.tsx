import React, { useState } from 'react';
import { Image, StyleSheet, View, Pressable, Platform } from 'react-native';
import { Text } from 'react-native-paper';
import { Fonts } from '../../common/Fonts';
import { ScaleFont } from '../../common/ScaleFonts';
import type { WhyChooseItem } from '../../services/visaInfoService';

type Props = { items: WhyChooseItem[] };

const WhyChooseSection: React.FC<Props> = ({ items }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Why Choose Musafir?</Text>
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
      onMouseEnter={() => Platform.OS === 'web' && setElevated(true)}
      onMouseLeave={() => Platform.OS === 'web' && setElevated(false)}
      style={[
        styles.card,
        elevated && styles.cardElevated,
      ]}
    >
      <View style={styles.cardInner}>
        <View style={styles.iconWrap}>
          {/* <Image source={resolveIcon(item.icon)} style={styles.icon} resizeMode="contain" /> */}
        </View>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.desc}>{item.description}</Text>
      </View>
    </Pressable>
  );
};

// function resolveIcon(path: string) {
//   const map: Record<string, any> = {
//     '../assets/evisa.png': require('../../assets/evisa.png'),
//     '../assets/fast.png': require('../../assets/fast.png'),
//     '../assets/others.png': require('../../assets/others.png'),
//     '../assets/secure.png': require('../../assets/secure.png'),
//   };
//   return map[path] ?? require('../../assets/evisa.png');
// }

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: ScaleFont(28),
    paddingVertical: ScaleFont(10),
    marginVertical: ScaleFont(10),
  },
  heading: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(16),
    color: '#003669',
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
    backgroundColor: '#fff',
    borderWidth: ScaleFont(1),
    borderColor: '#F2F2F8',
    shadowColor: '#000',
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
    width: ScaleFont(32),
    height: ScaleFont(32),
    borderRadius: ScaleFont(16),
    backgroundColor: '#EAF3FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: ScaleFont(8),
  },
  icon: { width: ScaleFont(18), height: ScaleFont(18) },
  title: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(12),
    color: '#003669',
    marginBottom: ScaleFont(4),
  },
  desc: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: '#003669',
  },
});

export default WhyChooseSection;
