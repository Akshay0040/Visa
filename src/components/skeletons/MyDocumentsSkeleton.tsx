import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { ScaleFont } from '../../common/ScaleFonts';
import LinearGradient from 'react-native-linear-gradient';
import { AppColors } from '../../common/Colors';

const MyDocumentsSkeleton = () => {
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[AppColors.blue_002, 'rgba(230,242,255,0.6)', 'rgba(230,242,255,0)']}
        style={styles.topShadow}
      />
      {/* Header */}
      <View style={styles.header}>
        <SkeletonPlaceholder
          borderRadius={8}
          backgroundColor={AppColors.blue_047}
          highlightColor={AppColors.blue_048}
          speed={1200}
        >
          <View style={styles.backIcon} />
        </SkeletonPlaceholder>
        <SkeletonPlaceholder
          borderRadius={8}
          backgroundColor={AppColors.blue_047}
          highlightColor={AppColors.blue_048}
          speed={1200}
        >
          <View style={styles.headerTitle} />
        </SkeletonPlaceholder>
      </View>

      {/* Search Bar */}
      <SkeletonPlaceholder
        borderRadius={14}
        backgroundColor={AppColors.blue_047}
        highlightColor={AppColors.blue_048}
        speed={1200}
      >
        <View style={styles.searchBar} />
      </SkeletonPlaceholder>

      {/* Info Banner */}
      <SkeletonPlaceholder
        borderRadius={8}
        backgroundColor={AppColors.blue_047}
        highlightColor={AppColors.blue_048}
        speed={1200}
      >
        <View style={styles.infoBanner} />
      </SkeletonPlaceholder>

      {/* Offline Toggle */}
      <View style={styles.offlineToggleContainer}>
        <SkeletonPlaceholder
          borderRadius={8}
          backgroundColor={AppColors.blue_047}
          highlightColor={AppColors.blue_048}
          speed={1200}
        >
          <View style={styles.toggleText} />
        </SkeletonPlaceholder>
        <SkeletonPlaceholder
          borderRadius={20}
          backgroundColor={AppColors.blue_047}
          highlightColor={AppColors.blue_048}
          speed={1200}
        >
          <View style={styles.toggle} />
        </SkeletonPlaceholder>
      </View>

      {/* Document Cards */}
      {[1, 2, 3].map(item => (
        <View key={item} style={styles.documentCard}>
          <SkeletonPlaceholder
            borderRadius={8}
            backgroundColor={AppColors.blue_047}
            highlightColor={AppColors.blue_048}
            speed={1200}
          >
            <View style={styles.documentType} />
          </SkeletonPlaceholder>
          <SkeletonPlaceholder
            borderRadius={8}
            backgroundColor={AppColors.blue_047}
            highlightColor={AppColors.blue_048}
            speed={1200}
          >
            <View style={styles.documentDate} />
          </SkeletonPlaceholder>
          <SkeletonPlaceholder
            borderRadius={8}
            backgroundColor={AppColors.blue_047}
            highlightColor={AppColors.blue_048}
            speed={1200}
          >
            <View style={styles.syncedText} />
          </SkeletonPlaceholder>
          <View style={styles.buttonContainer}>
            <SkeletonPlaceholder
              borderRadius={6}
              backgroundColor={AppColors.blue_047}
              highlightColor={AppColors.blue_048}
              speed={1200}
            >
              <View style={styles.button} />
            </SkeletonPlaceholder>
            <SkeletonPlaceholder
              borderRadius={6}
              backgroundColor={AppColors.blue_047}
              highlightColor={AppColors.blue_048}
              speed={1200}
            >
              <View style={styles.button} />
            </SkeletonPlaceholder>
          </View>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.white,
    paddingHorizontal: ScaleFont(28),
    paddingVertical: ScaleFont(10),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? ScaleFont(60) : ScaleFont(40),
    paddingBottom: ScaleFont(16),
    marginBottom: ScaleFont(20),
    backgroundColor: 'transparent',
    zIndex: 2,
  },
  topShadow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: ScaleFont(120),
    zIndex: 1,
  },
  backIcon: {
    width: ScaleFont(24),
    height: ScaleFont(24),
    borderRadius: ScaleFont(4),
  },
  headerTitle: {
    width: ScaleFont(120),
    height: ScaleFont(16),
    borderRadius: ScaleFont(4),
    marginLeft: ScaleFont(20),
  },
  searchBar: {
    width: '100%',
    height: ScaleFont(40),
    borderRadius: ScaleFont(14),
    marginBottom: ScaleFont(20),
  },
  infoBanner: {
    width: '100%',
    height: ScaleFont(50),
    borderRadius: ScaleFont(8),
    marginBottom: ScaleFont(18),
  },
  offlineToggleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: ScaleFont(18),
  },
  toggleText: {
    width: ScaleFont(120),
    height: ScaleFont(14),
    borderRadius: ScaleFont(4),
  },
  toggle: {
    width: ScaleFont(40),
    height: ScaleFont(20),
    borderRadius: ScaleFont(20),
  },
  documentCard: {
    backgroundColor: AppColors.white_003,
    marginBottom: ScaleFont(20),
    paddingVertical: ScaleFont(16),
    paddingHorizontal: ScaleFont(20),
    borderRadius: ScaleFont(10),
  },
  documentType: {
    width: ScaleFont(150),
    height: ScaleFont(14),
    borderRadius: ScaleFont(4),
    marginBottom: ScaleFont(8),
  },
  documentDate: {
    width: ScaleFont(120),
    height: ScaleFont(12),
    borderRadius: ScaleFont(4),
    marginBottom: ScaleFont(8),
  },
  syncedText: {
    width: ScaleFont(100),
    height: ScaleFont(12),
    borderRadius: ScaleFont(4),
    marginBottom: ScaleFont(12),
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: ScaleFont(14),
  },
  button: {
    flex: 1,
    height: ScaleFont(32),
    borderRadius: ScaleFont(6),
  },
});

export default MyDocumentsSkeleton;

