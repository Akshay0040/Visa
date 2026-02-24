import React from "react";
import { View, StyleSheet } from "react-native";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";
import { ScaleFont } from "../../common/ScaleFonts";
import { AppColors } from "../../common/Colors";

const HowToGetVisaSectionSkeleton = () => {
    return (
        <View style={styles.backgroundContainer}>
            <SkeletonPlaceholder
                backgroundColor={AppColors.blue_074}
                highlightColor={AppColors.white_019}
                borderRadius={8}
            >
                <View style={styles.card}>
                    {/* === Title === */}
                    <View style={styles.title} />

                    {/* === 4 Steps === */}
                    {[...Array(4)].map((_, index) => (
                        <View key={index} style={styles.stepRow}>
                            <View style={styles.stepIcon} />
                            <View style={styles.stepTextContainer}>
                                <View style={styles.stepTitle} />
                                <View style={styles.stepDesc} />
                                <View style={styles.stepDesc1} />
                            </View>
                        </View>
                    ))}

                    {/* === View all steps link === */}
                    <View style={styles.viewAllContainer}>
                        <View style={styles.viewAllText} />
                    </View>
                </View>
            </SkeletonPlaceholder>
        </View>
    );
};

export default HowToGetVisaSectionSkeleton;

const styles = StyleSheet.create({
    backgroundContainer: {
        backgroundColor: AppColors.white,
        borderRadius: ScaleFont(20),
        marginTop: ScaleFont(20),
        paddingHorizontal: ScaleFont(16),
        paddingBottom: ScaleFont(20),
    },
    card: {
        backgroundColor: AppColors.white,
        borderRadius: ScaleFont(20),
        borderWidth: ScaleFont(2),
        borderColor: AppColors.blue_007,
        overflow: "hidden",
        paddingHorizontal: ScaleFont(16),
        paddingTop: ScaleFont(20),
        paddingBottom: ScaleFont(10),
    },

    // === Title ===
    title: {
        width: ScaleFont(200),
        height: ScaleFont(18),
        borderRadius: ScaleFont(6),
        marginBottom: ScaleFont(20),
    },

    // === Step Rows ===
    stepRow: {
        flexDirection: "row",
        alignItems: "flex-start",
        marginBottom: ScaleFont(18),
    },
    stepIcon: {
        width: ScaleFont(50),
        height: ScaleFont(26),
        borderRadius: ScaleFont(18),
        marginRight: ScaleFont(14),
    },
    stepTextContainer: {
        flex: 1,
    },
    stepTitle: {
        width: ScaleFont(160),
        height: ScaleFont(14),
        borderRadius: ScaleFont(6),
    },
    stepDesc: {
        width: ScaleFont(200),
        height: ScaleFont(10),
        borderRadius: ScaleFont(6),
        marginTop: ScaleFont(6)
    },
    stepDesc1: {
        width: ScaleFont(150),
        height: ScaleFont(10),
        borderRadius: ScaleFont(6),
        marginTop: ScaleFont(6)
    },

    // === Bottom Link ===
    viewAllContainer: {
        borderTopWidth: ScaleFont(2),
        borderTopColor: AppColors.blue_007,
        marginTop: ScaleFont(8),
        paddingTop: ScaleFont(14),
        marginBottom: ScaleFont(10),
        alignItems: "center",
        justifyContent: "center",
    },
    viewAllText: {
        width: ScaleFont(140),
        height: ScaleFont(14),
        borderRadius: ScaleFont(6),
    },
});
