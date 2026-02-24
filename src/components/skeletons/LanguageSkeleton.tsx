import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { ScaleFont } from '../../common/ScaleFonts';
import LinearGradient from 'react-native-linear-gradient';
import { AppColors } from '../../common/Colors';

const LanguageSkeleton = () => {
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

      {/* Language List */}
      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(item => (
        <View key={item} style={styles.languageRow}>
          <View style={styles.languageTextContainer}>
            <SkeletonPlaceholder
              borderRadius={8}
              backgroundColor={AppColors.blue_047}
              highlightColor={AppColors.blue_048}
              speed={1200}
            >
              <View style={styles.languageTitle} />
            </SkeletonPlaceholder>
            <SkeletonPlaceholder
              borderRadius={8}
              backgroundColor={AppColors.blue_047}
              highlightColor={AppColors.blue_048}
              speed={1200}
            >
              <View style={styles.languageSubtitle} />
            </SkeletonPlaceholder>
          </View>
          <SkeletonPlaceholder
            borderRadius={10}
            backgroundColor={AppColors.blue_047}
            highlightColor={AppColors.blue_048}
            speed={1200}
          >
            <View style={styles.checkIcon} />
          </SkeletonPlaceholder>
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
  languageRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: ScaleFont(14),
  },
  languageTextContainer: {
    flex: 1,
  },
  languageTitle: {
    width: ScaleFont(180),
    height: ScaleFont(14),
    borderRadius: ScaleFont(4),
    marginBottom: ScaleFont(4),
  },
  languageSubtitle: {
    width: ScaleFont(150),
    height: ScaleFont(12),
    borderRadius: ScaleFont(4),
  },
  checkIcon: {
    width: ScaleFont(20),
    height: ScaleFont(20),
    borderRadius: ScaleFont(10),
  },
});

export default LanguageSkeleton;

