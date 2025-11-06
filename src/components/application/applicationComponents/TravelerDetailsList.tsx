import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { ScaleFont } from "../../../common/ScaleFonts";
import { Fonts } from "../../../common/Fonts";
import { Traveler } from "../../../utils/travelers";
import { useTranslation } from "react-i18next";

interface TravelerDetailsListProps {
    travelers: Traveler[];
    onEditPress: (index: number) => void;
    onAddTraveler: () => void;
}

const TravelerDetailsList: React.FC<TravelerDetailsListProps> = ({
    travelers,
    onEditPress,
    onAddTraveler,
}) => {
    const { t } = useTranslation();
    return (
        <View>
            <Text style={styles.sectionTitle}>{t("Traveler details")}</Text>

            {travelers.map((t, index) => (
                <View key={t.id} style={styles.travelerCard}>
                    <View style={styles.row}>
                        <View style={styles.iconBox}><View style={styles.dot} /></View>

                        <View style={{ flex: 1 }}>
                            <Text style={styles.travelerName}>{t.name}</Text>
                            {/* ✅ Removed passport and expiry display - only show name */}
                        </View>

                        <TouchableOpacity onPress={() => onEditPress(index)}>
                            <Text style={styles.editText}>Edit</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            ))}

            <TouchableOpacity onPress={onAddTraveler}>
                <Text style={styles.addTraveler}>{t("Add a traveler")}</Text>
            </TouchableOpacity>
        </View>
    );
};

export default TravelerDetailsList;

const styles = StyleSheet.create({
    sectionTitle: {
        fontFamily: Fonts.PoppinsRegular,
        fontSize: ScaleFont(14),
        color: "#707478",
        marginBottom: ScaleFont(12),
    },
    travelerCard: {
        backgroundColor: "#E6F2FF66",
        borderRadius: ScaleFont(6),
        padding: ScaleFont(12),
        marginBottom: ScaleFont(10),
    },
    row: {
        flexDirection: "row",
        alignItems: "center",
    },
    iconBox: {
        width: ScaleFont(22),
        height: ScaleFont(22),
        borderRadius: ScaleFont(4),
        backgroundColor: "#fff",
        justifyContent: "center",
        alignItems: "center",
        marginRight: ScaleFont(10),
    },
    dot: {
        width: ScaleFont(4),
        height: ScaleFont(4),
        borderRadius: ScaleFont(4),
        backgroundColor: "#D1D5DB",
    },
    travelerName: {
        fontFamily: Fonts.PoppinsMedium,
        fontSize: ScaleFont(14),
        color: "#00366B",
        // marginBottom: ScaleFont(2),
    },
    editText: {
        color: "#0080FF",
        fontSize: ScaleFont(14),
        fontFamily: Fonts.PoppinsMedium,
        // paddingLeft: ScaleFont(10),
        marginRight: ScaleFont(5),
    },
    addTraveler: {
        color: "#0087FA",
        fontFamily: Fonts.PoppinsMedium,
        marginTop: ScaleFont(8),
        fontSize: ScaleFont(14),
        textAlign: "center",
    },
});
