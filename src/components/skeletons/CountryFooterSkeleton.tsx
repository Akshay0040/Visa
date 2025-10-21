import React from "react";
import { View, StyleSheet, Dimensions } from "react-native";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";
import { ScaleFont } from "../../common/ScaleFonts";

const { width } = Dimensions.get("window");

const CountryFooterSkeleton = () => {
    return (
        <View style={styles.container}>
            <SkeletonPlaceholder
                backgroundColor="#E3E8EF"
                highlightColor="#F2F4F8"
                borderRadius={12}
            >
                {/* Chatbot bubble */}
                <View style={styles.chatBubble} />
            </SkeletonPlaceholder>

            {/* Divider line */}
            <View style={styles.divider} />

            <SkeletonPlaceholder
                backgroundColor="#E3E8EF"
                highlightColor="#F2F4F8"
                borderRadius={12}
            >
                {/* Apply now button */}
                <View style={styles.applyButton} />
            </SkeletonPlaceholder>
        </View>
    );
};

export default CountryFooterSkeleton;

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: ScaleFont(20),
        paddingVertical: ScaleFont(15),
        backgroundColor: "#FFFFFF",
    },
    chatBubble: {
        width: width * 0.7,
        height: ScaleFont(40),
        borderRadius: ScaleFont(30),
        alignSelf: "center",
        marginBottom: ScaleFont(1),
    },
    divider: {
        width: "100%",
        height: ScaleFont(1.5),
        backgroundColor: "#F2F2F8",
        marginVertical: ScaleFont(10),
        marginBottom: ScaleFont(15),
    },
    applyButton: {
        width: width * 0.9,
        height: ScaleFont(50),
        borderRadius: ScaleFont(10),
        alignSelf: "center",
    },
});
