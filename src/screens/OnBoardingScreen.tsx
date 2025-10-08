import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
    SafeAreaView,
    ScrollView,
    ActivityIndicator,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import countries from "../visaData/countries.json";
import CountrySelectorModal, { Country } from "../common/CountrySelectorModal";
import backgroundImages from "../visaData/backgroundImages.json";
import LinearGradient from "react-native-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigations/AppNavigator";


const OnBoardingScreen: React.FC = () => {
    const [nationality, setNationality] = useState<Country | null>(null);
    const [residency, setResidency] = useState<Country | null>(null);
    const [modalVisible, setModalVisible] = useState(false);
    const [selecting, setSelecting] = useState<"nationality" | "residency" | null>(
        null
    );
    const [loadingLocation, setLoadingLocation] = useState(true);
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();


    // Auto-detect residency by IP
    useEffect(() => {
        const fetchUserCountry = async () => {
            try {
                const response = await fetch("https://ipapi.co/json/");
                const data = await response.json();
                let countryName = data?.country_name;

                if (!countryName) {
                    const fallbackRes = await fetch("https://ipwho.is/");
                    const fallbackData = await fallbackRes.json();
                    countryName = fallbackData?.country || fallbackData?.country_name;
                }

                if (countryName) {
                    const matched = countries.find(
                        (c) => c.name.toLowerCase() === countryName.toLowerCase()
                    );
                    if (matched) setResidency(matched);
                }
            } catch {
                console.warn("Location detection failed");
            } finally {
                setLoadingLocation(false);
            }
        };

        fetchUserCountry();
    }, []);

    const openModal = (type: "nationality" | "residency") => {
        setSelecting(type);
        setModalVisible(true);
    };

    const handleSelectCountry = (country: Country) => {
        if (selecting === "nationality") setNationality(country);
        else setResidency(country);
        setModalVisible(false);
    };

    const canContinue = nationality && residency;

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
            <View style={styles.topImageGrid}>
                {backgroundImages.slice(0, 6).map((img, index) => (
                    <Image
                        key={img.id}
                        source={{ uri: img.url }}
                        style={[
                            styles.gridImage,
                            index % 3 === 1 && { marginHorizontal: 6 },
                        ]}
                        resizeMode="cover"
                    />
                ))}

                {/* Add fading white gradient at bottom */}
                <LinearGradient
                    colors={["transparent", "#fff"]}
                    style={styles.fadeOverlay}
                />
            </View>
            <ScrollView contentContainerStyle={styles.container}>

                {/* Header */}
                <View style={styles.logoSection}>
                    <View style={styles.logoWrapper}>
                        <Image source={require('../assets/musafir_logo.png')} style={styles.logoImage} resizeMode="contain" />
                    </View>

                </View>

                <Text style={styles.desc}>
                    Personalized visa info, prices and privileges for you.
                </Text>

                {/* Nationality */}
                <View style={styles.inputSection}>
                    <Text style={styles.label}>Select your nationality</Text>
                    <TouchableOpacity
                        style={[styles.inputBox, !nationality && { borderColor: "#ccc" }]}
                        onPress={() => openModal("nationality")}
                    >
                        {nationality ? (
                            <View style={styles.flagRow}>
                                <Image source={{ uri: nationality.flag }} style={styles.flag} />
                                <Text style={styles.inputText}>{nationality.name}</Text>
                            </View>
                        ) : (
                            <Text style={styles.placeholderText}>Select nationality</Text>
                        )}
                        <Image source={require('../assets/pencil_icon.png')} style={styles.pencilIcon} resizeMode="contain" />
                    </TouchableOpacity>

                    {/* Residency */}
                    <Text style={[styles.label, { marginTop: 20 }]}>Select your residency</Text>
                    <TouchableOpacity
                        style={[styles.inputBox, !residency && { borderColor: "#ccc" }]}
                        onPress={() => openModal("residency")}
                        disabled={loadingLocation}
                    >
                        {loadingLocation ? (
                            <View style={styles.flagRow}>
                                <ActivityIndicator size="small" color="#007BFF" />
                                <Text style={[styles.placeholderText, { marginLeft: 10 }]}>
                                    Detecting your location...
                                </Text>
                            </View>
                        ) : residency ? (
                            <View style={styles.flagRow}>
                                <Image source={{ uri: residency.flag }} style={styles.flag} />
                                <Text style={styles.inputText}>{residency.name}</Text>
                            </View>
                        ) : (
                            <Text style={styles.placeholderText}>Select residency</Text>
                        )}
                        <Image source={require('../assets/pencil_icon.png')} style={styles.pencilIcon} resizeMode="contain" />

                    </TouchableOpacity>
                </View>

                {/* Continue Button */}
                <TouchableOpacity
                    style={[
                        styles.button,
                        { backgroundColor: canContinue ? "#007BFF" : "#A0C7FF" },
                    ]}
                    disabled={!canContinue}
                    onPress={() => navigation.navigate("DashBoard")}
                >
                    <Text style={styles.buttonText}>Confirm</Text>
                </TouchableOpacity>
            </ScrollView>

            {/* Reusable Country Selector Modal */}
            <CountrySelectorModal
                visible={modalVisible}
                title={`Select ${selecting === "nationality" ? "nationality" : "residency"}`}
                countries={countries}
                onClose={() => setModalVisible(false)}
                onSelect={handleSelectCountry}
            />
        </SafeAreaView>
    );
};

export default OnBoardingScreen;

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        padding: 20,
        alignItems: "center",
    },
    topImageGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#fff",
        overflow: "hidden",
        transform: [{ rotate: "-9deg" }], // slight tilt to entire grid
        // marginTop: -40, // pushes upward like Musafir layout
    },

    gridImage: {
        width: 120,
        height: 180,
        borderRadius: 16,
        margin: 5,
        opacity: 0.92,
        transform: [
            { rotate: `${Math.random() * 6 - 3}deg` } // random small tilt for each image
        ],
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.25,
        shadowRadius: 3,
        elevation: 3,
    },


    fadeOverlay: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height: 400, // slightly taller for smoother fade
        zIndex: 2,
    },

    logoSection: {
        marginTop: "85%",
        alignItems: "center",
    },
    logoWrapper: {
        alignItems: "center",
        marginTop: 60,
    },

    logoImage: {
        width: 160, // adjust based on your design
        height: 60,
        marginBottom: 8,
    },
    desc: {
        color: "#7A7A7A",
        fontSize: 15,
        textAlign: "center",
        marginTop: 20,
        marginBottom: 30,
        lineHeight: 20,
    },
    inputSection: {
        width: "100%",
    },
    label: {
        color: "#0D2750",
        fontWeight: "600",
        fontSize: 14,
        marginBottom: 8,
    },
    inputBox: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        borderWidth: 1,
        borderColor: "#004AAD",
        borderRadius: 14,
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    placeholderText: {
        fontSize: 16,
        color: "#9A9A9A",
    },
    pencilIcon: {
        width: 20,
        height: 20
    },
    flagRow: {
        flexDirection: "row",
        alignItems: "center",
    },
    flag: {
        width: 16,
        height: 16,
        borderRadius: 11,
        marginRight: 10,
    },
    inputText: {
        fontSize: 14,
        color: "#003669",
    },
    button: {
        width: "100%",
        paddingVertical: 16,
        borderRadius: 10,
        marginTop: 40,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 3,
        elevation: 3,
    },
    buttonText: {
        color: "#fff",
        textAlign: "center",
        fontSize: 14,
        fontWeight: "600",
    },
});
