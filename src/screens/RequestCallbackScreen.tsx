import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Image, I18nManager } from "react-native";
import { ScaleFont } from '../common/ScaleFonts';
import { Fonts } from '../common/Fonts';
import { useTranslation } from "react-i18next";
import { useRoute, useNavigation, RouteProp } from "@react-navigation/native";
import type { RootStackParamList } from "../navigations/AppNavigator";

interface Props {
    visaAvailable: boolean;
}
type RequestCallbackScreenRouteProp = RouteProp<RootStackParamList, "RequestCallbackScreen">;

const RequestCallbackScreen: React.FC = () => {
    const route = useRoute<RequestCallbackScreenRouteProp>();
    const navigation = useNavigation();
    const visaAvailable = route.params?.visaAvailable ?? true; // Default to true if not provided
    const { t } = useTranslation();
    const [fullName, setFullName] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [agreeTerms, setAgreeTerms] = useState(false);
    const [subscribe, setSubscribe] = useState(false);

    return (
        <View style={styles.container}>

            {/* ✅ FIXED HEADER */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Image
                        source={require('../assets/arrow_left.png')}
                        // style={[styles.icon]} // apply color here
                        style={[styles.icon, I18nManager.isRTL && { transform: [{ scaleX: -1 }] },]}
                    />
                </TouchableOpacity>

                <Text style={styles.screenTitle}>{t("Request a call back")}</Text>
            </View>

            {/* ✅ SCROLL CONTENT BELOW HEADER */}
            <ScrollView contentContainerStyle={styles.scrollContent}>

                <Text style={styles.heading}>
                    {visaAvailable
                        ? t("Need help with your visa?")
                        : t("We're sorry, this visa isn’t available online yet")}
                </Text>

                <Text style={styles.subText}>
                    {visaAvailable
                        ? t("Share your details & our team will guide you with the next steps")
                        : t("Share your details & our visa experts will contact you with alternate options or assist you with a manual experience")}
                </Text>

                {/* Full Name */}
                <Text style={styles.inputLabel}>{t("Full name")}</Text>
                <TextInput
                    style={styles.input}
                    placeholder={t("Full name")}
                    placeholderTextColor="#B5B5B5"
                    value={fullName}
                    onChangeText={setFullName}
                />

                {/* Phone */}
                <Text style={styles.inputLabel}>{t("Phone number")}</Text>
                <TextInput
                    style={styles.input}
                    placeholder={t("Phone number")}
                    placeholderTextColor="#B5B5B5"
                    keyboardType="phone-pad"
                    value={phone}
                    onChangeText={setPhone}
                />

                {/* Email */}
                <Text style={styles.inputLabel}>{t("Email ID")}</Text>
                <TextInput
                    style={styles.input}
                    placeholder={t("Email ID")}
                    placeholderTextColor="#B5B5B5"
                    value={email}
                    onChangeText={setEmail}
                />

                {/* Help Message */}
                <Text style={styles.inputLabel}>{t("Tell us how we can help")}</Text>
                <TextInput
                    style={styles.messageBox}
                    placeholder={t("Eg: Need help applying for schengen visa")}
                    placeholderTextColor="#B5B5B5"
                    value={message}
                    onChangeText={setMessage}
                    multiline
                />

                {/* Terms */}
                {/* <TouchableOpacity
                    style={styles.checkboxContainer}
                    onPress={() => setAgreeTerms(!agreeTerms)}
                >
                    <View style={[styles.checkbox, agreeTerms && styles.checkboxChecked]} /> */}
                <TouchableOpacity
                    style={styles.modalCheckboxContainer}
                    onPress={() => setAgreeTerms(!agreeTerms)}
                >
                    <View
                        style={[
                            styles.modalCheckbox,
                            agreeTerms
                                ? styles.modalCheckboxChecked
                                : styles.modalCheckboxUnchecked,
                        ]}
                    >
                        {agreeTerms && (
                            <Image
                                source={require('../assets/white_check.png')}
                                style={styles.modalCheckmark}
                            />
                        )}
                    </View>
                    <Text style={styles.checkboxText}>
                        {t("I have read & accept the Privacy policy & Terms & conditions")}
                    </Text>
                </TouchableOpacity>

                {/* Subscribe */}
                {/* <TouchableOpacity
                    style={styles.checkboxContainer}
                    onPress={() => setSubscribe(!subscribe)}
                >
                    <View style={[styles.checkbox, subscribe && styles.checkboxChecked]} /> */}
                <TouchableOpacity
                    style={styles.modalCheckboxContainer}
                    onPress={() => setSubscribe(!subscribe)}
                >
                    <View
                        style={[
                            styles.modalCheckbox,
                            subscribe
                                ? styles.modalCheckboxChecked
                                : styles.modalCheckboxUnchecked,
                        ]}
                    >
                        {subscribe && (
                            <Image
                                source={require('../assets/white_check.png')}
                                style={styles.modalCheckmark}
                            />
                        )}
                    </View>
                    <Text style={styles.checkboxText}>
                        {t("Send me visa updates & travel deals by email (optional)")}
                    </Text>
                </TouchableOpacity>

                {/* Submit */}
                <TouchableOpacity
                    style={[styles.button, !agreeTerms && styles.buttonDisabled]}
                    disabled={!agreeTerms}
                >
                    <Text style={styles.buttonText}>{t("Request a call back")}</Text>
                </TouchableOpacity>

            </ScrollView>
        </View>
    );
};

export default RequestCallbackScreen;


const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#FFFFFF",
    },

    header: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: ScaleFont(20),
        paddingVertical: ScaleFont(15),
        marginTop: ScaleFont(30),
    },
    icon: {
        width: ScaleFont(24),
        height: ScaleFont(24),
        tintColor: '#000000', // default color
    },

    backBtn: {
        marginRight: ScaleFont(12),
    },

    screenTitle: {
        fontSize: ScaleFont(16),
        color: "#000000",
        fontFamily: Fonts.PoppinsMedium
    },

    scrollContent: {
        paddingHorizontal: ScaleFont(20),
        paddingBottom: ScaleFont(30),
    },

    heading: {
        fontSize: ScaleFont(18),
        color: "#00366B",
        marginBottom: ScaleFont(6),
        marginTop: ScaleFont(10),
        fontFamily: Fonts.PoppinsMedium
    },

    subText: {
        fontSize: ScaleFont(12),
        color: "#00366B",
        marginBottom: ScaleFont(10),
        lineHeight: ScaleFont(18),
        fontFamily: Fonts.PoppinsRegular
    },

    inputLabel: {
        fontSize: ScaleFont(14),
        color: "#707478",
        marginBottom: ScaleFont(6),
        marginTop: ScaleFont(10),
        fontFamily: Fonts.PoppinsRegular
    },

    input: {
        borderWidth: ScaleFont(2),
        borderColor: "#F2F2F8",
        backgroundColor: "#FFFFFF",
        borderRadius: ScaleFont(14),
        padding: ScaleFont(12),
        fontSize: ScaleFont(14),
        color: "#3F6B96",
        fontFamily: Fonts.PoppinsRegular
    },

    messageBox: {
        height: ScaleFont(100),
        borderWidth: ScaleFont(2),
        borderColor: "#F2F2F8",
        backgroundColor: "#FFFFFF",
        borderRadius: ScaleFont(14),
        padding: ScaleFont(12),
        fontSize: (14),
        color: "#3F6B96",
        textAlignVertical: "top",
        marginBottom: ScaleFont(10),
        fontFamily: Fonts.PoppinsRegular
    },

    checkboxContainer: {
        flexDirection: "row",
        alignItems: "flex-start",
        marginVertical: ScaleFont(10),
    },

    checkbox: {
        width: ScaleFont(16),
        height: (16),
        borderWidth: ScaleFont(1),
        borderColor: "#EAEAEB",
        borderRadius: ScaleFont(4),
        marginRight: ScaleFont(10),
        marginTop: ScaleFont(2),
    },

    checkboxChecked: {
        backgroundColor: "#007BFF",
        borderColor: "#007BFF",
    },

    checkboxText: {
        fontSize: ScaleFont(12),
        color: "#4A5878",
        flex: 1,
        lineHeight: ScaleFont(18),
        fontFamily: Fonts.PoppinsRegular
    },

    button: {
        backgroundColor: "#0087FA",
        paddingVertical: ScaleFont(15),
        borderRadius: ScaleFont(10),
        alignItems: "center",
        marginTop: ScaleFont(20),
        marginBottom: ScaleFont(10),
        borderWidth: ScaleFont(1),
        borderColor: "#0087FA",
        borderBottomWidth: ScaleFont(6),
        borderBottomColor: "#033c78d3"

    },

    buttonText: {
        color: "#FFFFFF",
        fontSize: ScaleFont(14),
        fontFamily: Fonts.PoppinsMedium
    },

    buttonDisabled: {
        backgroundColor: "#B7C3D1",
        borderColor: "#B7C3D1",
        borderBottomWidth: ScaleFont(6),
        borderBottomColor: "#8f9396ff"
    },
    modalCheckboxContainer: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginVertical: ScaleFont(10),
    },
    modalCheckbox: {
        width: ScaleFont(16),
        height: ScaleFont(16),
        borderRadius: ScaleFont(4),
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: ScaleFont(10),
        marginTop: ScaleFont(2),
        borderWidth: ScaleFont(1),
    },
    modalCheckboxChecked: {
        backgroundColor: '#0080FF',
        borderColor: '#0080FF',
    },
    modalCheckboxUnchecked: {
        backgroundColor: '#FFFFFF',
        borderColor: '#EAEAEB',
    },
    modalCheckmark: {
        width: ScaleFont(8),
        height: ScaleFont(8),
        resizeMode: 'contain',
    },
});
