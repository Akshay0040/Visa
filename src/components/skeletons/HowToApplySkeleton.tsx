import React from "react";
import { View, StyleSheet, Dimensions } from "react-native";
import Svg, { Defs, LinearGradient, Stop, Rect } from "react-native-svg";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";
import { ScaleFont } from "../../common/ScaleFonts";
import { AppColors } from "../../common/Colors";

const { width } = Dimensions.get("window");

const HowToApplySkeleton = () => {
    const cards = [1, 2, 3, 4];

    return (
        <View style={styles.container}>
            {/* 🩵 Blue Gradient Background Layer */}
            <Svg height="100%" width={width} style={styles.gradient}>
                <Defs>
                    <LinearGradient id="grad" x1="0%" y1="100%" x2="100%" y2="0%">
                        <Stop offset="0%" stopColor={AppColors.blue_049} stopOpacity="0.95" />
                        <Stop offset="50%" stopColor={AppColors.blue_050} stopOpacity="0.9" />
                        <Stop offset="100%" stopColor={AppColors.blue_051} stopOpacity="0.85" />
                    </LinearGradient>
                </Defs>
                <Rect x="0" y="0" width={width} height="100%" fill="url(#grad)" />
            </Svg>

            {/* 🧱 Content Layer (unchanged) */}
            <View style={styles.sectionContainer}>
                {/* Section Title */}
                <SkeletonPlaceholder
                    backgroundColor={AppColors.white_030}
                    highlightColor={AppColors.white_031}
                    borderRadius={8}
                    speed={1400}
                >
                    <View style={styles.headerTitle} />
                </SkeletonPlaceholder>

                {/* White Cards */}
                {cards.map((_, index) => (
                    <View key={index} style={styles.card}>
                        <SkeletonPlaceholder
                            backgroundColor={AppColors.white_030}
                            highlightColor={AppColors.white_031}
                            borderRadius={8}
                            speed={1400}
                        >
                            {/* Circle Icon */}
                            <View style={styles.icon} />

                            {/* Text lines */}
                            <View style={styles.textBlock}>
                                <View style={styles.lineShort} />
                                <View style={styles.lineMedium} />
                                <View style={styles.lineLong} />
                            </View>
                        </SkeletonPlaceholder>
                    </View>
                ))}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: "relative",
        overflow: "hidden",
        marginVertical: ScaleFont(10),
    },
    gradient: {
        position: "absolute",
        top: ScaleFont(0),
        left: ScaleFont(0),
        right: ScaleFont(0),
        bottom: ScaleFont(0),
        zIndex: 0,
    },
    // Light blue section overlay (for padding consistency)
    sectionContainer: {
        zIndex: 1,
        paddingHorizontal: ScaleFont(24),
        paddingVertical: ScaleFont(20),
    },
    // Section title shimmer
    headerTitle: {
        width: ScaleFont(100),
        height: ScaleFont(16),
        borderRadius: ScaleFont(4),
        marginBottom: ScaleFont(20),
        marginLeft: ScaleFont(5),
    },
    // PURE WHITE cards
    card: {
        backgroundColor: AppColors.white,
        borderRadius: ScaleFont(20),
        paddingVertical: ScaleFont(18),
        paddingHorizontal: ScaleFont(16),
        borderWidth: ScaleFont(1),
        borderColor: AppColors.blue_077,
        marginBottom: ScaleFont(16),
        overflow: "hidden",
    },
    // Inside shimmer shapes
    icon: {
        width: ScaleFont(24),
        height: ScaleFont(24),
        borderRadius: ScaleFont(12),
        marginBottom: ScaleFont(14),
    },
    textBlock: {
        flexDirection: "column",
        gap: ScaleFont(8),
    },
    lineShort: {
        width: "60%",
        height: ScaleFont(8),
        borderRadius: ScaleFont(4),
    },
    lineMedium: {
        width: "85%",
        height: ScaleFont(8),
        borderRadius: ScaleFont(4),
    },
    lineLong: {
        width: "70%",
        height: ScaleFont(8),
        borderRadius: ScaleFont(4),
    },
});

export default HowToApplySkeleton;
