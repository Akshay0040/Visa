import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { ScaleFont } from "../../common/ScaleFonts";
import { Fonts } from "../../common/Fonts";

interface Props {
    price: string;
    visaType: string;
    getDate: string;
    validity: string;
}

const VisaInfoCard: React.FC<Props> = ({
    price,
    visaType,
    getDate,
    validity,
}) => {
    return (
        <View style={styles.cardContainer}>
            {/* ✅ Gradient only at top section */}
            <LinearGradient
                colors={["#E9F3FF", "#F7FBFF", "#FFFFFF"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
                style={styles.gradientTop}
            />

            {/* Content Layer */}
            <View style={styles.contentWrapper}>
                {/* Top Row */}
                <View style={styles.rowBetween}>
                    <Text style={styles.priceText}>{price}</Text>
                    <TouchableOpacity style={styles.editIconWrapper}>
                        <Image
                            source={require("../../assets/pencil_country_screen.png")}
                            style={styles.penciletIcon}
                            resizeMode="contain"
                        />
                    </TouchableOpacity>
                </View>

                {/* Visa type */}
                <Text style={styles.visaTypeText}>{visaType}</Text>

                {/* Dotted Divider */}
                <View style={styles.dottedDivider} />

                {/* Bottom Row */}
                <View style={styles.bottomRow}>
                    <View style={styles.getVisaRow}>
                        <Image
                            source={require("../../assets/product_icon.png")}
                            style={styles.productIcon}
                            resizeMode="contain"
                        />
                        <Text style={styles.getVisaText}>{getDate}</Text>
                    </View>

                    <View style={styles.validityBadge}>
                        <Text style={styles.validityText}>{validity}</Text>
                    </View>
                </View>
            </View>
        </View>
    );
};

export default VisaInfoCard;

const styles = StyleSheet.create({
    cardContainer: {
        borderRadius: ScaleFont(12),
        borderWidth: ScaleFont(2),
        borderColor: "#F2F2F8",
        overflow: "hidden",
        marginTop: ScaleFont(14),
        position: "relative",
    },
    gradientTop: {
        position: "absolute",
        top: ScaleFont(0),
        left: ScaleFont(0),
        right: ScaleFont(0),
        height: "45%", // ✅ gradient covers only top portion
        zIndex: 0,
    },
    contentWrapper: {
        padding: ScaleFont(16),
        zIndex: 1,
        backgroundColor: "transparent",
    },
    rowBetween: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    priceText: {
        fontSize: ScaleFont(20),
        color: "#00366B",
        fontFamily: Fonts.PoppinsSemiBold,
    },
    editIconWrapper: {
        width: ScaleFont(28),
        height: ScaleFont(28),
        borderRadius: ScaleFont(100),
        alignItems: "center",
        justifyContent: "center",
    },
    penciletIcon: {
        width: ScaleFont(28),
        height: ScaleFont(28),
    },
    visaTypeText: {
        fontSize: ScaleFont(12),
        color: "#00366B",
        marginTop: ScaleFont(4),
        fontFamily: Fonts.PoppinsRegular,
    },
    dottedDivider: {
        borderBottomColor: "#C7D7E6",
        borderBottomWidth: ScaleFont(1),
        borderStyle: "dashed",
        marginVertical: ScaleFont(10),
    },
    bottomRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    getVisaRow: {
        flexDirection: "row",
        alignItems: "center",
    },
    productIcon: {
        width: ScaleFont(16),
        height: ScaleFont(16),
    },
    getVisaText: {
        color: "#07A654",
        marginLeft: ScaleFont(6),
        fontSize: ScaleFont(12),
        fontFamily: Fonts.PoppinsRegular,
    },
    validityBadge: {
        backgroundColor: "#E8F1FF",
        marginLeft: ScaleFont(80),
        borderTopLeftRadius: ScaleFont(20),
        borderBottomLeftRadius: ScaleFont(20),
        paddingHorizontal: ScaleFont(15),
        paddingVertical: ScaleFont(6),
        alignSelf: "flex-end",
    },
    validityText: {
        color: "#003366",
        fontSize: ScaleFont(10),
        marginRight: ScaleFont(10),
        fontFamily: Fonts.PoppinsMedium,
    },
});
