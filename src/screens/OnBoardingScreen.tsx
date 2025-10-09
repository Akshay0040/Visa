import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
    ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import countries from "../visaData/countries.json";
import CountrySelectorModal, { Country } from "../common/CountrySelectorModal";
import backgroundImages from "../visaData/backgroundImages.json";
import LinearGradient from "react-native-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigations/AppNavigator";
import { storeUserData } from "../utils/onBoardStorage";
import { ScaleFont } from '../common/ScaleFonts';
import { Fonts } from '../common/Fonts';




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
                <View style={styles.row}>
                    {backgroundImages.slice(0, 3).map((img) => (
                        <Image
                            key={img.id}
                            source={{ uri: img.url }}
                            style={styles.gridImage}
                            resizeMode="cover"
                        />
                    ))}
                </View>
                <View style={styles.row}>
                    {backgroundImages.slice(3, 6).map((img) => (
                        <Image
                            key={img.id}
                            source={{ uri: img.url }}
                            style={styles.gridImage}
                            resizeMode="cover"
                        />
                    ))}
                </View>

                {/* Optional gradient overlay */}
                <LinearGradient
                    colors={["transparent", "#fff"]}
                    style={styles.fadeOverlay}
                />
            </View>


            <View style={styles.container}>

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
                        <Image source={require('../assets/search.png')} style={styles.pencilIcon} resizeMode="contain" />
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
                        <Image source={require('../assets/search.png')} style={styles.pencilIcon} resizeMode="contain" />

                    </TouchableOpacity>
                </View>

                {/* Continue Button */}
                <TouchableOpacity
                    style={[
                        styles.button,
                        { backgroundColor: canContinue ? "#0080FF" : "#BDBFC1" },
                    ]}
                    disabled={!canContinue}
                    onPress={async () => {
                        if (nationality && residency) {
                            await storeUserData(nationality, residency); // 💾 Store both
                            navigation.replace("DashBoard");
                        }
                    }}
                >
                    <Text style={styles.buttonText}>Confirm</Text>
                </TouchableOpacity>
            </View>

            {/* Reusable Country Selector Modal */}
            <CountrySelectorModal
                visible={modalVisible}
                title={`Search ${selecting === "nationality" ? "nationality" : "residency"}`}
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
        flexGrow: ScaleFont(1),
        padding: ScaleFont(20),
        alignItems: "center",
    },
    topImageGrid: {
        backgroundColor: "#fff",
        transform: [{ rotate: "-15deg" }],
        height: ScaleFont(375),
        // overflow: "hidden",
        justifyContent: "center",
        alignItems: "center",
    },
    row: {
        flexDirection: "row",
        justifyContent: "center",
        marginVertical: ScaleFont(4),
        gap: ScaleFont(15), // or use margin if `gap` unsupported
    },
    gridImage: {
        width: ScaleFont(175),
        height: ScaleFont(190),
        borderRadius: ScaleFont(18),
        opacity: ScaleFont(0.95),
        transform: [{ rotate: `${Math.random() * 6 - 3}deg` }],
        shadowColor: "#000",
        shadowOffset: { width: ScaleFont(0), height: ScaleFont(3) },
        shadowOpacity: ScaleFont(0.25),
        shadowRadius: ScaleFont(3),
        elevation: ScaleFont(3),
    },
    fadeOverlay: {
        position: "absolute",
        bottom: -ScaleFont(20),
        left: -ScaleFont(60),
        right: -ScaleFont(50),
        height: ScaleFont(600),
        zIndex: 2,
    },
    logoSection: {
        alignItems: "center",
    },
    logoWrapper: {
        alignItems: "center"
    },
    logoImage: {
        width: ScaleFont(160), // adjust based on your design
        height: ScaleFont(60),
        marginBottom: ScaleFont(15),
    },
    desc: {
        color: "#003669",
        fontSize: ScaleFont(12),
        textAlign: "center",
        marginTop: ScaleFont(10),
        marginBottom: ScaleFont(20),
        fontFamily: Fonts.PoppinsRegular
    },
    inputSection: {
        width: "100%",
    },
    label: {
        color: "#003669",
        fontSize: ScaleFont(14),
        marginBottom: ScaleFont(8),
        fontFamily: Fonts.PoppinsRegular
    },
    inputBox: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        borderWidth: ScaleFont(1),
        borderColor: "#004AAD",
        borderRadius: ScaleFont(14),
        paddingHorizontal: ScaleFont(16),
        paddingVertical: ScaleFont(10),
    },
    placeholderText: {
        fontSize: ScaleFont(14),
        marginTop: ScaleFont(2),
        color: "#B5B5B5",
        fontFamily: Fonts.PoppinsRegular
    },
    pencilIcon: {
        width: ScaleFont(14),
        height: ScaleFont(14)
    },
    flagRow: {
        flexDirection: "row",
        alignItems: "center",
    },
    flag: {
        width: ScaleFont(18),
        height: ScaleFont(18),
        borderRadius: ScaleFont(10),
        marginRight: ScaleFont(10),
    },
    inputText: {
        fontSize: ScaleFont(14),
        color: "#3F6B96",
        fontFamily: Fonts.PoppinsRegular
    },
    button: {
        width: "100%",
        paddingVertical: ScaleFont(16),
        borderRadius: ScaleFont(10),
        marginTop: ScaleFont(25),
        shadowColor: "#000",
        shadowOffset: { width: ScaleFont(0), height: ScaleFont(4) },
        shadowOpacity: ScaleFont(0.2),
        shadowRadius: ScaleFont(3),
        elevation: ScaleFont(3),
    },
    buttonText: {
        color: "#fff",
        textAlign: "center",
        fontSize: ScaleFont(14),
        fontFamily: Fonts.PoppinsMedium
    },
});
