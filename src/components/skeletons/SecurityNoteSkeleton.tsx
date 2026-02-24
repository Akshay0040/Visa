import React from "react";
import { View, StyleSheet } from "react-native";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";
import { ScaleFont } from "../../common/ScaleFonts";
import { AppColors } from "../../common/Colors";

const SecurityNoteSkeleton = () => {
    return (
        <View style={styles.backgroundContainer}>
            <SkeletonPlaceholder
                backgroundColor={AppColors.blue_074}
                highlightColor={AppColors.white_019}
                borderRadius={8}
            >
                <View style={styles.container}>
                    {/* 🔒 Icon Placeholder */}
                    <View style={styles.icon} />

                    {/* 💬 Text Lines */}
                    <View style={styles.textLine1} />
                    <View style={styles.textLine2} />
                    <View style={styles.textLine3} />
                </View>
            </SkeletonPlaceholder>
        </View>
    );
};

export default SecurityNoteSkeleton;

const styles = StyleSheet.create({
    backgroundContainer: {
        backgroundColor: AppColors.white,
        paddingVertical: ScaleFont(20),
        alignItems: "center",
    },
    container: {
        alignItems: "center",
        justifyContent: "center",
    },
    icon: {
        width: ScaleFont(60),
        height: ScaleFont(60),
        borderRadius: ScaleFont(30),
        marginBottom: ScaleFont(10),
    },
    textLine1: {
        width: ScaleFont(260),
        height: ScaleFont(12),
        borderRadius: ScaleFont(6),
        marginBottom: ScaleFont(6),
    },
    textLine2: {
        width: ScaleFont(200),
        height: ScaleFont(12),
        borderRadius: ScaleFont(6),
        marginBottom: ScaleFont(6),
    },
    textLine3: {
        width: ScaleFont(120),
        height: ScaleFont(12),
        borderRadius: ScaleFont(6),
    },
});
