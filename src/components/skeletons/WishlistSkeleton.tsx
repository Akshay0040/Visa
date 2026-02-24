import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { ScaleFont } from '../../common/ScaleFonts';
import LinearGradient from 'react-native-linear-gradient';
import { AppColors } from '../../common/Colors';

const WishlistSkeleton = () => {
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

      {/* Destination Grid Skeleton */}
      <View style={styles.gridContainer}>
        {[1, 2, 3, 4, 5, 6].map(item => (
          <View key={item} style={styles.card}>
            <SkeletonPlaceholder
              borderRadius={16}
              backgroundColor={AppColors.blue_047}
              highlightColor={AppColors.blue_048}
              speed={1200}
            >
              <View style={styles.cardImage} />
            </SkeletonPlaceholder>
            <View style={styles.cardContent}>
              <SkeletonPlaceholder
                borderRadius={8}
                backgroundColor={AppColors.blue_047}
                highlightColor={AppColors.blue_048}
                speed={1200}
              >
                <View style={styles.cardTitle} />
              </SkeletonPlaceholder>
              <SkeletonPlaceholder
                borderRadius={8}
                backgroundColor={AppColors.blue_047}
                highlightColor={AppColors.blue_048}
                speed={1200}
              >
                <View style={styles.cardPrice} />
              </SkeletonPlaceholder>
              <SkeletonPlaceholder
                borderRadius={8}
                backgroundColor={AppColors.blue_047}
                highlightColor={AppColors.blue_048}
                speed={1200}
              >
                <View style={styles.cardTime} />
              </SkeletonPlaceholder>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.white,
    paddingVertical: ScaleFont(10),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? ScaleFont(60) : ScaleFont(40),
    paddingBottom: ScaleFont(16),
    paddingHorizontal: ScaleFont(28),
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
    width: ScaleFont(100),
    height: ScaleFont(16),
    borderRadius: ScaleFont(4),
    marginLeft: ScaleFont(20),
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: ScaleFont(28),
    justifyContent: 'space-between',
  },
  card: {
    width: '48%',
    marginBottom: ScaleFont(20),
    borderRadius: ScaleFont(16),
    overflow: 'hidden',
  },
  cardImage: {
    width: '100%',
    height: ScaleFont(150),
    borderRadius: ScaleFont(16),
  },
  cardContent: {
    paddingTop: ScaleFont(12),
  },
  cardTitle: {
    width: '80%',
    height: ScaleFont(14),
    borderRadius: ScaleFont(4),
    marginBottom: ScaleFont(6),
  },
  cardPrice: {
    width: '60%',
    height: ScaleFont(12),
    borderRadius: ScaleFont(4),
    marginBottom: ScaleFont(4),
  },
  cardTime: {
    width: '40%',
    height: ScaleFont(10),
    borderRadius: ScaleFont(4),
  },
});

export default WishlistSkeleton;

