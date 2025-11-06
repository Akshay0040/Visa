import React from "react";
import { View, Text, Modal, StyleSheet, TouchableOpacity } from "react-native";
import { ScaleFont } from "../../../common/ScaleFonts";
import { Fonts } from "../../../common/Fonts";
import { Traveler } from "../../../utils/travelers";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useTranslation } from "react-i18next";

interface Props {
    visible: boolean;
    onClose: () => void;
    payment: any;
    travelers?: Traveler[]; // ✅ Optional travelers for dynamic calculation
}

const FareBreakupModal: React.FC<Props> = ({ visible, onClose, payment }) => {
    const { t } = useTranslation();
    const currency = payment?.currency ?? "₹";
    const breakup = payment?.breakup ?? [];
    const totalFare = payment?.totalFare ?? 0;

    const formatValue = (item: any) => {
        // ✅ For adult & child traveler lines
        if (item.basePrice && item.count) {
            return `${currency}${item.basePrice} × ${item.count} = ${currency}${item.amount}`;
        }

        // ✅ For taxes with percentage
        if (item.percentage) {
            return `${currency}${item.amount}`;
        }

        // ✅ Default case
        return `${currency}${item.amount}`;
    };

    return (
        <Modal visible={visible} transparent animationType="none">
            <View style={styles.overlay}>
                <View style={styles.sheet}>

                    {/* Close Button */}
                    <View style={styles.closeWrapper}>
                        <TouchableOpacity style={styles.closeCircle} onPress={onClose}>
                            <Icon name="close" size={24} color="#000000" />
                        </TouchableOpacity>
                    </View>

                    <Text style={styles.title}>{t("Fare breakup")}</Text>

                    {breakup.map((item: any, index: number) => {
                        const isLastTravelerRow =
                            item.basePrice && item.count &&                 // adult/child rows
                            !(breakup[index + 1]?.basePrice && breakup[index + 1]?.count);

                        const isLastServiceRow =
                            item.title?.toLowerCase().includes("service") ||
                            (item.title?.toLowerCase().includes("fees") &&
                                !breakup[index + 1]?.title?.toLowerCase().includes("fees") &&
                                !breakup[index + 1]?.percentage);

                        return (
                            <View key={index}>
                                <View style={styles.row}>
                                    <Text style={styles.label}>
                                        {item.title}
                                        {item.count ? ` (${item.count})` : ""}
                                    </Text>
                                    <Text style={styles.value}>{formatValue(item)}</Text>
                                </View>

                                {/* ✅ Show dotted line only after correct sections */}
                                {(isLastTravelerRow || isLastServiceRow) && (
                                    <View style={styles.dottedLine} />
                                )}
                            </View>
                        );
                    })}

                    {/* Solid divider */}
                    <View style={styles.separator} />

                    {/* Total */}
                    <View style={styles.row}>
                        <Text style={[styles.label, styles.totalLabel]}>{t("Total")}</Text>
                        <Text style={styles.totalValue}>{currency}{totalFare}</Text>
                    </View>

                    <TouchableOpacity style={styles.button} onPress={onClose}>
                        <Text style={styles.buttonText}>{t("Got it")}</Text>
                    </TouchableOpacity>

                </View>
            </View>
        </Modal>
    );
};

export default FareBreakupModal;

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.4)",
        justifyContent: "flex-end"
    },
    sheet: {
        backgroundColor: "#fff",
        borderTopLeftRadius: ScaleFont(30),
        borderTopRightRadius: ScaleFont(30),
        paddingHorizontal: ScaleFont(25),
        paddingTop: ScaleFont(45),
        paddingBottom: ScaleFont(30)
    },
    closeWrapper: {
        position: "absolute",
        top: -ScaleFont(40),
        left: 0,
        right: 0,
        alignItems: "center"
    },
    closeCircle: {
        backgroundColor: "#fff",
        width: ScaleFont(32),
        height: ScaleFont(32),
        borderRadius: ScaleFont(16),
        justifyContent: "center",
        alignItems: "center",
        elevation: 5
    },
    title: {
        fontSize: ScaleFont(16),
        fontFamily: Fonts.PoppinsSemiBold,
        color: "#00366B",
        marginBottom: ScaleFont(20)
    },
    row: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: ScaleFont(10)
    },
    label: {
        fontSize: ScaleFont(14),
        fontFamily: Fonts.PoppinsMedium,
        color: "#707478"
    },
    value: {
        fontSize: ScaleFont(14),
        fontFamily: Fonts.PoppinsMedium,
        color: "#00366B"
    },
    dottedLine: {
        borderBottomWidth: 1,
        borderBottomColor: "#9D9FA3",
        borderStyle: "dashed",
        marginVertical: ScaleFont(6)
    },
    separator: {
        height: 1,
        backgroundColor: "#00366B",
        marginVertical: ScaleFont(10),
        marginBottom: ScaleFont(10),
    },
    totalLabel: {
        fontFamily: Fonts.PoppinsMedium,
        fontSize: ScaleFont(20),
        color: "#707478"
    },
    totalValue: {
        fontSize: ScaleFont(20),
        fontFamily: Fonts.PoppinsSemiBold,
        color: "#00366B"
    },
    button: {
        backgroundColor: "#0087FA",
        paddingVertical: ScaleFont(14),
        borderRadius: ScaleFont(10),
        borderWidth: ScaleFont(1),
        borderColor: "#0087FA",
        alignItems: "center",
        marginTop: ScaleFont(10),
        borderBottomWidth: ScaleFont(6),
        borderBottomColor: "#0868cf",
    },
    buttonText: {
        color: "#fff",
        fontFamily: Fonts.PoppinsMedium,
        fontSize: ScaleFont(14)
    }
});
