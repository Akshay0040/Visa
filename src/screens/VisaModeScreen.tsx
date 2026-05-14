import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    TouchableOpacity,
    Image,
    ScrollView,
    StyleSheet,
    I18nManager,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import visaDestinations from "../visaData/mockVisaData.json";
import { useFilteredDestinations } from "../hooks/useFilteredDestinations";
import SelectableTabs from "../components/searchResultsScreen/SelectableTabs";
import DestinationGrid from "../components/searchResultsScreen/DestinationGrid";
import { useLocalizedUserData } from "../hooks/useLocalizedUserData";
import { Fonts } from '../common/Fonts';
import { ScaleFont } from '../common/ScaleFonts';
import type { RouteProp } from "@react-navigation/native";
import type { RootStackParamList } from "../navigations/AppNavigator";
import { useTranslation } from "react-i18next";
import ApiService, { ENTITY_ID } from "../services/ApiService";
import NationalityResidencyModal from "../components/homescreen/NationalityResidencyModal";
import type { Country } from "../common/CountrySelectorModal";
import { getUserData } from "../utils/onBoardStorage";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";
import { SafeAreaView } from "react-native-safe-area-context";
import { Images } from "../assets/images";
import { AppColors } from "../common/Colors";

interface VisaMode {
    code: string;
    name: string;
    description?: string;
    url?: string;
}

