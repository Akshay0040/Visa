import React from "react";
import { View, StyleSheet } from "react-native";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";
import { ScaleFont } from "../../common/ScaleFonts";
import { AppColors } from "../../common/Colors";

const OfferSkeleton = () => {
    return (
        <View style={styles.container}>
            {/* Section Title */}
            <SkeletonPlaceholder
                borderRadius={8}
                backgroundColor={AppColors.blue_047}
                highlightColor={AppColors.blue_048}
                speed={1200}
            >
                <View style={styles.header} />
            </SkeletonPlaceholder>

            {/* Offer Banner */}
            <SkeletonPlaceholder
                borderRadius={16}
                backgroundColor={AppColors.blue_047}
                highlightColor={AppColors.blue_048}
                speed={1000}
            >
                <View style={styles.banner} />

            </SkeletonPlaceholder>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: AppColors.white,
        paddingHorizontal: ScaleFont(16),
        paddingVertical: ScaleFont(12),
        marginTop: -ScaleFont(80),
    },
    header: {
        width: ScaleFont(80),
        height: ScaleFont(16),
        borderRadius: ScaleFont(6),
        marginBottom: ScaleFont(14),
    },
    banner: {
        width: "100%",
        height: ScaleFont(126),
        borderRadius: ScaleFont(20),
    },
    textBlock: {
        width: "70%",
    },
    offerTitle: {
        width: "60%",
        height: ScaleFont(16),
        borderRadius: ScaleFont(4),
        marginBottom: ScaleFont(8),
    },
    offerSubtext: {
        width: "50%",
        height: ScaleFont(14),
        borderRadius: ScaleFont(4),
        marginBottom: ScaleFont(12),
    },
    button: {
        width: "100%",
        height: ScaleFont(126),
        borderRadius: ScaleFont(100),
    },
});

export default OfferSkeleton;
