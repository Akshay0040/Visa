// components/skeletons/SearchBarSkeleton.tsx
import React from "react";
import { View, StyleSheet } from "react-native";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";
import { ScaleFont } from "../../common/ScaleFonts";
import { AppColors } from "../../common/Colors";

const SearchBarSkeleton = () => {
    return (
        <SkeletonPlaceholder
            borderRadius={8}
            backgroundColor={AppColors.blue_047}
            highlightColor={AppColors.blue_048}
        >
            <View style={styles.searchBar} />
        </SkeletonPlaceholder>
    );
};

const styles = StyleSheet.create({
    searchBar: {
        width: "100%",
        height: ScaleFont(40),
        borderRadius: ScaleFont(14),
        marginTop: ScaleFont(10),
    },
});

export default SearchBarSkeleton;
