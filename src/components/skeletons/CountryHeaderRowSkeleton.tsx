import React from "react";
import { View, StyleSheet } from "react-native";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";
import { ScaleFont } from "../../common/ScaleFonts";
import { AppColors } from "../../common/Colors";

const HeaderRowSkeleton = () => {
    return (
        <View style={{ backgroundColor: AppColors.white }}>
            <SkeletonPlaceholder
                backgroundColor={AppColors.blue_047}
                highlightColor={AppColors.blue_048}
                borderRadius={8}
            >
                <View style={styles.row}>
                    <View style={styles.leftText} />
                    <View style={styles.rightText} />
                </View>
            </SkeletonPlaceholder>
        </View>
    );
};


export default HeaderRowSkeleton;

const styles = StyleSheet.create({
    row: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: ScaleFont(10),
        marginTop: ScaleFont(25),
        paddingHorizontal: ScaleFont(20),
        paddingTop: ScaleFont(4),
    },
    leftText: {
        width: ScaleFont(80), // approximate width of "About visa"
        height: ScaleFont(20),
        borderRadius: ScaleFont(6),
    },
    rightText: {
        width: ScaleFont(50), // approximate width of "Compare"
        height: ScaleFont(14),
        borderRadius: ScaleFont(6),
    },
});
