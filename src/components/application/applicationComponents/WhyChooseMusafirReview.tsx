import React, { useState } from "react";
import { View, Text, StyleSheet, Image, Pressable } from "react-native";
import { ScaleFont } from "../../../common/ScaleFonts";
import { Fonts } from "../../../common/Fonts";
import { useTranslation } from "react-i18next";
import { Images } from "../../../assets/images";
import { AppColors } from "../../../common/Colors";

type ReviewItem = {
    icon: string;
    title: string;
};

type InteractiveCardProps = {
    item: ReviewItem;
    resolveIcon: (iconName: string) => any;
};

const WhyChooseReviewGrid: React.FC<{ items?: ReviewItem[] }> = ({ items = [] }) => {
    const { t } = useTranslation();
    const resolveIcon = (iconName: string) => {
        const map: Record<string, any> = {
            "icon-visa-discovery.png": Images.tapIcon,
            "icon-quick-trusted.png": Images.hourClockIcon,
            "icon-online-guided.png": Images.mobileAppIcon,
            "icon-transparent-pricing.png": Images.clearPricingIcon,
        };
        return map[iconName] || Images.tapIcon;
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

const InteractiveCard: React.FC<InteractiveCardProps> = ({ item, resolveIcon }) => {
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
        color: AppColors.blue_004,
        marginBottom: ScaleFont(16),
    },
    grid: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
    },
    card: {
        width: "47%",
        backgroundColor: AppColors.white,
        borderRadius: ScaleFont(14),
        borderWidth: ScaleFont(1),
        borderColor: AppColors.blue_007,
        paddingVertical: ScaleFont(18),
        paddingHorizontal: ScaleFont(14),
        marginBottom: ScaleFont(14),

        shadowColor: AppColors.black,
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
        backgroundColor: AppColors.white_013,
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
        color: AppColors.blue_004,
    },
});
