import React from "react";
import { View, StyleSheet, Dimensions } from "react-native";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";
import { ScaleFont } from "../../common/ScaleFonts";

const { width } = Dimensions.get("window");

const CountryHeaderSkeleton = () => {
    return (
        <View style={styles.backgroundContainer}>
            <SkeletonPlaceholder
                backgroundColor="#E3E8EF"   // keep field color same
                highlightColor="#F2F4F8"   // shimmer color same
                borderRadius={8}
            >
                <View style={styles.container}>
                    {/* Top bar icons */}
                    <View style={styles.topIcons}>
                        <View style={styles.backIcon} />
                        <View style={styles.rightIcons}>
                            <View style={styles.icon1} />
                            <View style={styles.icon2} />
                            <View style={[styles.icon, { marginLeft: ScaleFont(12) }]} />
                        </View>
                    </View>

                    {/* Country name and banner */}
                    <View style={styles.centerContent}>
                        <View style={styles.countryText} />
                        <View style={styles.badge} />
                        <View style={styles.subText} />
                        <View style={styles.bannerRow}>
                            <View style={styles.bannerTail} />
                            <View style={styles.bannerCenter} />
                            <View style={styles.bannerTail} />
                        </View>
                    </View>
                </View>
            </SkeletonPlaceholder>
        </View>
    );
};

export default CountryHeaderSkeleton;

const styles = StyleSheet.create({
    // 👇 Light brown background behind skeletons
    backgroundContainer: {
        backgroundColor: "#F4E5D0", // light brown/beige background
        width: "100%",
    },
    container: {
        width,
        height: ScaleFont(270),
        borderBottomLeftRadius: ScaleFont(30),
        borderBottomRightRadius: ScaleFont(30),
        overflow: "hidden",
        paddingTop: ScaleFont(40),
        paddingHorizontal: ScaleFont(20),
    },
    topIcons: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    rightIcons: {
        flexDirection: "row",
        alignItems: "center",
    },
    backIcon: {
        width: ScaleFont(50),
        height: ScaleFont(20),
        borderRadius: ScaleFont(13),
    },
    icon1: {
        width: ScaleFont(26),
        height: ScaleFont(26),
        borderRadius: ScaleFont(13),
        marginRight: ScaleFont(20),
    },
    icon2: {
        width: ScaleFont(26),
        height: ScaleFont(26),
        borderRadius: ScaleFont(13),
    },
    icon: {
        width: ScaleFont(26),
        height: ScaleFont(26),
        borderRadius: ScaleFont(13),
    },
    centerContent: {
        position: "absolute",
        top: ScaleFont(100),
        left: ScaleFont(0),
        right: ScaleFont(0),
        alignItems: "center",
    },
    countryText: {
        width: ScaleFont(160),
        height: ScaleFont(40),
        borderRadius: ScaleFont(10),
        marginBottom: ScaleFont(10),
    },
    badge: {
        width: ScaleFont(100),
        height: ScaleFont(28),
        borderRadius: ScaleFont(15),
        marginBottom: ScaleFont(10),
    },
    subText: {
        width: ScaleFont(250),
        height: ScaleFont(14),
        borderRadius: ScaleFont(8),
        marginBottom: ScaleFont(15),
    },
    bannerRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
    },
    bannerTail: {
        width: ScaleFont(22),
        height: ScaleFont(26),
        borderRadius: ScaleFont(4),
    },
    bannerCenter: {
        width: ScaleFont(200),
        height: ScaleFont(26),
        borderRadius: ScaleFont(6),
        marginHorizontal: ScaleFont(6),
    },
});
