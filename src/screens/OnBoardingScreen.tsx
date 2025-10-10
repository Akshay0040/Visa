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
import countryData from "../visaData/countries.json";
import CountrySelectorModal, { Country } from "../common/CountrySelectorModal";
import backgroundImages from "../visaData/backgroundImages.json";
import LinearGradient from "react-native-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigations/AppNavigator";
import { storeUserData } from "../utils/onBoardStorage";
import { ScaleFont } from "../common/ScaleFonts";
import { Fonts } from "../common/Fonts";
import ApiService from "../services/ApiService";

const OnBoardingScreen: React.FC = () => {
    const [nationality, setNationality] = useState<Country | null>(null);
    const [residency, setResidency] = useState<Country | null>(null);
    const [modalVisible, setModalVisible] = useState(false);
    const [selecting, setSelecting] = useState<"nationality" | "residency" | null>(null);
    const [loadingLocation, setLoadingLocation] = useState(true);
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
    const [loadingCountries, setLoadingCountries] = useState(true);
    const [countries, setCountries] = useState<Country[]>([]);
     const [filteredCountries, setFilteredCountries] = useState<Country[]>([]);

    // ✅ Extract countries array from response

    // ✅ Fetch countries from API
    useEffect(() => {
        const fetchCountries = async () => {
            setLoadingCountries(true);
            try {
                const result: any = await ApiService.request("countries/all?language=en-US", "", "GET");
                if (result?.response && Array.isArray(result.response)) {
                    const mapped = result.response.map((item: any) => ({
                        id: item.id || item.isoCode || Math.random().toString(),
                        nationality: item.nationality || "",
                        residency: item.residency || "",
                        flag: item.flag || "",
                        code: item.isoCode || "",
                        currency: item.currencyCode || "",
                        continent: item.continent || "",
                    }));
                    setCountries(mapped);
                } else {
                    console.warn("⚠️ Invalid countries response:", result);
                }
            } catch (err) {
                console.error("❌ Error fetching countries:", err);
            } finally {
                setLoadingCountries(false);
            }
        };
        fetchCountries();
    }, []);

    // ✅ Auto-detect residency by IP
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
            } catch (error) {
                console.warn("Location detection failed:", error);
            } finally {
                setLoadingLocation(false);
            }
        };

        fetchUserCountry();
    }, []);

    // ✅ Handle opening modal based on type
    const openModal = (type: "nationality" | "residency") => {
        setSelecting(type);
        // show proper list based on what is selected
        const list = countries.map((c) => ({
            ...c,
            name: type === "nationality" ? c.nationality : c.residency,
        }));
        setFilteredCountries(list);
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
            {/* ---- Top Image Grid ---- */}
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
                <LinearGradient colors={["transparent", "#fff"]} style={styles.fadeOverlay} />
            </View>

            {/* ---- Main Content ---- */}
            <View style={styles.container}>
                <View style={styles.logoSection}>
                    <View style={styles.logoWrapper}>
                        <Image
                            source={require("../assets/musafir_logo.png")}
                            style={styles.logoImage}
                            resizeMode="contain"
                        />
                    </View>
                </View>

                <Text style={styles.desc}>
                    Personalized visa info, prices and privileges for you.
                </Text>

                <View style={styles.inputSection}>
                    {/* Nationality Field */}
                    <Text style={styles.label}>Select your nationality</Text>
                    <TouchableOpacity
                        style={[styles.inputBox, !nationality && { borderColor: "#ccc" }]}
                        onPress={() => openModal("nationality")}
                    >
                        <View style={styles.flagRow}>
                            {nationality ? (
                                <>
                                    <Image source={{ uri: nationality.flag }} style={styles.flag} />
                                    <Text
                                        style={styles.inputText}
                                        numberOfLines={1}
                                        ellipsizeMode="tail"
                                    >
                                        {nationality.name}
                                    </Text>
                                </>
                            ) : (
                                <Text style={styles.placeholderText}>Search nationality</Text>
                            )}
                        </View>
                        <Image
                            source={require("../assets/search.png")}
                            style={styles.pencilIcon}
                            resizeMode="contain"
                        />
                    </TouchableOpacity>


                    {/* Residency Field */}
                    <Text style={[styles.label, { marginTop: 20 }]}>Select your residency</Text>
                    <TouchableOpacity
                        style={[styles.inputBox, !residency && { borderColor: "#ccc" }]}
                        onPress={() => openModal("residency")}
                        disabled={loadingLocation}
                    >
                        {loadingLocation ? (
                            <View style={styles.flagRow}>
                                <ActivityIndicator size="small" color="#007BFF" />
                                <Text style={[styles.placeholderText, { marginLeft: 10 }]} numberOfLines={1}>
                                    Detecting your location...
                                </Text>
                            </View>
                        ) : residency ? (
                            <View style={styles.flagRow}>
                                <Image source={{ uri: residency.flag }} style={styles.flag} />
                                <Text
                                    style={styles.inputText}
                                    numberOfLines={1}
                                    ellipsizeMode="tail"
                                >
                                    {residency.name}
                                </Text>
                            </View>
                        ) : (
                            <View style={styles.flagRow}>
                                <Text style={styles.placeholderText} numberOfLines={1}>
                                    Search residency
                                </Text>
                            </View>
                        )}

                        {/* Search Icon stays inside the box */}
                        <Image
                            source={require("../assets/search.png")}
                            style={styles.pencilIcon}
                            resizeMode="contain"
                        />
                    </TouchableOpacity>

                </View>

                {/* Continue Button */}
                <TouchableOpacity
                    style={[
                        styles.button,
                        {
                            backgroundColor: canContinue ? "#0080FF" : "#BDBFC1",
                            borderColor: canContinue ? "#0868cfff" : "#7e7e7fff", // ✅ Match border color to background
                        },
                    ]}
                    disabled={!canContinue}
                    onPress={async () => {
                        if (nationality && residency) {
                            await storeUserData(nationality, residency);
                            navigation.replace("DashBoard");
                        }
                    }}
                >
                    <Text style={styles.buttonText}>Coutinue</Text>
                </TouchableOpacity>
            </View>

            {/* ✅ Updated Country Selector Modal */}
            <CountrySelectorModal
                visible={modalVisible}
                title={`Search ${selecting === "nationality" ? "nationality" : "residency"}`}
                countries={filteredCountries}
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
        paddingStart: ScaleFont(20),
        paddingEnd: ScaleFont(20),
        alignItems: "center",
    },
    topImageGrid: {
        backgroundColor: "#fff",
        transform: [{ rotate: "-15deg" }],
        height: ScaleFont(375),
        justifyContent: "center",
        alignItems: "center",
    },
    row: {
        flexDirection: "row",
        justifyContent: "center",
        marginVertical: ScaleFont(4),
        gap: ScaleFont(15),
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
    logoWrapper: { alignItems: "center" },
    logoImage: {
        width: ScaleFont(160),
        height: ScaleFont(60),
        marginBottom: ScaleFont(15),
    },
    desc: {
        color: "#003669",
        fontSize: ScaleFont(12),
        textAlign: "center",
        marginTop: ScaleFont(10),
        marginBottom: ScaleFont(20),
        fontFamily: Fonts.PoppinsRegular,
    },
    inputSection: {
        width: "100%",
    },
    label: {
        color: "#003669",
        fontSize: ScaleFont(14),
        marginBottom: ScaleFont(8),
        fontFamily: Fonts.PoppinsRegular,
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
        fontFamily: Fonts.PoppinsRegular,
    },
    pencilIcon: {
        width: ScaleFont(14),
        height: ScaleFont(14),
    },
    flagRow: {
        flexDirection: "row",
        alignItems: "center",
        flex: 1,            // ✅ take remaining space
        flexShrink: 1,      // ✅ allow shrinking when text is long
        overflow: "hidden", // ✅ prevent overflow outside container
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
        fontFamily: Fonts.PoppinsRegular,
        flexShrink: 1,       // ✅ prevent icon pushing out
        flexWrap: "nowrap",  // ✅ keep on one line
    },
    button: {
        width: "100%",
        paddingVertical: ScaleFont(16),
        borderRadius: ScaleFont(10),
        marginTop: ScaleFont(25),
        borderStartEndRadius: 10,
        borderEndEndRadius: 10,
        borderBottomWidth: ScaleFont(6),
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
        fontFamily: Fonts.PoppinsMedium,
    },
});
