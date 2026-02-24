import React from 'react';
import { View, StyleSheet, Platform, StatusBar } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { ScaleFont } from '../../common/ScaleFonts';
import LinearGradient from 'react-native-linear-gradient';
import { AppColors } from '../../common/Colors';
import { SafeAreaView } from 'react-native-safe-area-context';

const AccountScreenSkeleton = () => {
  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={[AppColors.blue_002, AppColors.white_033, AppColors.black_051]}
        style={styles.topShadow}
      />
      <StatusBar barStyle="dark-content" />
      <View style={styles.content}>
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

      {/* Profile Section */}
      <View style={styles.profileSection}>
        {/* Avatar */}
        <SkeletonPlaceholder
          borderRadius={40}
          backgroundColor={AppColors.blue_047}
          highlightColor={AppColors.blue_048}
          speed={1200}
        >
          <View style={styles.avatar} />
        </SkeletonPlaceholder>

        {/* User Name */}
        <SkeletonPlaceholder
          borderRadius={8}
          backgroundColor={AppColors.blue_047}
          highlightColor={AppColors.blue_048}
          speed={1200}
        >
          <View style={styles.userName} />
        </SkeletonPlaceholder>

        {/* Email */}
        <SkeletonPlaceholder
          borderRadius={8}
          backgroundColor={AppColors.blue_047}
          highlightColor={AppColors.blue_048}
          speed={1200}
        >
          <View style={styles.email} />
        </SkeletonPlaceholder>

        {/* Edit Profile Button */}
        <SkeletonPlaceholder
          borderRadius={10}
          backgroundColor={AppColors.blue_047}
          highlightColor={AppColors.blue_048}
          speed={1200}
        >
          <View style={styles.editButton} />
        </SkeletonPlaceholder>
      </View>

      {/* Menu Items */}
      <View style={styles.menuContainer}>
        {[1, 2, 3, 4, 5].map((item, index) => (
          <View
            key={item}
            style={[
              styles.menuItem,
              index === 0 && styles.menuItemFirst,
              index === 4 && styles.menuItemLast,
            ]}
          >
            <SkeletonPlaceholder
              borderRadius={20}
              backgroundColor={AppColors.blue_047}
              highlightColor={AppColors.blue_048}
              speed={1200}
            >
              <View style={styles.menuIcon} />
            </SkeletonPlaceholder>
            <View style={styles.menuTextContainer}>
              <SkeletonPlaceholder
                borderRadius={8}
                backgroundColor={AppColors.blue_047}
                highlightColor={AppColors.blue_048}
                speed={1200}
              >
                <View style={styles.menuTitle} />
              </SkeletonPlaceholder>
              <SkeletonPlaceholder
                borderRadius={8}
                backgroundColor={AppColors.blue_047}
                highlightColor={AppColors.blue_048}
                speed={1200}
              >
                <View style={styles.menuSubtitle} />
              </SkeletonPlaceholder>
            </View>
            <SkeletonPlaceholder
              borderRadius={8}
              backgroundColor={AppColors.blue_047}
              highlightColor={AppColors.blue_048}
              speed={1200}
            >
              <View style={styles.chevron} />
            </SkeletonPlaceholder>
          </View>
        ))}
      </View>

      {/* Footer Links */}
      <View style={styles.footerLinks}>
        <SkeletonPlaceholder
          borderRadius={8}
          backgroundColor={AppColors.blue_047}
          highlightColor={AppColors.blue_048}
          speed={1200}
        >
          <View style={styles.footerLink} />
        </SkeletonPlaceholder>
        <SkeletonPlaceholder
          borderRadius={8}
          backgroundColor={AppColors.blue_047}
          highlightColor={AppColors.blue_048}
          speed={1200}
        >
          <View style={styles.footerLink} />
        </SkeletonPlaceholder>
        <SkeletonPlaceholder
          borderRadius={8}
          backgroundColor={AppColors.blue_047}
          highlightColor={AppColors.blue_048}
          speed={1200}
        >
          <View style={styles.appVersion} />
        </SkeletonPlaceholder>
      </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.white,
  },
  content: {
    flex: 1,
    paddingHorizontal: ScaleFont(28),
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
    columnGap: ScaleFont(15),
    paddingTop: ScaleFont(35),
    marginBottom: ScaleFont(20),
  },
  backIcon: {
    width: ScaleFont(20),
    height: ScaleFont(20),
    borderRadius: ScaleFont(4),
  },
  headerTitle: {
    width: ScaleFont(100),
    height: ScaleFont(16),
    borderRadius: ScaleFont(4),
    marginStart: ScaleFont(-20),
  },
  profileSection: {
    alignItems: 'center',
    paddingVertical: ScaleFont(20),
    marginBottom: ScaleFont(20),
  },
  avatar: {
    width: ScaleFont(80),
    height: ScaleFont(80),
    borderRadius: ScaleFont(40),
    marginBottom: ScaleFont(16),
  },
  userName: {
    width: ScaleFont(150),
    height: ScaleFont(18),
    borderRadius: ScaleFont(4),
    marginBottom: ScaleFont(8),
  },
  email: {
    width: ScaleFont(200),
    height: ScaleFont(14),
    borderRadius: ScaleFont(4),
    marginBottom: ScaleFont(20),
  },
  editButton: {
    width: '100%',
    height: ScaleFont(40),
    borderRadius: ScaleFont(10),
  },
  menuContainer: {
    borderRadius: ScaleFont(10),
    marginBottom: ScaleFont(20),
    overflow: 'hidden',
    borderWidth: ScaleFont(1),
    borderColor: AppColors.blue_007,
    paddingVertical: ScaleFont(10),
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: ScaleFont(16),
    paddingHorizontal: ScaleFont(20),
  },
  menuItemFirst: {
    borderTopLeftRadius: ScaleFont(12),
    borderTopRightRadius: ScaleFont(12),
  },
  menuItemLast: {
    borderBottomLeftRadius: ScaleFont(12),
    borderBottomRightRadius: ScaleFont(12),
  },
  menuIcon: {
    width: ScaleFont(40),
    height: ScaleFont(40),
    borderRadius: ScaleFont(20),
    marginRight: ScaleFont(12),
  },
  menuTextContainer: {
    flex: 1,
  },
  menuTitle: {
    width: ScaleFont(120),
    height: ScaleFont(14),
    borderRadius: ScaleFont(4),
    marginBottom: ScaleFont(6),
  },
  menuSubtitle: {
    width: ScaleFont(80),
    height: ScaleFont(10),
    borderRadius: ScaleFont(4),
  },
  chevron: {
    width: ScaleFont(10),
    height: ScaleFont(10),
    borderRadius: ScaleFont(2),
  },
  footerLinks: {
    paddingHorizontal: ScaleFont(48),
    marginBottom: ScaleFont(20),
  },
  footerLink: {
    width: '100%',
    height: ScaleFont(14),
    borderRadius: ScaleFont(4),
    marginBottom: ScaleFont(12),
  },
  appVersion: {
    width: ScaleFont(100),
    height: ScaleFont(12),
    borderRadius: ScaleFont(4),
    marginTop: ScaleFont(12),
  },
});

export default AccountScreenSkeleton;

