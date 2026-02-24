import React from "react";
import { View, StyleSheet, FlatList } from "react-native";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";
import { ScaleFont } from "../../common/ScaleFonts";
import { AppColors } from "../../common/Colors";

const TopDestinationsSkeleton = () => {
    const skeletonColumns = [1, 2, 3]; // simulate 3 scroll groups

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

            {/* Cards */}
            <FlatList
                data={skeletonColumns}
                horizontal
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item) => item.toString()}
                contentContainerStyle={styles.flatListContainer}
                renderItem={() => (
                    <View style={styles.column}>
                        {[1, 2].map((_, idx) => (
                            <View key={idx} style={styles.cardWrapper}>
                                {/* Each card skeleton */}
                                <SkeletonPlaceholder
                                    borderRadius={12}
                                    backgroundColor={AppColors.blue_047}
                                    highlightColor={AppColors.blue_048}
                                    speed={1000}
                                >
                                    <View style={styles.imageBox} />
                                </SkeletonPlaceholder>

                                {/* Overlay content (text shimmer) */}
                                <SkeletonPlaceholder
                                    borderRadius={12}
                                    backgroundColor={AppColors.blue_047}
                                    highlightColor={AppColors.blue_048}
                                    speed={1000}
                                >
                                    <View style={styles.overlay}>
                                        <View style={styles.leftBlock}>
                                            <View style={styles.country} />
                                            <View style={styles.price} />
                                        </View>
                                        <View style={styles.duration} />
                                    </View>
                                </SkeletonPlaceholder>
                            </View>
                        ))}
                    </View>
                )}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: AppColors.white,
        paddingTop: ScaleFont(10),
        paddingBottom: 0,
        height: ScaleFont(550),
        // marginTop: ScaleFont(120),
    },
    header: {
        width: ScaleFont(140),
        height: ScaleFont(18),
        borderRadius: ScaleFont(6),
        marginLeft: ScaleFont(24),
        marginBottom: ScaleFont(14),
    },
    flatListContainer: {
        marginTop:10,
        paddingHorizontal: ScaleFont(25),
        paddingBottom: 0,
    },
    column: {
        flexDirection: "column",
        marginRight: ScaleFont(12),

    },
    cardWrapper: {
        width: ScaleFont(165),
        height: ScaleFont(240),
        borderRadius: ScaleFont(16),
        marginBottom: ScaleFont(12), // ✅ reduced gap between rows
        overflow: "visible"
    },
    imageBox: {
        width: "100%",
        height: ScaleFont(180),
        borderRadius: ScaleFont(16),
    },
    overlay: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-end",
        paddingHorizontal: ScaleFont(10),
        marginTop: ScaleFont(8),
    },
    leftBlock: {
        flexDirection: "column",
    },
    country: {
        width: ScaleFont(80),
        height: ScaleFont(12),
        borderRadius: ScaleFont(4),
        marginBottom: ScaleFont(6),
    },
    price: {
        width: ScaleFont(70),
        height: ScaleFont(10),
        borderRadius: ScaleFont(4),
    },
    duration: {
        width: ScaleFont(55),
        height: ScaleFont(16),
        borderRadius: ScaleFont(10),
    },
});

export default TopDestinationsSkeleton;
