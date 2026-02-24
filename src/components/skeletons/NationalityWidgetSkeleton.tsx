import React from "react";
import { View, StyleSheet, Dimensions } from "react-native";
import Svg, { Defs, LinearGradient, Stop, Rect } from "react-native-svg";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";
import { ScaleFont } from "../../common/ScaleFonts";
import SearchBarSkeleton from "./SearchBarSkeleton";
import { AppColors } from "../../common/Colors";

const { width } = Dimensions.get("window");

const NationalityWidgetSkeleton = () => {
    const countryCards = [1, 2, 3]; // Simulate 3 country image cards

    return (
        <View style={styles.container}>
            {/* 🩵 Gradient background layer */}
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

            {/* Skeletons layered on top */}
            <View style={styles.content}>
                <SkeletonPlaceholder
                    borderRadius={8}
                    backgroundColor={AppColors.blue_047}
                    highlightColor={AppColors.blue_048}
                    speed={1200}
                >
                    <View style={styles.title} />

                    <View style={styles.subtitle} />
                </SkeletonPlaceholder>

                <View style={styles.dropdownContainer}>
                    <SearchBarSkeleton />
                </View>

                <SkeletonPlaceholder
                    borderRadius={8}
                    backgroundColor={AppColors.blue_047}
                    highlightColor={AppColors.blue_048}
                    speed={1200}
                >
                    {/* Continent Pill */}
                    {/* <View style={styles.continentPill} /> */}

                    {/* Country cards */}
                    <View style={styles.countryRow}>
                        {countryCards.map((_, idx) => (
                            <View key={idx} style={styles.countryCard}>
                                <View style={styles.imageBox} />
                                <View style={styles.countryLine} />
                            </View>
                        ))}
                    </View>
                </SkeletonPlaceholder>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: "relative",
        borderRadius: ScaleFont(20),
        overflow: "hidden",
        marginHorizontal: ScaleFont(20),
        marginVertical: ScaleFont(10),
    },
    gradient: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 0,
    },
    content: {
        zIndex: 1,
        paddingVertical: ScaleFont(20),
        paddingHorizontal: ScaleFont(10),
    },
    title: {
        width: ScaleFont(120),
        height: ScaleFont(16),
        borderRadius: ScaleFont(6),
        alignSelf: "center",
        marginBottom: ScaleFont(6),
    },
    subtitle: {
        width: ScaleFont(180),
        height: ScaleFont(12),
        borderRadius: ScaleFont(6),
        alignSelf: "center",
    },
    dropdownContainer: {
        width: "80%",
        alignSelf: "center",
        marginTop: ScaleFont(20),
        marginBottom: ScaleFont(30),
    },
    continentPill: {
        width: ScaleFont(90),
        height: ScaleFont(30),
        borderRadius: ScaleFont(100),
        alignSelf: "center",
        marginBottom: ScaleFont(20),
    },
    countryRow: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        gap: ScaleFont(12),
    },
    countryCard: {
        alignItems: "center",
    },
    imageBox: {
        width: ScaleFont(120),
        height: ScaleFont(120),
        borderRadius: ScaleFont(20),
        marginBottom: ScaleFont(10),
    },
    countryLine: {
        width: ScaleFont(60),
        height: ScaleFont(12),
        borderRadius: ScaleFont(6),
        marginBottom: ScaleFont(6),
    },
});

export default NationalityWidgetSkeleton;
