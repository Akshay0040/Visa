import React from "react";
import { View, StyleSheet } from "react-native";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";
import { ScaleFont } from "../../common/ScaleFonts";
import { AppColors } from "../../common/Colors";

const WhyChooseSkeleton = () => {
    const cards = [1, 2, 3, 4]; // 4 cards for grid

    return (
        <View style={styles.container}>
            {/* Section Heading */}
            <SkeletonPlaceholder
                borderRadius={8}
                backgroundColor={AppColors.blue_047}
                highlightColor={AppColors.blue_048}
                speed={1200}
            >
                <View style={styles.header} />
            </SkeletonPlaceholder>

            {/* Cards Grid */}
            <View style={styles.grid}>
                {cards.map((_, index) => (
                    <View key={index} style={styles.card}>
                        {/* Icon shimmer */}
                        <SkeletonPlaceholder
                            borderRadius={18}
                            backgroundColor={AppColors.blue_047}
                            highlightColor={AppColors.blue_048}
                            speed={1000}
                        >
                            <View style={styles.icon} />
                        </SkeletonPlaceholder>

                        {/* Text lines shimmer */}
                        <View style={styles.textBlock}>
                            <SkeletonPlaceholder
                                borderRadius={4}
                                backgroundColor={AppColors.blue_047}
                                highlightColor={AppColors.blue_048}
                                speed={1000}
                            >
                                <View style={styles.line1} />
                                <View style={styles.line2} />
                                <View style={styles.line3} />
                                <View style={styles.line4} />
                            </SkeletonPlaceholder>
                        </View>
                    </View>
                ))}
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
    header: {
        width: ScaleFont(150),
        height: ScaleFont(16),
        borderRadius: ScaleFont(6),
        marginBottom: ScaleFont(18),
        marginLeft: ScaleFont(5),
    },
    grid: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
        rowGap: ScaleFont(16),
    },
    card: {
        width: "47%",
        borderRadius: ScaleFont(25),
        backgroundColor: AppColors.white,
        borderWidth: ScaleFont(1),
        borderColor: AppColors.blue_007,
        paddingVertical: ScaleFont(20),
        paddingHorizontal: ScaleFont(16),
    },
    icon: {
        width: ScaleFont(36),
        height: ScaleFont(36),
        borderRadius: ScaleFont(18),
        marginBottom: ScaleFont(12),
    },
    textBlock: {
        flexDirection: "column",
        gap: ScaleFont(8),
    },
    line1: {
        width: "85%",
        height: ScaleFont(10),
        borderRadius: ScaleFont(4),
        marginBottom: ScaleFont(8),
    },
    line2: {
        width: "90%",
        height: ScaleFont(10),
        borderRadius: ScaleFont(4),
        marginBottom: ScaleFont(8),
    },
    line3: {
        width: "75%",
        height: ScaleFont(10),
        borderRadius: ScaleFont(4),
        marginBottom: ScaleFont(8),
    },
    line4: {
        width: "65%",
        height: ScaleFont(10),
        borderRadius: ScaleFont(4),
    },
});

export default WhyChooseSkeleton;
