import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Icon from "react-native-vector-icons/Ionicons";

const SecurityNote: React.FC = () => {
    return (
        <View style={styles.securitySection}>
            <Icon name="shield-checkmark-outline" size={26} color="#00A3FF" />
            <Text style={styles.securityText}>
                Your documents are protected with bank-grade AES-256 encryption
            </Text>
        </View>
    );
};

export default SecurityNote;

const styles = StyleSheet.create({
    securitySection: {
        marginTop: 30,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 20,
    },
    securityText: {
        color: "#007AFF",
        fontSize: 13,
        textAlign: "center",
        marginTop: 6,
        fontWeight: "500",
    },
});
