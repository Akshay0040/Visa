// components/skeletons/TabSelectorSkeleton.tsx
import React from "react";
import { View, StyleSheet } from "react-native";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";
import { ScaleFont } from "../../common/ScaleFonts";
import SearchBarSkeleton from "./SearchBarSkeleton";
import { AppColors } from "../../common/Colors";

const TabSelectorSkeleton = () => {
    return (
        <View style={styles.container}>
            <SkeletonPlaceholder
                borderRadius={8}
                backgroundColor={AppColors.blue_047}
                highlightColor={AppColors.blue_048}
            >
                {/* Top tabs row */}
                <View style={styles.tabsRow}>
                    {[1, 2, 3].map((_, index) => (
                        <View key={index} style={styles.tabItem}>
                            <View style={styles.tabIcon} />
                            <View style={styles.tabText} />
                        </View>
                    ))}
                </View>
            </SkeletonPlaceholder>

            {/* Reusable SearchBarSkeleton */}
            <SearchBarSkeleton />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: "100%",
        paddingHorizontal: ScaleFont(16),
        marginTop: ScaleFont(30),
    },
    tabsRow: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        columnGap: ScaleFont(40),
        marginBottom: ScaleFont(20),
    },
    tabItem: {
        alignItems: "center",
        gap: ScaleFont(8),
    },
    tabIcon: {
        width: ScaleFont(60),
        height: ScaleFont(60),
        borderRadius: ScaleFont(12),
    },
    tabText: {
        width: ScaleFont(50),
        height: ScaleFont(12),
        borderRadius: ScaleFont(6),
    },
});

export default TabSelectorSkeleton;
