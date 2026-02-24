import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { ScaleFont } from "../../../common/ScaleFonts";
import { Fonts } from "../../../common/Fonts";
import { useTranslation } from "react-i18next";
import { AppColors } from "../../../common/Colors";

interface TravelItineraryProps {
    country: string;
    visaType: string;
    dates: string;
}

const TravelItineraryBox: React.FC<TravelItineraryProps> = ({
    country,
    visaType,
    dates,
}) => {
    const { t } = useTranslation();
    return (
        <View style={styles.container}>
            <Text style={styles.sectionTitle}>{t("Travel itenary")}</Text>

            <View style={styles.card}>
                <View style={styles.row}>
                    <Text style={styles.label}>{t("Destination")}:</Text>
                    <Text style={styles.value}>{country}</Text>
                </View>

                <View style={styles.row}>
                    <Text style={styles.label}>{t("Visa type")}:</Text>
                    <Text style={styles.value}>{visaType}</Text>
                </View>

                <View style={styles.row}>
                    <Text style={styles.label}>{t("Travel dates")}:</Text>
                    <Text style={styles.value}>{dates}</Text>
                </View>
            </View>
        </View>
    );
};

export default TravelItineraryBox;

const styles = StyleSheet.create({
    container: {
        marginTop: ScaleFont(25),
    },
    sectionTitle: {
        fontFamily: Fonts.PoppinsRegular,
        fontSize: ScaleFont(14),
        color: AppColors.white_004,
        marginBottom: ScaleFont(10),
    },
    card: {
        backgroundColor: AppColors.blue_029,
        padding: ScaleFont(15),
        borderRadius: ScaleFont(6),
    },
    row: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: ScaleFont(8),
    },
    label: {
        color: AppColors.white_004,
        fontFamily: Fonts.PoppinsRegular,
        fontSize: ScaleFont(14),
    },
    value: {
        color: AppColors.blue_003,
        fontFamily: Fonts.PoppinsMedium,
        fontSize: ScaleFont(14),
    },
});
