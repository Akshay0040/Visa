import React from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppColors } from '../common/Colors';
import { ScaleFont } from '../common/ScaleFonts';
import PaymentStep from '../components/application/steps/PaymentStep';

const PaymentScreen = () => {
  return (
    <SafeAreaView style={styles.container}>
      <PaymentStep />
    </SafeAreaView>
  );
};

export default PaymentScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.white,
    paddingTop: ScaleFont(8),
  },
});
