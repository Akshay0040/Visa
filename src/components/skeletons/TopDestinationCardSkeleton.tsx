import React from "react";
import { View, StyleSheet } from "react-native";
import { ScaleFont } from "../../common/ScaleFonts";

export default function TopDestinationCardSkeleton() {
    return (
        <View style={styles.card}>
            <View style={styles.imgSkeleton} />
            <View style={styles.bottomSkeleton}>
                <View style={styles.line1} />
                <View style={styles.line2} />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        width: ScaleFont(180),
        height: ScaleFont(215),
        borderRadius: 20,
        backgroundColor: "#E9F3FF", // lightest soft blue background
        overflow: "hidden",
        marginBottom: 16,
    },
    imgSkeleton: {
        width: "100%",
        height: "80%",
        backgroundColor: "#D6E9FF", // pale blue – image placeholder
    },
    bottomSkeleton: {
        padding: 10,
    },
    line1: {
        width: "60%",
        height: 12,
        backgroundColor: "#C3DBFF", // soft blue line
        borderRadius: 6,
        marginBottom: 6,
    },
    line2: {
        width: "40%",
        height: 12,
        backgroundColor: "#C3DBFF",
        borderRadius: 6,
    },
});
