// components/skeletons/InspireSkeleton.tsx
import React from "react";
import { View, StyleSheet } from "react-native";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";
import { ScaleFont } from "../../common/ScaleFonts";

const InspireSkeleton = () => {
    return (
        <SkeletonPlaceholder
            borderRadius={20}
            backgroundColor="#E1E9EE"
            highlightColor="#F2F8FC"
            speed={1200}
        >
            <View style={styles.wrapper}>
                <View style={styles.button} />
            </View>
        </SkeletonPlaceholder>
    );
};

const styles = StyleSheet.create({
    wrapper: {
        alignItems: "center",
        marginTop: ScaleFont(25),
    },
    button: {
        width: ScaleFont(140),
        height: ScaleFont(40),
        borderRadius: ScaleFont(20),
    },
});

export default InspireSkeleton;
