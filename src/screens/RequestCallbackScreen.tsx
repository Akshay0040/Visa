import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView } from "react-native";

interface Props {
    visaAvailable: boolean; // true = screen1, false = screen2
}

const RequestCallbackScreen: React.FC<Props> = ({ visaAvailable }) => {
    const [fullName, setFullName] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [agreeTerms, setAgreeTerms] = useState(false);
    const [subscribe, setSubscribe] = useState(false);
    const isVisaOnline = false;

    return (
        <ScrollView style={styles.container}>
            {/* Back Title */}
            <Text style={styles.screenTitle}>Request a call back</Text>

            {/* ✅ Dynamic Title + Subtitle */}
            <Text style={styles.heading}>
                {visaAvailable
                    ? "Need help with your visa?"
                    : "We're sorry, this visa isn’t available online yet"}
            </Text>

            <Text style={styles.subText}>
                {visaAvailable
                    ? "Share your details & our team will guide you with the next steps"
                    : "Share your details & our visa experts will contact you with alternate options or assist you with a manual experience"}
            </Text>

            {/* ✅ Full Name */}
            <Text style={styles.inputLabel}>Full name</Text>
            <TextInput
                style={styles.input}
                placeholder="Harsh Chaudhari"
                placeholderTextColor="#A8B3C6"
                value={fullName}
                onChangeText={setFullName}
            />

            {/* ✅ Phone Number */}
            <Text style={styles.inputLabel}>Phone number</Text>
            <TextInput
                style={styles.input}
                placeholder="+91"
                placeholderTextColor="#A8B3C6"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
            />

            {/* ✅ Email */}
            <Text style={styles.inputLabel}>Email ID</Text>
            <TextInput
                style={styles.input}
                placeholder="harsh@gmail.com"
                placeholderTextColor="#A8B3C6"
                value={email}
                onChangeText={setEmail}
            />

            {/* ✅ Help Message */}
            <Text style={styles.inputLabel}>Tell us how we can help</Text>
            <TextInput
                style={styles.messageBox}
                placeholder="Eg: Need help applying for schengen visa"
                placeholderTextColor="#A8B3C6"
                value={message}
                onChangeText={setMessage}
                multiline
            />

            {/* ✅ Terms Checkbox */}
            <TouchableOpacity
                style={styles.checkboxContainer}
                onPress={() => setAgreeTerms(!agreeTerms)}
            >
                <View style={[styles.checkbox, agreeTerms && styles.checkboxChecked]} />
                <Text style={styles.checkboxText}>
                    I have read & accept the Privacy policy & Terms & conditions
                </Text>
            </TouchableOpacity>

            {/* ✅ Email Updates Checkbox */}
            <TouchableOpacity
                style={styles.checkboxContainer}
                onPress={() => setSubscribe(!subscribe)}
            >
                <View style={[styles.checkbox, subscribe && styles.checkboxChecked]} />
                <Text style={styles.checkboxText}>
                    Send me visa updates & travel deals by email (optional)
                </Text>
            </TouchableOpacity>

            {/* Submit */}
            <TouchableOpacity
                style={[styles.button, !agreeTerms && styles.buttonDisabled]}
                disabled={!agreeTerms} // ✅ disable when unchecked
                onPress={() => {
                    if (agreeTerms) {
                        console.log("Submit form");
                    }
                }}
            >
                <Text style={styles.buttonText}>Request a call back</Text>
            </TouchableOpacity>

        </ScrollView>
    );
};

export default RequestCallbackScreen;

const styles = StyleSheet.create({
    container: {
        padding: 20,
        backgroundColor: "#FFFFFF",
        flex: 1,
    },

    screenTitle: {
        fontSize: 16,
        fontWeight: "500",
        color: "#00224F",
        marginBottom: 15,
    },

    heading: {
        fontSize: 20,
        fontWeight: "700",
        color: "#00224F",
        marginBottom: 6,
    },

    subText: {
        fontSize: 13,
        color: "#7B8BA3",
        marginBottom: 20,
        lineHeight: 18,
    },

    inputLabel: {
        fontSize: 13,
        fontWeight: "500",
        color: "#5F6C85",
        marginBottom: 6,
        marginTop: 12,
    },

    input: {
        borderWidth: 1,
        borderColor: "#E8ECF1",
        backgroundColor: "#F9FBFF",
        borderRadius: 12,
        padding: 14,
        fontSize: 15,
        color: "#002C77",
        marginBottom: 4,
    },

    messageBox: {
        height: 100,
        borderWidth: 1,
        borderColor: "#E8ECF1",
        backgroundColor: "#F9FBFF",
        borderRadius: 12,
        padding: 14,
        fontSize: 15,
        color: "#002C77",
        marginBottom: 10,
        textAlignVertical: "top",
    },

    checkboxContainer: {
        flexDirection: "row",
        alignItems: "center",
        marginVertical: 10,
    },

    checkbox: {
        width: 20,
        height: 20,
        borderWidth: 1,
        borderColor: "#607089",
        borderRadius: 4,
        marginRight: 10,
    },

    checkboxChecked: {
        backgroundColor: "#007BFF",
        borderColor: "#007BFF",
    },

    checkboxText: {
        fontSize: 13,
        color: "#4A5878",
        flex: 1,
        lineHeight: 18,
    },

    button: {
        backgroundColor: "#007BFF",
        paddingVertical: 15,
        borderRadius: 12,
        alignItems: "center",
        marginTop: 20,
        marginBottom: 30,
    },

    buttonText: {
        color: "#FFFFFF",
        fontSize: 15,
        fontWeight: "600",
    },
    buttonDisabled: {
        backgroundColor: "#B7C3D1", // light grey when disabled
    }

});
