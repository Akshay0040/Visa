// src/screens/NoInternetScreen.tsx
import React from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";

const OfflineScreen = ({ onRetry }: { onRetry: () => void }) => {
    return (
        <View style={styles.container}>
            <Image
                // source={require("../assets/no-internet.png")} // your image asset
                style={styles.image}
            />
            <Text style={styles.title}>No Internet Connection</Text>
            <Text style={styles.subtitle}>
                Please check your connection and try again.
            </Text>
            <TouchableOpacity style={styles.retryButton} onPress={onRetry}>
                <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
        </View>
    );
};

export default OfflineScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#fff",
        padding: 20,
    },
    image: {
        width: 200,
        height: 200,
        marginBottom: 20,
        resizeMode: "contain",
    },
    title: {
        fontSize: 20,
        fontWeight: "bold",
        marginBottom: 10,
    },
    subtitle: {
        textAlign: "center",
        color: "#555",
        marginBottom: 20,
    },
    retryButton: {
        backgroundColor: "#007bff",
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 10,
    },
    retryText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "600",
    },
});
