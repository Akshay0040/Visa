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

interface VisaMode {
    Code: string;
    Name: string;
    Description?: string;
    Url?: string;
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

    // ✅ Use localized user data hook (updates when language changes)
    const { nationality, residency } = useLocalizedUserData();

    // ✅ Fetch visa modes from API
    useEffect(() => {
        const fetchVisaModes = async () => {
            // setLoading(true);
            try {
                const result: any = await ApiService.request("v1/visa/modes", "", 'GET');
                if (result?.Response && Array.isArray(result.Response)) {
                    setVisaModes(result.Response);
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

            // setLoading(true);
            console.log("✅ Visa Modes Tab", selectedTab.toLowerCase());
            try {
                // const result: any = await ApiService.request(
                //     `v1/sku/visamodeselection`,
                //     { visaMode: selectedTab.toLowerCase() },
                //     "GET",
                // );
                setVisaModeValue([]);
                const result: any = await ApiService.request(
                    `v1/visa/sku/selectbymode?visaMode=${selectedTab.toUpperCase()}&entityId=${ENTITY_ID}`,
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


    // ✅ Map API visa modes to tab format
    // Use Code as tab ID to match mockVisaData.json code field
    const visaTabs = visaModes.map((mode) => {
        return {
            id: mode.Code, // Use Code (e.g., "EVIS", "VOA", "STKR", "ETA") to match mock data
            label: mode.Name, // Localized name for display
            icon: mode.Url ? { uri: mode.Url } : undefined,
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
                if (firstTab && firstTab.Code !== selectedTab) {
                    setSelectedTab(firstTab.Code);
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

    return (
        <View style={styles.container}>
            {/* ==== Header ==== */}
            <View style={styles.headerContainer}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Image
                        source={require("../assets/back_arrow_black.png")}
                        // style={styles.backIcon}
                        style={[styles.backIcon, I18nManager.isRTL && { transform: [{ scaleX: -1 }] },]}
                    />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{t('visa_mode')}</Text>
            </View>

            {/* ==== Tabs ==== */}
            {loading ? (
                <View style={styles.loadingContainer}>
                    <Text style={styles.loadingText}>{t('loading')}...</Text>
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
                    <View style={styles.loadingContainer}>
                        <Text style={styles.loadingText}>{t('loading')}...</Text>
                    </View>
                ) : visaModeValue && visaModeValue.length > 0 ? (
                    <DestinationGrid
                        data={visaModeValue}
                        nationality={nationality}
                        residency={residency}
                        module="VisaMode"
                    />
                ) : (
                    <View style={styles.noDataContainer}>
                        <Text style={styles.noDataText}>{t('no_record_found')}</Text>
                    </View>
                )}
            </ScrollView>

        </View>
    );
};

export default VisaModeScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#FFFFFF",
        paddingTop: ScaleFont(25)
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
        color: '#707478',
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
        color: "#000000",
        fontFamily: Fonts.PoppinsMedium
    },
    loadingContainer: {
        padding: ScaleFont(20),
        alignItems: 'center',
    },
    loadingText: {
        fontSize: ScaleFont(14),
        color: "#707478",
        fontFamily: Fonts.PoppinsRegular,
    },
});
