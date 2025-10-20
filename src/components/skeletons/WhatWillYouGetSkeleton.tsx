import React from "react";
import { View, StyleSheet, Dimensions } from "react-native";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";
import { ScaleFont } from "../../common/ScaleFonts";

const { width: screenWidth } = Dimensions.get("window");

const WhatWillYouGetSkeleton = () => {
    return (
        <View style={styles.container}>
            <SkeletonPlaceholder
                backgroundColor="#E3E8EF"
                highlightColor="#F2F4F8"
                borderRadius={12}
            >
                <View style={styles.card}>
                    {/* Title placeholder */}
                    <View style={styles.heading} />

                    {/* One big shimmer box for visa image */}
                    <View style={styles.visaBox} />
                </View>
            </SkeletonPlaceholder>
        </View>
    );
};

export default WhatWillYouGetSkeleton;

const styles = StyleSheet.create({
    container: {
        width: "90%",
        marginLeft: ScaleFont(20),
        paddingVertical: ScaleFont(10),
        marginVertical: ScaleFont(10),
    },
    card: {
        borderWidth: ScaleFont(2),
        borderColor: "#F2F2F8",
        borderRadius: ScaleFont(20),
        backgroundColor: "#FFFFFF",
        paddingVertical: ScaleFont(20),
        paddingHorizontal: ScaleFont(20),
        alignItems: "center",
    },
    heading: {
        width: ScaleFont(180),
        height: ScaleFont(18),
        borderRadius: ScaleFont(6),
        marginBottom: ScaleFont(20),
        marginRight: ScaleFont(125),

    },
    visaBox: {
        width: screenWidth * 0.8, // responsive width (80% of screen)
        height: screenWidth * 0.95, // approximate proportion of visa image
        borderRadius: ScaleFont(15),
    },
});