const VisaModeScreen = () => {
    const navigation = useNavigation();
    const route = useRoute<RouteProp<RootStackParamList, "VisaModeScreen">>();
    // Use Code from route params (e.g., "EVIS", "VOA", "STKR", "ETA")
    const initialTabFromHome = route.params?.initialTab || "EVIS";
    const [selectedTab, setSelectedTab] = useState(initialTabFromHome);
    const [visaModes, setVisaModes] = useState<VisaMode[]>([]);
    const [loading, setLoading] = useState(false);
    const { t, i18n } = useTranslation();
    const [visaModeValue, setVisaModeValue] = useState<any[]>([]);
    const [natResModalVisible, setNatResModalVisible] = useState(false);
    const [localNationality, setLocalNationality] = useState<Country | null>(null);
    const [localResidency, setLocalResidency] = useState<Country | null>(null);

    // ✅ Use localized user data hook (updates when language changes)
    const { nationality, residency } = useLocalizedUserData();

    // ✅ Keep local copies so we can update immediately after modal save
    useEffect(() => {
        setLocalNationality(nationality);
        setLocalResidency(residency);
    }, [nationality, residency]);

    // ✅ Fetch visa modes from API
    useEffect(() => {
        const fetchVisaModes = async () => {
            setLoading(true);
            try {
                const result: any = await ApiService.request("v1/visa/modes", "", 'GET');
                if (result?.response && Array.isArray(result.response)) {
                    console.log("@@@API",result?.response)
                    setVisaModes(result.response);
                }
            } catch (error) {
            } finally {
                setLoading(false);
            }
        };
        fetchVisaModes();
    }, [i18n.language]); // ✅ Re-fetch when language changes

    useEffect(() => {
        const fetchDestinations = async () => {
            if (!selectedTab) return;

            setLoading(true);
            console.log("✅ Visa Modes Tab", selectedTab.toLowerCase());
            try {
                // const result: any = await ApiService.request(
                //     `v1/sku/visamodeselection`,
                //     { visaMode: selectedTab.toLowerCase() },
                //     "GET",
                // );
                setVisaModeValue([]);
                const result: any = await ApiService.request(
                    `v1/visa/sku/selectbymode?visaMode=${selectedTab.toUpperCase()}`,
                    {},
                    "GET"
                );
                console.log("✅ Visa Modes API Response:", result);
                if (result?.response && Array.isArray(result.response)) {

                    const mapped = result.response.map((item: any) => ({
                        id: item.id,
                        name: item.name,  // ✅ correct
                        image: item.image, // ✅ correct
                        price: `₹${item.price}`, // ✅ correct
                        // time: `${item.time} ${item.days}`, // ✅ correct
                        time: `${item.time}`, // ✅ correct
                        // Try to capture ISO country code if API provides it
                        code: item.isoCode2 || item.IsoCode2 || item.isoCode || item.code || item.id,

                    }));
                    setVisaModeValue(mapped);
                } else {
                    console.log("✅ Visa Modes API Response:Error", result);
                    setVisaModeValue([]);
                }
            } catch (error) {
                console.log("Error fetching destination data:", error);
                setVisaModeValue([]);
            } finally {
                setLoading(false);
            }
        };

        fetchDestinations();
    }, [selectedTab, i18n.language]);

    // ✅ Refresh local nationality & residency after modal updates storage
    const handleNatResUpdate = async () => {
        try {
            const stored = await getUserData();
            if (stored?.nationality) {
                setLocalNationality(stored.nationality);
            }
            if (stored?.residency) {
                setLocalResidency(stored.residency);
            }
        } catch (error) {
            // no-op
        }
    };


    // ✅ Map API visa modes to tab format
    // Use Code as tab ID to match mockVisaData.json code field
    const visaTabs = visaModes.map((mode) => {
        return {
            id: mode.code, // Use Code (e.g., "EVIS", "VOA", "STKR", "ETA") to match mock data
            label: mode.name, // Localized name for display
            icon: mode.url ? { uri: mode.url } : undefined,
        };
    });

    // ✅ Update selected tab when route params change or visa modes load
    useEffect(() => {
        if (visaModes.length > 0) {
            if (route.params?.initialTab && route.params.initialTab !== selectedTab) {
                setSelectedTab(route.params.initialTab);
            } else if (!route.params?.initialTab && selectedTab === "EVIS") {
                // If no route param and still on default, set to first tab's Code
                const firstTab = visaModes[0];
                if (firstTab && firstTab.code !== selectedTab) {
                    setSelectedTab(firstTab.code);
                }
            }
        }
    }, [route.params?.initialTab, visaModes.length]);

    // ✅ Filter by code field instead of visaType
    const filtered = visaDestinations.filter(
        (item) => item.code && item.code.toUpperCase() === selectedTab.toUpperCase()
    );

    // 🧠 Find the earliest time (e.g. "In 1 day")
    const times = filtered
        .map((item) => parseInt(item.time.replace(/\D/g, "")))
        .filter((n) => !isNaN(n));

    const minDays = times.length > 0 ? Math.min(...times) : 0;

    // 🟢 Add flag for earliest destinations
    const withEarliestFlag = filtered.map((item) => {
        const days = parseInt(item.time.replace(/\D/g, ""));
        return { ...item, isEarliest: days === minDays };
    });

    // 🔽 Sort: earliest destinations first
    const filteredData = withEarliestFlag.sort((a, b) => {
        if (a.isEarliest && !b.isEarliest) return -1;
        if (!a.isEarliest && b.isEarliest) return 1;
        return 0;
    });

    // 🔗 Navigate to country screen when a card is pressed
    const handleCardPress = (item: any) => {
        const selectedCountry = {
            // These fields are used by CountryScreen
            name: item.name,
            code: item.code || item.id,
            flag: item.image,
            nationality: nationality?.name || nationality?.nationality || '',
            residency: residency?.name || residency?.residency || '',
            // Extra fields expected by Destination type (safe fallbacks)
            popularCities: [],
            acronyms: [],
            continent: item.continent || '',
            currency: item.currency || '',
        };

        // @ts-ignore navigation is untyped here; runtime route name is valid
        navigation.navigate("CountryScreen", { selectedCountry });
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* ==== Nationality & Residency Modal ==== */}
            <NationalityResidencyModal
                visible={natResModalVisible}
                onClose={() => setNatResModalVisible(false)}
                onUpdate={async () => {
                    await handleNatResUpdate();
                    setNatResModalVisible(false);
                }}
            />
            {/* ==== Header ==== */}
            <View style={styles.headerContainer}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Image
                        source={Images.backArrowBlackIcon}
                        // style={styles.backIcon}
                        style={[styles.backIcon, I18nManager.isRTL && { transform: [{ scaleX: -1 }] },]}
                    />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{t('visa_mode')}</Text>
            </View>

            {/* ==== Tabs ==== */}
            {loading && visaTabs.length === 0 ? (
                <View style={styles.tabsSkeletonContainer}>
                    <SkeletonPlaceholder>
                        <View style={styles.tabsSkeletonRow}>
                            <View style={styles.tabSkeleton} />
                            <View style={styles.tabSkeleton} />
                            <View style={styles.tabSkeletonSmall} />
                        </View>
                    </SkeletonPlaceholder>
                </View>
            ) : visaTabs.length > 0 ? (
                <SelectableTabs
                    tabs={visaTabs}
                    onSelect={setSelectedTab}
                    selectedTab={selectedTab}
                />
            ) : null}


            {/* ==== Grid + Info ==== */}
            <ScrollView showsVerticalScrollIndicator={false}>
                {loading ? (
                    <View style={styles.gridSkeletonContainer}>
                        <SkeletonPlaceholder>
                            <View style={styles.gridSkeletonInner}>
                                <View style={styles.gridSkeletonRow}>
                                    <View style={styles.cardSkeleton} />
                                    <View style={styles.cardSkeleton} />
                                </View>
                                <View style={styles.gridSkeletonRow}>
                                    <View style={styles.cardSkeleton} />
                                    <View style={styles.cardSkeleton} />
                                </View>
                            </View>
                        </SkeletonPlaceholder>
                    </View>
                ) : visaModeValue && visaModeValue.length > 0 ? (
                    <DestinationGrid
                        data={visaModeValue}
                        nationality={localNationality || nationality}
                        residency={localResidency || residency}
                        onEditPress={() => setNatResModalVisible(true)}
                        module="VisaMode"
                        onCardPress={handleCardPress}
                    />
                ) : (
                    <View style={styles.noDataContainer}>
                        <Text style={styles.noDataText}>{t('no_record_found')}</Text>
                    </View>
                )}
            </ScrollView>
        </SafeAreaView>
    );
};

