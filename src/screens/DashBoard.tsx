import React from 'react';
import { StyleSheet, View } from 'react-native';
import BannerSection from '../components/BannerSection';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
  return (
    <SafeAreaProvider>
      <View style={styles.container}>
        <BannerSection />
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
