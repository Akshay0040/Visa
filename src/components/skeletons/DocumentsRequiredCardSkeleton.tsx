import React from "react";
import { View, StyleSheet } from "react-native";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";
import { ScaleFont } from "../../common/ScaleFonts";
import { AppColors } from "../../common/Colors";

const DocumentsRequiredCardSkeleton = () => {
    return (
        <View style={styles.backgroundContainer}>
            <SkeletonPlaceholder
                backgroundColor={AppColors.blue_074}
                highlightColor={AppColors.white_019}
                borderRadius={8}
            >
                <View style={styles.docsCard}>
                    {/* === Title === */}
                    <View style={styles.title} />

                    {/* === Document items (3 placeholders) === */}
                    {[...Array(3)].map((_, index) => (
                        <View key={index} style={styles.docItem}>
                            <View style={styles.docIcon} />
                            <View>
                                <View style={styles.docName} />
                                <View style={styles.docDesc} />
                            </View>
                        </View>
                    ))}

                    {/* === Bottom bar === */}
                    <View style={styles.viewAllContainer}>
                        <View style={styles.viewAllText} />
                    </View>
                </View>
            </SkeletonPlaceholder>
        </View>
    );
};

export default DocumentsRequiredCardSkeleton;

const styles = StyleSheet.create({
    backgroundContainer: {
        backgroundColor: AppColors.white,
        paddingHorizontal: ScaleFont(16),
        paddingBottom: ScaleFont(20),
    },
    docsCard: {
        backgroundColor: AppColors.white,
        borderRadius: ScaleFont(20),
        borderWidth: ScaleFont(2),
        borderColor: AppColors.blue_007,
        overflow: "hidden",
        paddingBottom: ScaleFont(6),
        marginTop: ScaleFont(4),
    },
    // === Title ===
    title: {
        width: ScaleFont(160),
        height: ScaleFont(20),
        borderRadius: ScaleFont(8),
        marginTop: ScaleFont(20),
        marginLeft: ScaleFont(16),
        marginBottom: ScaleFont(10),
    },
    // === Document Item ===
    docItem: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: ScaleFont(8),
        paddingHorizontal: ScaleFont(16),
    },
    docIcon: {
        width: ScaleFont(40),
        height: ScaleFont(40),
        borderRadius: ScaleFont(8),
        marginRight: ScaleFont(20),
    },
    docName: {
        width: ScaleFont(100),
        height: ScaleFont(14),
        borderRadius: ScaleFont(6),
        marginBottom: ScaleFont(6),
    },
    docDesc: {
        width: ScaleFont(160),
        height: ScaleFont(12),
        borderRadius: ScaleFont(6),
    },
    // === Bottom “View all documents” bar ===
    viewAllContainer: {
        width: "100%",
        height: ScaleFont(50),
        borderTopWidth: ScaleFont(2),
        borderTopColor: AppColors.blue_007,
        marginTop: ScaleFont(16),
        justifyContent: "center",
        alignItems: "center",
    },
    viewAllText: {
        width: ScaleFont(140),
        height: ScaleFont(14),
        borderRadius: ScaleFont(6),
    },
});
