// import React from "react";
// import { View, StyleSheet } from "react-native";
// import { ScaleFont } from "../../common/ScaleFonts";

// export default function TopDestinationCardSkeleton() {
//     return (
//         <View style={styles.card}>
//             <View style={styles.imgSkeleton} />
//             <View style={styles.bottomSkeleton}>
//                 <View style={styles.line1} />
//                 <View style={styles.line2} />
//             </View>
//         </View>
//     );
// }

// const styles = StyleSheet.create({
//     card: {
//         width: ScaleFont(180),
//         height: ScaleFont(215),
//         borderRadius: 20,
//         backgroundColor: "#E9F3FF", // lightest soft blue background
//         overflow: "hidden",
//         marginBottom: 16,
//     },
//     imgSkeleton: {
//         width: "100%",
//         height: "80%",
//         backgroundColor: "#D6E9FF", // pale blue – image placeholder
//     },
//     bottomSkeleton: {
//         padding: 10,
//     },
//     line1: {
//         width: "60%",
//         height: 12,
//         backgroundColor: "#C3DBFF", // soft blue line
//         borderRadius: 6,
//         marginBottom: 6,
//     },
//     line2: {
//         width: "40%",
//         height: 12,
//         backgroundColor: "#C3DBFF",
//         borderRadius: 6,
//     },
// });

import React from "react";
import { View, StyleSheet } from "react-native";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";
import { ScaleFont } from "../../common/ScaleFonts";
import { AppColors } from "../../common/Colors";

export default function TopDestinationCardSkeleton() {
    return (
        <View style={styles.card}>
            <SkeletonPlaceholder
                borderRadius={8}
                backgroundColor={AppColors.blue_047}
                highlightColor={AppColors.blue_048}
                speed={1200}
            >
                <View>
                    <View style={styles.imgSkeleton} />
                    <View style={styles.bottomSkeleton}>
                        <View style={styles.line1} />
                        <View style={styles.line2} />
                    </View>
                </View>
            </SkeletonPlaceholder>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        width: ScaleFont(180),
        height: ScaleFont(215),
        borderRadius: 20,
        backgroundColor: AppColors.white_012,
        overflow: "hidden",
        marginBottom: 16,
    },
    imgSkeleton: {
        width: ScaleFont(180),
        height: ScaleFont(172), // 80% of 215
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
    },
    bottomSkeleton: {
        padding: 10,
    },
    line1: {
        width: ScaleFont(108), // 60% of 180
        height: 12,
        borderRadius: 6,
        marginBottom: 6,
    },
    line2: {
        width: ScaleFont(72), // 40% of 180
        height: 12,
        borderRadius: 6,
    },
});