import React from 'react';
import { Image, Linking, Pressable, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { Fonts } from '../../common/Fonts';
import { ScaleFont } from '../../common/ScaleFonts';
import type { FooterData } from '../../services/visaInfoService';

type Props = { data: FooterData };

const FooterSection: React.FC<Props> = ({ data }) => {
  const handleMusafirPress = () => {
    Linking.openURL('https://in.musafir.com/').catch(err =>
      console.error("Couldn't open Musafir link", err),
    );
  };

  return (
    <View style={styles.wrapper}>
      <Image
        source={require('../../assets/footerBackground.png')}
        style={styles.backgroundImage}
        resizeMode="stretch"
      />
      <View style={styles.container}>
        {/* ✅ Make Musafir logo clickable */}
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
            <Text style={styles.powered}>Powered by</Text>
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
    '../../assets/logo.png': require('../../assets/logo.png'),
    '../../assets/jettLogo.png': require('../../assets/jettLogo.png'),
    '../assets/logo.png': require('../../assets/logo.png'),
    '../assets/jettLogo.png': require('../../assets/jettLogo.png'),
  };
  return map[path] ?? require('../../assets/logo.png');
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
    width: '100%',
    height: ScaleFont(200), // match the background height
  },
  backgroundImage: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%', // fill wrapper
  },
  container: {
    alignItems: 'center',
    paddingVertical: ScaleFont(10),
    rowGap: ScaleFont(10),
  },
  poweredRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  powered: {
    fontFamily: Fonts.PoppinsRegular,
    color: '#00366B',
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
