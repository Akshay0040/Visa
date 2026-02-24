// components/skeletons/BannerSkeleton.tsx
import React from "react";
import { View, StyleSheet, Dimensions } from "react-native";
import Svg, { Defs, LinearGradient, Stop, Path } from "react-native-svg";
import { ScaleFont } from "../../common/ScaleFonts";
import NavbarSkeleton from "./NavbarSkeleton";
import TabSelectorSkeleton from "./TabSelectorSkeleton";
import InspireSkeleton from "./InspireSkeleton";
import { AppColors } from "../../common/Colors";

const { width } = Dimensions.get("window");
const CORNER_RADIUS = 30;

const BannerSkeleton = () => {
    const height = ScaleFont(330);

    // Function to mimic the Banner shape with rounded bottom corners
    const getBottomRoundedPath = (w: number, h: number, r: number) => `
    M0,0 
    H${w}
    V${h - r}
    Q${w},${h} ${w - r},${h}
    H${r}
    Q0,${h} 0,${h - r}
    Z
  `;

    return (
        <View style={styles.container}>
            {/* Blue Gradient Background */}
            <Svg height={height} width={width} style={styles.gradient}>
                <Defs>
                    <LinearGradient id="grad" x1="0%" y1="100%" x2="100%" y2="0%">
                        <Stop offset="0%" stopColor={AppColors.blue_049} stopOpacity="0.9" />
                        <Stop offset="50%" stopColor={AppColors.blue_050} stopOpacity="0.8" />
                        <Stop offset="100%" stopColor={AppColors.blue_051} stopOpacity="0.7" />
                    </LinearGradient>
                </Defs>
                <Path
                    d={getBottomRoundedPath(width, height, CORNER_RADIUS)}
                    fill="url(#grad)"
                />
            </Svg>

            {/* Content Layer */}
            <View style={styles.contentWrapper}>
                {/* Navbar Skeleton */}
                <NavbarSkeleton />

                {/* Tab Selector Skeleton */}
                <TabSelectorSkeleton />

                {/* Inspire Me Button Skeleton (animated shimmer) */}
                <InspireSkeleton />
            </View>

        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: "relative",
        width: "100%",
        alignItems: "center",
    },
    gradient: {
        position: "absolute",
        top: ScaleFont(0),
        left: ScaleFont(0),
        right: ScaleFont(0),
        zIndex: ScaleFont(0),
    },
    contentWrapper: {
        paddingHorizontal: ScaleFont(16),
        height: ScaleFont(240),
        width: "100%",
    },
    inspireButtonWrapper: {
        position: "absolute",
        top: ScaleFont(70), // ✅ floats half outside the curved bottom
        alignSelf: "center",
        zIndex: 5,
    },
    inspireButton: {
        width: ScaleFont(140),
        height: ScaleFont(40),
        borderRadius: ScaleFont(20),
    },
});

export default BannerSkeleton;
