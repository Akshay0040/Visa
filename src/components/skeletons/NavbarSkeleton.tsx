// components/skeletons/NavbarSkeleton.tsx
import React from "react";
import { View, StyleSheet } from "react-native";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";
import { ScaleFont } from "../../common/ScaleFonts";
import { AppColors } from "../../common/Colors";

const NavbarSkeleton = () => {
    return (
        <SkeletonPlaceholder
            borderRadius={8}
            backgroundColor={AppColors.blue_047}
            highlightColor={AppColors.blue_048}
        >
            <View style={styles.container}>
                {/* Logo placeholder */}
                <View style={styles.logo} />

                {/* Right group (flag + profile) */}
                <View style={styles.rightGroup}>
                    <View style={styles.circle} />
                    <View style={styles.circle} />
                </View>
            </View>
        </SkeletonPlaceholder>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: ScaleFont(16),
        paddingVertical: ScaleFont(12),
        width: "100%",
        marginTop: ScaleFont(50),
        overflow: "visible",
    },
    logo: {
        width: ScaleFont(134),
        height: ScaleFont(28),
        borderRadius: ScaleFont(4),
    },
    rightGroup: {
        flexDirection: "row",
        alignItems: "center",
        gap: ScaleFont(12),
    },
    circle: {
        width: ScaleFont(30),
        height: ScaleFont(30),
        borderRadius: ScaleFont(15),
    },
});

export default NavbarSkeleton;
