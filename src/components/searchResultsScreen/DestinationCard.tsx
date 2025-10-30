import React from "react";
import { View, Text, ImageBackground, StyleSheet } from "react-native";
import { Fonts } from "../../common/Fonts";
import { ScaleFont } from "../../common/ScaleFonts";
import { useTranslation } from "react-i18next";

interface Props {
    image: string;
    name: string;
    price: string;
    time: string;
    width: number;
    module: string;
    isEarliest?: boolean;
}

const DestinationCard: React.FC<Props> = ({ image, name, price, time, width, module,isEarliest }) => {
    const { t } = useTranslation();

    return (
        <ImageBackground
            source={{ uri: image }}
            style={[styles.card]}
            imageStyle={styles.image}
            blurRadius={5}
        >
            <View style={styles.overlay}>
                {module === "TravelDate" && isEarliest ? (
                    <View style={styles.topTagContainer}>
                        <View style={styles.earliesttag}>
                            <Text style={styles.earliestText}>{t('earliest')}</Text>
                        </View>
                    </View>
                ) : null}

                <View style={styles.centerContent}>
                    <Text style={styles.name}>{name}</Text>
                    <Text style={styles.price}>{t('starts')} {price}</Text>
                    <View style={styles.tag}>
                        <Text style={styles.tagText}>{time}</Text>
                    </View>
                </View>
            </View>
        </ImageBackground>
    );
};

export default DestinationCard;

const styles = StyleSheet.create({
    card: {
        height: ScaleFont(230),
        width: ScaleFont(165),
        borderRadius: ScaleFont(20),
        borderWidth: ScaleFont(4),
        borderColor: "#F2F2F8",
        overflow: "hidden",
        backgroundColor: "#E0E0E0",
    },
    topTagContainer: {
        position: "absolute",
        top: -ScaleFont(8),   // ⬅️ was 10 before — move closer to top
        left: 0,
        right: 0,
        alignItems: "center",
    },

    image: {
        borderRadius: ScaleFont(16),
    },
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.25)",
        justifyContent: "center",
        alignItems: "center",
    },
    centerContent: {
        alignItems: "center",
        marginTop: ScaleFont(90),
    },
    name: {
        color: "#fff",
        fontSize: ScaleFont(14),
        textAlign: "center",
        fontFamily: Fonts.PoppinsMedium
    },
    price: {
        color: "#fff",
        fontSize: ScaleFont(12),
        textAlign: "center",
        fontFamily: Fonts.PoppinsRegular
    },
    tag: {
        backgroundColor: "rgba(255,255,255,0.25)",
        borderRadius: ScaleFont(20),
        paddingHorizontal: ScaleFont(10),
        paddingVertical: ScaleFont(4),
        marginTop: ScaleFont(8),
    },
    earliesttag: {
        backgroundColor: "rgba(255, 255, 255, 0.62)",
        borderBottomEndRadius: ScaleFont(10),
        borderBottomStartRadius: ScaleFont(10),
        paddingHorizontal: ScaleFont(10),
        paddingVertical: ScaleFont(4),
        marginTop: ScaleFont(8),
    },
    tagText: {
        color: "#fff",
        fontSize: ScaleFont(10),
        fontFamily: Fonts.PoppinsRegular
    },
    earliestText: {
        color: "#3F6B96",
        fontSize: ScaleFont(10),
        fontFamily: Fonts.PoppinsRegular
    },
});
