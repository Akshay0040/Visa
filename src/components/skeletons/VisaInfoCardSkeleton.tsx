import React from "react";
import { View, StyleSheet } from "react-native";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";
import Svg, { Defs, LinearGradient, Stop, Rect } from "react-native-svg";
import { ScaleFont } from "../../common/ScaleFonts";
import { AppColors } from "../../common/Colors";

const VisaInfoCardSkeleton = () => {
    return (
        <View style={{ backgroundColor: AppColors.white, paddingHorizontal: 20 }}>
            <View style={styles.backgroundContainer}>
                {/* Gradient Background */}
                <View style={styles.cardWrapper}>
                    <Svg height="100%" width="100%" style={StyleSheet.absoluteFill}>
                        <Defs>
                            <LinearGradient id="cardGradient" x1="0%" y1="100%" x2="100%" y2="0%">
                                <Stop offset="0%" stopColor={AppColors.blue_049} stopOpacity="0.9" />
                                <Stop offset="50%" stopColor={AppColors.blue_050} stopOpacity="0.8" />
                                <Stop offset="100%" stopColor={AppColors.blue_051} stopOpacity="0.7" />
                            </LinearGradient>
                        </Defs>
                        <Rect
                            x="0"
                            y="0"
                            width="100%"
                            height="100%"
                            rx={ScaleFont(12)}
                            fill="url(#cardGradient)"
                        />
                    </Svg>

                    {/* Skeleton Placeholder Content */}
                    <View style={styles.cardContainer}>
                        <SkeletonPlaceholder
                            backgroundColor={AppColors.blue_074}
                            highlightColor={AppColors.white_019}
                            borderRadius={8}
                        >
                            {/* ===== Top Row ===== */}
                            <View style={styles.rowBetween}>
                                <View style={styles.price} />
                                <View style={styles.editIcon} />
                            </View>

                            {/* ===== Visa Type Lines ===== */}
                            <View style={styles.visaTypeLine1} />
                            <View style={styles.visaTypeLine2} />

                            {/* ===== Dotted Divider Placeholder ===== */}
                            <View style={styles.divider} />

                            {/* ===== Bottom Row ===== */}
                            <View style={styles.bottomRow}>
                                {/* Left: Get Visa Row */}
                                <View style={styles.getVisaRow}>
                                    <View style={styles.icon} />
                                    <View style={styles.getVisaText} />
                                </View>

                                {/* Right: Validity Badge */}
                                <View style={styles.validityBadge} />
                            </View>
                        </SkeletonPlaceholder>
                    </View>
                </View>
            </View>
        </View>
    );
};

export default VisaInfoCardSkeleton;

const styles = StyleSheet.create({
    backgroundContainer: {
        backgroundColor: AppColors.brown_001, // outer container background
        borderRadius: ScaleFont(20),
        marginTop: ScaleFont(14),
        marginBottom: ScaleFont(20),
    },
    cardWrapper: {
        borderRadius: ScaleFont(12),
        overflow: "hidden",
        position: "relative",
        height: ScaleFont(155),
    },
    cardContainer: {
        padding: ScaleFont(16),
        borderRadius: ScaleFont(12),
        overflow: "hidden",
    },
    // === TOP SECTION ===
    rowBetween: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: ScaleFont(8),
    },
    price: {
        width: ScaleFont(80),
        height: ScaleFont(24),
        borderRadius: ScaleFont(6),
    },
    editIcon: {
        width: ScaleFont(28),
        height: ScaleFont(28),
        borderRadius: ScaleFont(14),
    },

    // === VISA TYPE TEXT ===
    visaTypeLine1: {
        width: "80%",
        height: ScaleFont(12),
        borderRadius: ScaleFont(6),
        marginBottom: ScaleFont(6),
    },
    visaTypeLine2: {
        width: "65%",
        height: ScaleFont(12),
        borderRadius: ScaleFont(6),
        marginBottom: ScaleFont(9),
    },

    // === DIVIDER ===
    divider: {
        width: "100%",
        height: ScaleFont(1),
        borderRadius: ScaleFont(1),
        marginVertical: ScaleFont(8),
    },

    // === BOTTOM SECTION ===
    bottomRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: ScaleFont(4),
    },
    getVisaRow: {
        flexDirection: "row",
        alignItems: "center",
    },
    icon: {
        width: ScaleFont(16),
        height: ScaleFont(16),
        borderRadius: ScaleFont(8),
        marginRight: ScaleFont(6),
    },
    getVisaText: {
        width: ScaleFont(110),
        height: ScaleFont(12),
        borderRadius: ScaleFont(6),
    },
    validityBadge: {
        width: ScaleFont(120),
        height: ScaleFont(26),
        borderRadius: ScaleFont(20),
    },
});
