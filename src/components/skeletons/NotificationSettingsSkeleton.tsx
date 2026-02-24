import React from 'react';
import { SafeAreaView, StatusBar, StyleSheet, View } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import LinearGradient from 'react-native-linear-gradient';

import { ScaleFont } from '../../common/ScaleFonts';
import { AppColors } from '../../common/Colors';

const baseSkeletonProps = {
  borderRadius: 12,
  backgroundColor: AppColors.blue_047,
  highlightColor: AppColors.blue_048,
  speed: 1200,
};

const NotificationSettingsSkeleton = () => {
  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={[AppColors.blue_002, 'rgba(230,242,255,0.6)', 'rgba(230,242,255,0)']}
        style={styles.topShadow}
      />
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <SkeletonPlaceholder {...baseSkeletonProps}>
          <View style={styles.backIcon} />
        </SkeletonPlaceholder>
        <SkeletonPlaceholder {...baseSkeletonProps}>
          <View style={styles.headerTitle} />
        </SkeletonPlaceholder>
      </View>

      <View style={styles.content}>
        <View style={styles.card}>
          <View style={styles.cardCopy}>
            <SkeletonPlaceholder {...baseSkeletonProps}>
              <View style={styles.cardTitle} />
            </SkeletonPlaceholder>
            <SkeletonPlaceholder {...baseSkeletonProps}>
              <View style={styles.cardSubtitle} />
            </SkeletonPlaceholder>
          </View>
          <SkeletonPlaceholder {...baseSkeletonProps}>
            <View style={styles.toggle} />
          </SkeletonPlaceholder>
        </View>

        <SkeletonPlaceholder {...baseSkeletonProps}>
          <View style={styles.helperText} />
        </SkeletonPlaceholder>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.white,
  },
  topShadow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: ScaleFont(120),
    zIndex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(12),
    paddingHorizontal: ScaleFont(24),
    paddingTop: ScaleFont(16),
    paddingBottom: ScaleFont(12),
    marginTop: ScaleFont(30),
    zIndex: 2,
  },
  backIcon: {
    width: ScaleFont(20),
    height: ScaleFont(20),
    borderRadius: ScaleFont(4),
  },
  headerTitle: {
    flex: 1,
    height: ScaleFont(18),
  },
  content: {
    flex: 1,
    paddingHorizontal: ScaleFont(24),
    paddingTop: ScaleFont(12),
    gap: ScaleFont(20),
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardCopy: {
    flex: 1,
    gap: ScaleFont(8),
    paddingRight: ScaleFont(12),
  },
  cardTitle: {
    width: ScaleFont(160),
    height: ScaleFont(18),
  },
  cardSubtitle: {
    width: ScaleFont(220),
    height: ScaleFont(12),
  },
  toggle: {
    width: ScaleFont(50),
    height: ScaleFont(30),
    borderRadius: ScaleFont(15),
  },
  helperText: {
    width: '75%',
    height: ScaleFont(34),
    borderRadius: ScaleFont(8),
  },
});

export default NotificationSettingsSkeleton;

