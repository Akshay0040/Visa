import React, { useState } from "react";
import { View, Text, StyleSheet, Image, Pressable } from "react-native";
import { ScaleFont } from "../../../common/ScaleFonts";
import { Fonts } from "../../../common/Fonts";
import { useTranslation } from "react-i18next";

const WhyChooseReviewGrid = ({ items = [] }) => {
    const { t } = useTranslation();
    const resolveIcon = (iconName: string) => {
        const map: Record<string, any> = {
            "icon-visa-discovery.png": require("../../../assets/tap.png"),
            "icon-quick-trusted.png": require("../../../assets/hour_clock.png"),
            "icon-online-guided.png": require("../../../assets/mobile_app.png"),
            "icon-transparent-pricing.png": require("../../../assets/clear_pricing.png"),
        };
        return map[iconName] || require("../../../assets/tap.png");
    };

    return (
        <View style={styles.container}>
            <Text style={styles.heading}>{t("why_choose_musafir")}</Text>

            <View style={styles.grid}>
                {items.map((item, idx) => (
                    <InteractiveCard key={idx} item={item} resolveIcon={resolveIcon} />
                ))}
            </View>
        </View>
    );
};

const InteractiveCard = ({ item, resolveIcon }) => {
    const [pressed, setPressed] = useState(false);

    return (
        <Pressable
            onPressIn={() => setPressed(true)}
            onPressOut={() => setPressed(false)}
            style={[styles.card, pressed && styles.cardPressed]}
        >
            <View style={styles.iconWrapper}>
                <Image source={resolveIcon(item.icon)} style={styles.icon} />
            </View>

            <Text style={styles.title}>{item.title}</Text>
        </Pressable>
    );
};

export default WhyChooseReviewGrid;

const styles = StyleSheet.create({
    container: {
        marginTop: ScaleFont(25),
        marginBottom:ScaleFont(25),
    },
    heading: {
        fontFamily: Fonts.PoppinsSemiBold,
        fontSize: ScaleFont(16),
        color: "#003669",
        marginBottom: ScaleFont(16),
    },
    grid: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
    },
    card: {
        width: "47%",
        backgroundColor: "#fff",
        borderRadius: ScaleFont(14),
        borderWidth: ScaleFont(1),
        borderColor: "#F2F2F8",
        paddingVertical: ScaleFont(18),
        paddingHorizontal: ScaleFont(14),
        marginBottom: ScaleFont(14),

        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 2 },
        elevation: 2,
    },
    cardPressed: {
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 5,
        transform: [{ scale: 0.98 }],
    },
    iconWrapper: {
        width: ScaleFont(40),
        height: ScaleFont(40),
        backgroundColor: "#F9F9F9",
        borderRadius: ScaleFont(20),
        justifyContent: "center",
        alignItems: "center",
        marginBottom: ScaleFont(10),
    },
    icon: {
        width: ScaleFont(25),
        height: ScaleFont(25),
    },
    title: {
        fontFamily: Fonts.PoppinsSemiBold,
        fontSize: ScaleFont(12),
        color: "#003669",
    },
});
