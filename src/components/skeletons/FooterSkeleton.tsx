import React from "react";
import { View, StyleSheet } from "react-native";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";
import { ScaleFont } from "../../common/ScaleFonts";
import { AppColors } from "../../common/Colors";

const FooterSkeleton = () => {
  return (
    <View style={styles.container}>
      <SkeletonPlaceholder
        borderRadius={8}
        backgroundColor={AppColors.blue_047}
        highlightColor={AppColors.blue_048}
        speed={1200}
      >
        {/* Main Logo */}
        <View style={styles.mainLogo} />

        {/* "Powered by" text shimmer */}
        <View style={styles.poweredContainer}>
          <View style={styles.poweredText} />
          <View style={styles.subLogo} />
        </View>
      </SkeletonPlaceholder>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: AppColors.white,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: ScaleFont(30),
    paddingHorizontal: ScaleFont(20),
    marginVertical: ScaleFont(10),
  },
  mainLogo: {
    width: ScaleFont(160),
    height: ScaleFont(30),
    borderRadius: ScaleFont(6),
    marginBottom: ScaleFont(10),
  },
  poweredContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: ScaleFont(10),
  },
  poweredText: {
    width: ScaleFont(80),
    height: ScaleFont(12),
    borderRadius: ScaleFont(6),
  },
  subLogo: {
    width: ScaleFont(40),
    height: ScaleFont(14),
    borderRadius: ScaleFont(4),
  },
});

export default FooterSkeleton;
