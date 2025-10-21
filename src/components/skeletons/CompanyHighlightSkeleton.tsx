import React from "react";
import { View, StyleSheet } from "react-native";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";
import Svg, { Defs, LinearGradient, Stop, Rect } from "react-native-svg";
import { ScaleFont } from "../../common/ScaleFonts";

const CompanyHighlightSkeleton = () => {
    return (
        <View style={styles.backgroundContainer}>
            <View style={styles.cardWrapper}>
                {/* Gradient Background */}
                <Svg height="100%" width="100%" style={StyleSheet.absoluteFill}>
                    <Defs>
                        <LinearGradient id="cardGradient" x1="0%" y1="100%" x2="100%" y2="0%">
                            <Stop offset="0%" stopColor="#C7E2FF" stopOpacity="0.9" />
                            <Stop offset="50%" stopColor="#A6D3FF" stopOpacity="0.8" />
                            <Stop offset="100%" stopColor="#7CC2FF" stopOpacity="0.7" />
                        </LinearGradient>
                    </Defs>
                    <Rect
                        x="0"
                        y="0"
                        width="100%"
                        height="100%"
                        rx={ScaleFont(24)}
                        fill="url(#cardGradient)"
                    />
                </Svg>

                {/* Card Content */}
                <View style={styles.card}>
                    {/* === Title === */}
                    <SkeletonPlaceholder
                        backgroundColor="#E3E8EF"
                        highlightColor="#F2F4F8"
                        borderRadius={12}
                    >
                        <View style={styles.title} />
                    </SkeletonPlaceholder>

                    {/* === White Banner Row === */}
                    <View style={styles.bannerRow}>
                        <SkeletonPlaceholder
                            backgroundColor="#E3E8EF"
                            highlightColor="#F2F4F8"
                            borderRadius={12}
                        >
                            <View style={styles.bannerInner}>
                                <View style={styles.star} />
                                <View style={styles.bannerTextContainer}>
                                    <View style={styles.bannerText} />
                                    <View style={styles.bannerTextSmall} />
                                </View>
                                <View style={styles.star} />
                            </View>
                        </SkeletonPlaceholder>
                    </View>

                    {/* === White Feature Card === */}
                    <View style={styles.featureCard}>
                        <SkeletonPlaceholder
                            backgroundColor="#E3E8EF"
                            highlightColor="#F2F4F8"
                            borderRadius={12}
                        >
                            <View style={styles.featureContent}>
                                <View style={styles.featureIcon} />
                                <View style={styles.featureTitle} />
                                <View style={styles.featureDesc} />
                            </View>
                        </SkeletonPlaceholder>
                    </View>

                    {/* === Contact Icons === */}
                    <SkeletonPlaceholder
                        backgroundColor="#E3E8EF"
                        highlightColor="#F2F4F8"
                        borderRadius={12}
                    >
                        <View style={styles.contactRow}>
                            {[...Array(3)].map((_, index) => (
                                <View key={index} style={styles.contactIcon} />
                            ))}
                        </View>
                    </SkeletonPlaceholder>
                </View>
            </View>
        </View>
    );
};

export default CompanyHighlightSkeleton;

const styles = StyleSheet.create({
    backgroundContainer: {
        backgroundColor: "#fff",
        borderRadius: ScaleFont(20),
        marginTop: ScaleFont(20),
        paddingHorizontal: ScaleFont(16),
        paddingBottom: ScaleFont(20),
    },
    cardWrapper: {
        borderRadius: ScaleFont(24),
        overflow: "hidden",
        position: "relative",
    },
    card: {
        borderRadius: ScaleFont(24),
        overflow: "hidden",
        alignItems: "center",
        paddingTop: ScaleFont(20),
        paddingBottom: ScaleFont(20),
        paddingHorizontal: ScaleFont(16),
        borderWidth: ScaleFont(2),
        borderColor: "#C3D7FF",
    },

    // === Title ===
    title: {
        width: ScaleFont(200),
        height: ScaleFont(18),
        borderRadius: ScaleFont(6),
        marginBottom: ScaleFont(14),
        alignSelf: "center",
    },

    // === Banner Row ===
    bannerRow: {
        width: "115%",
        backgroundColor: "#fff",
        borderWidth: ScaleFont(1),
        borderColor: "#E6EAF2",
        paddingVertical: ScaleFont(8),
        marginBottom: ScaleFont(20),
        justifyContent: "center",
        alignItems: "center",
    },
    bannerInner: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
    },
    star: {
        width: ScaleFont(18),
        height: ScaleFont(18),
        borderRadius: ScaleFont(9),
        marginHorizontal: ScaleFont(10),
    },
    bannerTextContainer: {
        alignItems: "center",
        justifyContent: "center",
    },
    bannerText: {
        width: ScaleFont(160),
        height: ScaleFont(12),
        borderRadius: ScaleFont(6),
        marginBottom: ScaleFont(6),
    },
    bannerTextSmall: {
        width: ScaleFont(140),
        height: ScaleFont(10),
        borderRadius: ScaleFont(6),
    },

    // === Feature Card ===
    featureCard: {
        width: "80%",
        backgroundColor: "#fff",
        borderRadius: ScaleFont(14),
        borderWidth: ScaleFont(1.5),
        borderColor: "#E6EAF2",
        alignItems: "center",
        paddingVertical: ScaleFont(20),
        paddingHorizontal: ScaleFont(10),
        marginBottom: ScaleFont(25),
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
    },
    featureContent: {
        alignItems: "center",
        justifyContent: "center",
    },
    featureIcon: {
        width: ScaleFont(42),
        height: ScaleFont(42),
        borderRadius: ScaleFont(21),
        marginBottom: ScaleFont(10),
    },
    featureTitle: {
        width: ScaleFont(140),
        height: ScaleFont(14),
        borderRadius: ScaleFont(6),
        marginBottom: ScaleFont(6),
    },
    featureDesc: {
        width: ScaleFont(180),
        height: ScaleFont(12),
        borderRadius: ScaleFont(6),
    },

    // === Bottom Contact Icons ===
    contactRow: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
    },
    contactIcon: {
        width: ScaleFont(50),
        height: ScaleFont(50),
        borderRadius: ScaleFont(10),
        marginHorizontal: ScaleFont(12),
    },
});
