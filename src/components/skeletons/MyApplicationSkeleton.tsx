import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { ScaleFont } from '../../common/ScaleFonts';
import LinearGradient from 'react-native-linear-gradient';
import ApplicationCardSkeleton from './ApplicationCardSkeleton';
import { AppColors } from '../../common/Colors';

const MyApplicationSkeleton: React.FC = () => {
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[AppColors.blue_006, 'rgba(230,242,255,0.6)', 'rgba(230,242,255,0)']}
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

        <SkeletonPlaceholder
          borderRadius={8}
          backgroundColor={AppColors.blue_047}
          highlightColor={AppColors.blue_048}
          speed={1200}
        >
          <View style={styles.historyIcon} />
        </SkeletonPlaceholder>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <SkeletonPlaceholder
          borderRadius={14}
          backgroundColor={AppColors.blue_047}
          highlightColor={AppColors.blue_048}
          speed={1200}
        >
          <View style={styles.searchInput} />
        </SkeletonPlaceholder>
        <SkeletonPlaceholder
          borderRadius={8}
          backgroundColor={AppColors.blue_047}
          highlightColor={AppColors.blue_048}
          speed={1200}
        >
          <View style={styles.searchIcon} />
        </SkeletonPlaceholder>
      </View>

      {/* Tabs */}
      <View style={styles.tabRow}>
        <SkeletonPlaceholder
          borderRadius={8}
          backgroundColor={AppColors.blue_047}
          highlightColor={AppColors.blue_048}
          speed={1200}
        >
          <View style={styles.tabButton} />
        </SkeletonPlaceholder>
        <SkeletonPlaceholder
          borderRadius={8}
          backgroundColor={AppColors.blue_047}
          highlightColor={AppColors.blue_048}
          speed={1200}
        >
          <View style={styles.tabButton} />
        </SkeletonPlaceholder>
      </View>

      {/* Application Cards */}
      {[1, 2, 3].map(item => (
        <ApplicationCardSkeleton key={item} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.white,
    paddingBottom: ScaleFont(10),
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
    paddingBottom: ScaleFont(16),
    backgroundColor: 'transparent',
    zIndex: 2,
    paddingHorizontal: ScaleFont(28),
    paddingTop: Platform.OS === 'ios' ? ScaleFont(25) : ScaleFont(35),
    justifyContent: 'space-between',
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
  },
  historyIcon: {
    width: ScaleFont(22),
    height: ScaleFont(22),
    borderRadius: ScaleFont(4),
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: ScaleFont(20),
    paddingHorizontal: ScaleFont(12),
    paddingVertical: Platform.OS === 'ios' ? ScaleFont(15) : ScaleFont(5),
    borderRadius: ScaleFont(14),
    borderWidth: ScaleFont(2),
    borderColor: AppColors.blue_007,
    backgroundColor: 'transparent',
    zIndex: 2,
    marginHorizontal: ScaleFont(28),
  },
  searchInput: {
    flex: 1,
    height: ScaleFont(40),
    borderRadius: ScaleFont(12),
  },
  searchIcon: {
    width: ScaleFont(16),
    height: ScaleFont(16),
    borderRadius: ScaleFont(4),
    marginLeft: ScaleFont(8),
  },
  tabRow: {
    flexDirection: 'row',
    marginBottom: ScaleFont(25),
    borderBottomWidth: 1,
    borderColor: AppColors.blue_079,
    paddingHorizontal: ScaleFont(28),
    justifyContent: 'flex-start',
    gap: ScaleFont(25),
  },
  tabButton: {
    width: ScaleFont(100),
    height: ScaleFont(30),
    borderRadius: ScaleFont(4),
    marginBottom: ScaleFont(5),
  },
});

export default MyApplicationSkeleton;

