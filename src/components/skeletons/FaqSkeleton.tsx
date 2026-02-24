import React from "react";
import { View, StyleSheet } from "react-native";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";
import { ScaleFont } from "../../common/ScaleFonts";
import { AppColors } from "../../common/Colors";

const FaqSkeleton = () => {
    return (
        <View style={styles.container}>
            <SkeletonPlaceholder
                borderRadius={8}
                backgroundColor={AppColors.blue_047}
                highlightColor={AppColors.blue_048}
                speed={1200}
            >
                {/* Heading shimmer */}
                <View style={styles.heading} />

                {/* FAQ lines */}
                <View style={styles.faqLine} />
                <View style={styles.faqLine} />
                <View style={styles.faqLine} />
                <View style={styles.faqLine} />
                <View style={styles.faqLine} />
                <View style={styles.faqLine} />
            </SkeletonPlaceholder>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: AppColors.white,
        paddingHorizontal: ScaleFont(28),
        paddingVertical: ScaleFont(10),
        marginVertical: ScaleFont(10),
        marginTop: -ScaleFont(10),
    },
    heading: {
        width: ScaleFont(70),
        height: ScaleFont(16),
        borderRadius: ScaleFont(4),
        marginBottom: ScaleFont(12),
    },
    faqLine: {
        width: "100%",
        height: ScaleFont(30),
        borderRadius: ScaleFont(6),
        marginBottom: ScaleFont(12),
    },
});

export default FaqSkeleton;
