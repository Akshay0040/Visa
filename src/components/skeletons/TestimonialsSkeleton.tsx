import React from "react";
import { View, StyleSheet } from "react-native";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";
import { ScaleFont } from "../../common/ScaleFonts";
import { AppColors } from "../../common/Colors";

const TestimonialsSkeleton = () => {
    return (
        <View style={styles.container}>
            {/* Heading shimmer */}
            <SkeletonPlaceholder
                borderRadius={8}
                backgroundColor={AppColors.blue_047}
                highlightColor={AppColors.blue_048}
                speed={1200}
            >
                <View style={styles.header} />
            </SkeletonPlaceholder>

            {/* Testimonial Card */}
            <View style={styles.card}>
                <SkeletonPlaceholder
                    borderRadius={10}
                    backgroundColor={AppColors.blue_047}
                    highlightColor={AppColors.blue_048}
                    speed={1000}
                >
                    <View style={styles.cardInner}>
                        {/* Avatar */}
                        <View style={styles.avatar} />
                        {/* Two text lines */}
                        <View style={styles.line1} />
                        <View style={styles.line2} />
                        <View style={styles.line3} />
                        <View style={styles.line4} />
                    </View>
                </SkeletonPlaceholder>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: AppColors.white,
        paddingHorizontal: ScaleFont(28),
        paddingVertical: ScaleFont(10),
        marginVertical: ScaleFont(10),
    },

    // Heading shimmer
    header: {
        width: ScaleFont(120),
        height: ScaleFont(14),
        borderRadius: ScaleFont(6),
        marginBottom: ScaleFont(12),
    },

    // Card container
    card: {
        width: "100%",
        borderRadius: ScaleFont(10),
        borderWidth: ScaleFont(1),
        borderColor: AppColors.black_035,
        borderStyle: "dashed",
        backgroundColor: AppColors.white,
        padding: ScaleFont(16),
    },

    // Inside the card shimmer layout
    cardInner: {
        flexDirection: "column",
        justifyContent: "flex-start",
        alignItems: "flex-start",
        gap: ScaleFont(10),
    },

    avatar: {
        width: ScaleFont(60),
        height: ScaleFont(20),
        borderRadius: ScaleFont(13),
    },

    line1: {
        width: "70%",
        height: ScaleFont(6),
        borderRadius: ScaleFont(4),
    },

    line2: {
        width: "60%",
        height: ScaleFont(6),
        borderRadius: ScaleFont(4),
    },
    line3: {
        width: "55%",
        height: ScaleFont(6),
        borderRadius: ScaleFont(4),
    },

    line4: {
        width: "50%",
        height: ScaleFont(6),
        borderRadius: ScaleFont(4),
    },
});

export default TestimonialsSkeleton;
