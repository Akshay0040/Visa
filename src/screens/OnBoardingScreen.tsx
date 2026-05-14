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
import { useTranslation } from 'react-i18next';
import { Images } from "../assets/images";
import { AppColors } from "../common/Colors";
import { trackEvent } from "../analytics/tracker";
import { EventConstants } from "../common/EventsConstant";
import { mockCountries } from "../data/mockCountries";

const OnBoardingScreen: React.FC = () => {
    const [countries, setCountries] = useState<any[]>([]);
    const [filteredCountries, setFilteredCountries] = useState<Country[]>([]);
    const [nationality, setNationality] = useState<Country | null>(null);
    const [residency, setResidency] = useState<Country | null>(null);
    const [modalVisible, setModalVisible] = useState(false);
    const [selecting, setSelecting] = useState<"nationality" | "residency" | null>(null);
    const [loadingResidency, setLoadingResidency] = useState<boolean>(true);
    const [authorizing, setAuthorizing] = useState<boolean>(true);

    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
    const { t, i18n } = useTranslation();
    const isRTL = i18n.language === 'ar';
    const getTextAlign = () => {
        return isRTL ? 'right' : 'left';
    };

    const trackOnboardingStepViewed = async () => {
        const params = {
            nationality: nationality?.id,
            residency: residency?.id,
        };
        if (nationality && residency) {
            await trackEvent(EventConstants.VISA_ONBOARDING_STEP_VIEWED, params);
        } else {
            await trackEvent(EventConstants.VISA_ONBOARDING_STEP_VIEWED);
        }
    };

    useEffect(() => {
        trackOnboardingStepViewed();
    }, []);

    // Authorize and get OAuth tokens first
    useEffect(() => {
        const authorize = async () => {
            try {
                setAuthorizing(true);
                await ApiService.authorize();
            } catch (error) {
                console.error("❌ Authorization failed:", error);
                // Continue anyway - API calls will try to authorize if needed
            } finally {
                setAuthorizing(false);
            }
        };
        authorize();
    }, []);

    // ✅ Fetch countries for manual selection
    useEffect(() => {
        const fetchCountries = async () => {
            try {
                const result: any = await ApiService.request("v1/visa/countries/all", "", "GET");
                if (result?.response && Array.isArray(result.response)) {
                    console.log("API12",result?.response )
                    const mapped = result.response.map((item: any) => ({
                        id: item.id || item.isoCode || Math.random().toString(),
                        nationality: item.nationality || "",
                        residency: item.residency || "",
                        flag: item.flag || "",
                        code: item.isoCode || "",
                        currency: item.currencyCode || "",
                        continent: item.continent || "",
                        popularCities: item.popularCities || [],
                        acronyms: item.acronyms || [],
                    }));

                    setCountries(mapped);
                } else if (__DEV__) {
                    console.warn('[DEV] Empty API response, using mock countries');
                    setCountries(mockCountries);
                }
            } catch (err) {
                if (__DEV__) {
                    console.warn('[DEV] API unavailable, using mock countries');
                    setCountries(mockCountries);
                }
            }
        };
        fetchCountries();
    }, []);

    // ✅ Detect residency automatically using GeoIP API
    useEffect(() => {
        const fetchResidencyFromIP = async () => {
            try {
                setLoadingResidency(true);

                // Step 1️⃣ — Get user's public IP
                const ipResponse = await fetch("https://api.ipify.org?format=json");
                
                if (!ipResponse.ok) {
                    console.log("IP fetch failed:", ipResponse.status);
                    setLoadingResidency(false);
                    return;
                }
                
                const ipData = await ipResponse.json();
                console.log("###IP Data:", ipData);
                const userIp = ipData?.ip;
                console.log("###User IP:", userIp);

                if (!userIp) {
                    console.log("No IP found in response");
                    setLoadingResidency(false);
                    return;
                }

                // Step 2️⃣ — Fetch geo info from backend
                const geoResult: any = await ApiService.request(`v1/visa/geoip?ip=${userIp}`, "", "GET");

                const response = geoResult?.response;
                console.log("API",response)

                if (response) {
                    const isoCode = response.countryIsoCode || "";
                    const resName = response.residency || "Unknown";
                    const flag = response.flag  
                    if (resName && isoCode) {
                        setResidency({
                            name: resName,
                            code: isoCode,
                            flag: flag,
                        });
                    } else {
                    }
                } else {
                }
            } catch (error) {
                console.log("Error fetching residency from IP:", error);
            } finally {
                setLoadingResidency(false);
            }
        };

        fetchResidencyFromIP();
    }, []);

    // ✅ Open modal
    const openModal = (type: "nationality" | "residency") => {
        setSelecting(type);
        const list = countries.map((c) => ({
            ...c,
            name: type === "nationality" ? c.nationality : c.residency,
        }));
        setFilteredCountries(list);
        setModalVisible(true);
    };

    // ✅ Handle selection
    const handleSelectCountry = (country: Country) => {
        if (selecting === "nationality") {
            setNationality({
                ...country,
                name: country.nationality || country.name, // Set name to localized nationality
            });
        } else {
            setResidency({
                ...country,
                name: country.residency || country.name, // Set name to localized residency
            });
        }
        setModalVisible(false);
    };


    const canContinue = nationality && residency;

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: AppColors.white }}>
            {/* ---- Top Images ---- */}
            <View style={styles.topImageGrid}>
                <View style={styles.row}>
                    {backgroundImages.slice(0, 3).map((img) => (
                        <Image key={img.id} source={{ uri: img.url }} style={styles.gridImage} />
                    ))}
                </View>
                <View style={styles.row}>
                    {backgroundImages.slice(3, 6).map((img) => (
                        <Image key={img.id} source={{ uri: img.url }} style={styles.gridImage} />
                    ))}
                </View>
                <LinearGradient colors={["transparent", AppColors.white]} style={styles.fadeOverlay} />
            </View>

            {/* ---- Main Content ---- */}
            <View style={styles.container}>
                <View style={styles.logoSection}>
                    <Image
                        source={Images.musafirLogoIcon}
                        style={styles.logoImage}
                        resizeMode="contain"
                    />
                </View>

                <Text style={styles.desc}>
                    {t('personalized_visa_info')}
                </Text>

                <View style={styles.inputSection}>
                    {/* ---- Nationality ---- */}

                    {/* <Text style={styles.label}>{t('select_your_nationality')}</Text> */}
                    <Text style={[styles.label]}>
                        {t('select_your_nationality')}
                    </Text>
                    <TouchableOpacity
                        style={styles.inputBox}
                        onPress={() => openModal("nationality")}
                    >
                        <View style={styles.flagRow}>
                            {nationality ? (
                                <>
                                    <Image source={{ uri: nationality.flag }} style={styles.flag} />
                                    <Text style={styles.inputText} numberOfLines={1}>
                                        {nationality.name || nationality.nationality}
                                    </Text>
                                </>
                            ) : (

                                <Text style={styles.placeholderText}>{t('search_nationality')}</Text>
                            )}
                        </View>
                        <Image
                            source={Images.searchIcon}
                            style={styles.pencilIcon}
                            resizeMode="contain"
                        />
                    </TouchableOpacity>

                    {/* ---- Residency ---- */}
                    <Text style={[styles.label, { marginTop: 20 }]}>{t('select_your_residency')}</Text>
                    <TouchableOpacity
                        style={styles.inputBox}
                        onPress={() => openModal("residency")}
                        disabled={loadingResidency}
                    >
                        <View style={styles.flagRow}>
                            {loadingResidency ? (
                                <>
                                    <ActivityIndicator size="small" color={AppColors.blue_059} />
                                    <Text style={[styles.placeholderText, { marginLeft: 8 }]}>
                                        {t('detecting_residency')}
                                    </Text>
                                </>
                            ) : residency ? (
                                <>
                                    <Image source={{ uri: residency.flag }} style={styles.flag} />
                                    <Text style={styles.inputText} numberOfLines={1}>
                                        {residency.name || residency.residency}
                                    </Text>
                                </>
                            ) : (

                                <Text style={styles.placeholderText}>{t('search_residency')}</Text>
                            )}
                        </View>
                        <Image
                            source={Images.searchIcon}
                            style={styles.pencilIcon}
                            resizeMode="contain"
                        />
                    </TouchableOpacity>
                </View>

                {/* ---- Confirm Button ---- */}
                <TouchableOpacity
                    style={[
                        styles.button,
                        {
                            backgroundColor: canContinue ? AppColors.blue_015 : AppColors.blue_012,
                            borderColor: canContinue ? AppColors.blue_023 : AppColors.black_016,
                        },
                    ]}
                    disabled={!canContinue}
                    onPress={async () => {
                        if (nationality && residency) {
                            const params = {
                                nationality: nationality.id,
                                residency: residency.id,
                            };
                            await storeUserData(nationality, residency);
                            await trackEvent(EventConstants.VISA_ONBOARDING_STEP_SUBMIT, params);
                            navigation.replace("DashBoard");
                        }
                    }}
                >
                    <Text style={styles.buttonText}>{t('continue')}</Text>
                </TouchableOpacity>
            </View>

            {/* ✅ Country Modal */}
            <CountrySelectorModal
                visible={modalVisible}
                title={`${t('search')} ${selecting === "nationality" ? t("nationality") : t("residency")}`}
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
        backgroundColor: AppColors.white,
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
    },
    fadeOverlay: {
        position: "absolute",
        bottom: -ScaleFont(20),
        left: -ScaleFont(60),
        right: -ScaleFont(50),
        height: ScaleFont(600),
        zIndex: 2,
    },
    logoSection: { alignItems: "center" },
    logoImage: { width: ScaleFont(160), height: ScaleFont(60), marginBottom: ScaleFont(15) },
    desc: {
        color: AppColors.blue_004,
        fontSize: ScaleFont(12),
        textAlign: "center",
        marginTop: ScaleFont(10),
        marginBottom: ScaleFont(20),
        fontFamily: Fonts.PoppinsRegular,
    },
    inputSection: { width: "100%" },
    label: {
        color: AppColors.blue_004,
        fontSize: ScaleFont(14),
        fontFamily: Fonts.PoppinsRegular,
        textAlign:"left"
    },
    inputBox: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        borderWidth: ScaleFont(1),
        borderColor: AppColors.blue_007,
        borderRadius: ScaleFont(14),
        paddingHorizontal: ScaleFont(16),
        paddingVertical: ScaleFont(10),
    },
    placeholderText: {
        fontSize: ScaleFont(14),
        color: AppColors.black_005,
        fontFamily: Fonts.PoppinsRegular,
    },
    pencilIcon: { width: ScaleFont(14), height: ScaleFont(14) },
    flagRow: { flexDirection: "row", alignItems: "center", flex: 1 },
    flag: {
        width: ScaleFont(18),
        height: ScaleFont(18),
        borderRadius: ScaleFont(10),
        marginRight: ScaleFont(10),
    },
    inputText: {
        fontSize: ScaleFont(14),
        color: AppColors.blue_005,
        fontFamily: Fonts.PoppinsRegular,
    },
    button: {
        width: "100%",
        paddingVertical: ScaleFont(16),
        borderRadius: ScaleFont(10),
        marginTop: ScaleFont(25),
        borderBottomWidth: ScaleFont(6),
        elevation: ScaleFont(3),
    },
    buttonText: {
        color: AppColors.white,
        textAlign: "center",
        fontSize: ScaleFont(14),
        fontFamily: Fonts.PoppinsMedium,
    },
});