export default VisaModeScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: AppColors.white,
    },
    headerContainer: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: ScaleFont(16),
        paddingTop: ScaleFont(20),
    },
    noDataContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: ScaleFont(100),
    },
    noDataText: {
        fontSize: ScaleFont(14),
        color: AppColors.white_004,
        fontFamily: Fonts.PoppinsMedium,
    },

    backIcon: {
        width: ScaleFont(24),
        height: ScaleFont(24),
        resizeMode: "contain",
    },
    headerTitle: {
        flex: 1,
        textAlign: "center",
        fontSize: ScaleFont(16),
        color: AppColors.black,
        fontFamily: Fonts.PoppinsMedium
    },
    loadingContainer: {
        padding: ScaleFont(20),
        alignItems: 'center',
    },
    loadingText: {
        fontSize: ScaleFont(14),
        color: AppColors.white_004,
        fontFamily: Fonts.PoppinsRegular,
    },
    tabsSkeletonContainer: {
        marginHorizontal: ScaleFont(16),
        marginTop: ScaleFont(25),
    },
    tabsSkeletonRow: {
        flexDirection: "row",
        alignItems: "center",
    },
    tabSkeleton: {
        height: ScaleFont(36),
        width: ScaleFont(90),
        borderRadius: ScaleFont(10),
        marginRight: ScaleFont(10),
    },
    tabSkeletonSmall: {
        height: ScaleFont(36),
        width: ScaleFont(70),
        borderRadius: ScaleFont(10),
    },
    gridSkeletonContainer: {
        paddingHorizontal: ScaleFont(16),
        paddingTop: ScaleFont(15),
        paddingBottom: ScaleFont(40),
    },
    gridSkeletonInner: {
        width: "100%",
    },
    gridSkeletonRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: ScaleFont(15),
    },
    cardSkeleton: {
        width: "48%",
        height: ScaleFont(230),
        borderRadius: ScaleFont(20),
    },
});
