import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';

const SecurityNote: React.FC = () => {
  return (
    <View style={styles.securitySection}>
      <Image
        source={require('../../assets/security_icon.png')}
        style={styles.securityIcon}
        resizeMode="contain"
      />
      <Text style={styles.securityText}>
        Your documents are protected with bank-grade AES-256 encryption
      </Text>
    </View>
  );
};

export default SecurityNote;

const styles = StyleSheet.create({
  securitySection: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: ScaleFont(28),
    paddingVertical: ScaleFont(10),
    marginVertical: ScaleFont(10),
  },
  securityIcon: {
    width: ScaleFont(46),
    height: ScaleFont(46),
  },
  securityText: {
    color: '#007AFF',
    fontSize: ScaleFont(13),
    textAlign: 'center',
    marginTop: ScaleFont(6),
    fontFamily: Fonts.PoppinsMedium,
  },
});
