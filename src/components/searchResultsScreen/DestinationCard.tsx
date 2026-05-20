import React, { useRef, useState } from "react";
import { View, Text, ImageBackground, StyleSheet, Animated, TouchableOpacity } from "react-native";
import { Fonts } from "../../common/Fonts";
import { ScaleFont } from "../../common/ScaleFonts";
import { useTranslation } from "react-i18next";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";
import { Images } from "../../assets/images";
import { AppColors } from "../../common/Colors";

interface Props {
    image: string;
    name: string;
    price: string;
    time: string;
    width: number;
    module: string;
    isEarliest?: boolean;
    onPress?: () => void;
}

const DestinationCard: React.FC<Props> = ({ image, name, price, time, width, module, isEarliest, onPress }) => {
    const { t } = useTranslation();
    const timeUnit = time.trim() === "1" ? t("day") : t("days");

    const [loaded, setLoaded] = useState(false);
    const [imgSource, setImgSource] = useState<{ uri?: string } | number>(
        image ? { uri: image } : Images.dummyIcon // <-- local fallback
    );
    const fadeAnim = useRef(new Animated.Value(0)).current;

    const reveal = () => {
        if (!loaded) setLoaded(true);
        Animated.timing(fadeAnim, { toValue: 1, duration: 250, useNativeDriver: true }).start();
    };

    const handleError = () => {
        const failedUri = typeof imgSource === "object" ? imgSource.uri || "" : "";
        const placeholderUri = failedUri.replace(
            /images\/countries\/[^/?#]+/i,
            "images/destination-placeholder.jpg",
        );

        if (
            placeholderUri &&
            placeholderUri !== failedUri &&
            !failedUri.includes("destination-placeholder.jpg")
        ) {
            setImgSource({ uri: placeholderUri });
            return;
        }

        console.warn("⚠️ Invalid image, loading dummy");
        setImgSource(Images.dummyIcon);
        reveal(); // still show image and hide skeleton
    };

    const CardContent = (
        <View style={styles.card}>
            {!loaded && (
                <View style={StyleSheet.absoluteFill} testID="destination-card-skeleton">
                    <SkeletonPlaceholder borderRadius={16}>
                        <View style={styles.skeleton} />
                    </SkeletonPlaceholder>
                </View>
            )}

            <Animated.View style={[StyleSheet.absoluteFill, { opacity: fadeAnim }]}>
                <ImageBackground
                    testID="destination-card-image"
                    source={imgSource}
                    style={StyleSheet.absoluteFill}
                    imageStyle={styles.image}
                    blurRadius={5}
                    onLoad={reveal}
                    onLoadEnd={reveal}
                    onError={handleError} // <-- fallback trigger
                >
                    <View style={styles.overlay}>
                        {isEarliest && (
                            <View style={styles.topTagContainer}>
                                <View style={styles.earliesttag} testID="destination-card-earliest-tag">
                                    <Text style={styles.earliestText}>{t("earliest")}</Text>
                                </View>
                            </View>
                        )}

                        <View style={styles.centerContent}>
                            <Text style={styles.name}>{name}</Text>
                            <Text style={styles.price}>{t("starts")} {price}</Text>
                            <View style={styles.tag}>
                                <Text style={styles.tagText}>{time} {timeUnit}</Text>
                            </View>
                        </View>
                    </View>
                </ImageBackground>
            </Animated.View>
        </View>
    );

    if (onPress) {
        return (
            <TouchableOpacity activeOpacity={0.8} onPress={onPress}>
                {CardContent}
            </TouchableOpacity>
        );
    }

    return CardContent;
};

export default DestinationCard;

const styles = StyleSheet.create({
    card: {
        height: ScaleFont(230),
        width: ScaleFont(165),
        borderRadius: ScaleFont(20),
        borderWidth: ScaleFont(4),
        borderColor: AppColors.blue_007,
        overflow: "hidden",
        backgroundColor: AppColors.white_001,
    },
    skeleton: {
        height: "100%",
        width: "100%",
        borderRadius: ScaleFont(20),
    },
    topTagContainer: {
        position: "absolute",
        top: -ScaleFont(8),
        left: 0,
        right: 0,
        alignItems: "center",
    },
    image: {
        borderRadius: ScaleFont(16),
    },
    overlay: {
        flex: 1,
        backgroundColor: AppColors.black_054,
        justifyContent: "center",
        alignItems: "center",
    },
    centerContent: {
        alignItems: "center",
        marginTop: ScaleFont(90),
    },
    name: {
        color: AppColors.white,
        fontSize: ScaleFont(14),
        textAlign: "center",
        fontFamily: Fonts.PoppinsMedium,
    },
    price: {
        color: AppColors.white,
        fontSize: ScaleFont(12),
        textAlign: "center",
        fontFamily: Fonts.PoppinsRegular,
    },
    tag: {
        backgroundColor: AppColors.white_037,
        borderRadius: ScaleFont(20),
        paddingHorizontal: ScaleFont(10),
        paddingVertical: ScaleFont(4),
        marginTop: ScaleFont(8),
    },
    earliesttag: {
        backgroundColor: AppColors.white_036,
        borderBottomEndRadius: ScaleFont(10),
        borderBottomStartRadius: ScaleFont(10),
        paddingHorizontal: ScaleFont(10),
        paddingVertical: ScaleFont(4),
        marginTop: ScaleFont(8),
    },
    tagText: {
        color: AppColors.white,
        fontSize: ScaleFont(10),
        fontFamily: Fonts.PoppinsRegular,
    },
    earliestText: {
        color: AppColors.blue_005,
        fontSize: ScaleFont(10),
        fontFamily: Fonts.PoppinsRegular,
    },
});
