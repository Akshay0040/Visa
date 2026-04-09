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
import { useNavigation, useRoute, RouteProp, useFocusEffect } from "@react-navigation/native";
import { useLocalizedUserData } from "../hooks/useLocalizedUserData";
import visaDestinations from "../visaData/mockVisaData.json";
import { useFilteredDestinations } from "../hooks/useFilteredDestinations";
import SelectableTabs from "../components/searchResultsScreen/SelectableTabs";
import DestinationGrid from "../components/searchResultsScreen/DestinationGrid";
import TravelDateSelector from "../components/homescreen/TravelDateSelector";
import { Fonts } from '../common/Fonts';
import { ScaleFont } from '../common/ScaleFonts';
import type { RootStackParamList } from "../navigations/AppNavigator";
import { useTranslation } from "react-i18next";
import ApiService, { ENTITY_ID } from "../services/ApiService";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";
import { Images } from "../assets/images";
import { AppColors } from "../common/Colors";

const TravelDateScreen = () => {
    const navigation = useNavigation();
    const route = useRoute<RouteProp<RootStackParamList, "TravelDateScreen">>();
    const initialTabFromHome = route.params?.initialTab?.toLowerCase() || "instantwith2week";
    const selectedDateFromHome = route.params?.selectedDate;
    const [selectedTab, setSelectedTab] = useState(initialTabFromHome);
    const { t, i18n } = useTranslation();
    const [travelDateValue, setTravelDateValue] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);


    // Tabs for travel date filter
    const travelTabs = [
        { id: "instantwith2week", label: t("instant_(within_2_weeks)"), icon: Images.instantIcon },
        { id: "withinmonth", label: t("within_a_month"), icon: Images.monthIcon },
        { id: "morethanmonth", label: t("more_than_a_month"), icon: Images.beyondMonthIcon },
    ];

    const [isCalendarVisible, setIsCalendarVisible] = useState(false);
    const [headerDateRange, setHeaderDateRange] = useState<string>("");
    const [selectedCalendarDate, setSelectedCalendarDate] = useState<Date | null>(null);
    const [formattedApiDate, setFormattedApiDate] = useState<string>("");


    // ✅ Use localized user data hook (updates when language changes)
    const { nationality, residency } = useLocalizedUserData();

    const filteredData = useFilteredDestinations(
        visaDestinations,
        "date",
        selectedTab
    );

    const formatDateForAPI = (date: Date): string => {
        const day = String(date.getDate()).padStart(2, "0");
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    };

    // Helper: format date nicely with localization
    const formatDate = (date: Date, includeDay = false) => {
        const locale = i18n.language === 'ar' ? 'ar-AE' : 'en-US';

        if (includeDay) {
            // Format: "Thu, 16 Oct 2025" or Arabic equivalent
            return date.toLocaleDateString(locale, {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
                year: 'numeric'
            });
        } else {
            // Format: "16 Oct 2025" or Arabic equivalent
            return date.toLocaleDateString(locale, {
                day: 'numeric',
                month: 'short',
                year: 'numeric'
            });
        }
    };

    useEffect(() => {
        const fetchDestinations = async () => {
            setLoading(true);
            console.log("✅ Visa Modes Tab", selectedTab.toLowerCase());
            try {
                // const result1: any = await ApiService.request(
                //     `v1/sku/skubytraveldate?travelDate=${formattedApiDate}`,
                //     "",
                //     "GET",
                // );
                const result: any = await ApiService.request(
                    `v1/visa/sku/modebytraveldate?travelDate=${formattedApiDate}&entityId=${ENTITY_ID}`,
                    "",
                    "GET",
                );
                console.log("✅ Visa Date API Response:", result);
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
                    setTravelDateValue(mapped);
                }
            } catch (error) {
                console.log("Error fetching destination data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchDestinations();
    }, [selectedTab, formattedApiDate]);




    // 🆕 Helper: Determine tab based on date difference from today
    const getTabFromDate = (selectedDate: Date): string => {
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Reset time to start of day

        const selected = new Date(selectedDate);
        selected.setHours(0, 0, 0, 0);

        const diffTime = selected.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));


        // Apply your logic:
        // - 0-14 days → Instant
        // - 15-30 days → Within a month
        // - >30 days → More than a month

        if (diffDays >= 0 && diffDays <= 14) {
            return "instantwith2week"; // 0-14 days (Instant)
        } else if (diffDays >= 15 && diffDays <= 30) {
            return "withinmonth"; // 15-30 days (Within a month)
        } else {
            return "morethanmonth"; // >30 days (More than a month)
        }
    };

    // 🧮 Get range text for current tab
    const getDateRangeForTab = (
        tabId: string,
        selectedDate?: Date | string,
    ): string => {
        const today = new Date();

        const addDays = (days: number) => {
            const newDate = new Date(today);
            newDate.setDate(today.getDate() + days);
            return newDate;
        };

        // ✅ Case 1: Specific date selected
        if (selectedDate) {
            return `${formatDate(new Date(selectedDate))}`;
        }

        // ✅ Case 2: Based on tab selection
        switch (tabId) {
            case "instantwith2week": {
                const endDate = addDays(14);
                return `${formatDate(endDate)}`;
            }
            case "withinmonth": {
                const endDate = addDays(30);
                return `${formatDate(endDate)}`;
            }
            case "morethanmonth": {
                const startDate = addDays(30);
                return `${formatDate(startDate)}`;
            }
            default:
                return `${formatDate(today)}`;
        }
    };

    // ✅ Always update tab + header after navigation param arrives
    useEffect(() => {
        // Wait until params are defined
        if (!route.params?.initialTab) return;

        const normalized = route.params.initialTab.toLowerCase();

        // ✅ Update selected tab (for UI)
        setSelectedTab(normalized);

        // ✅ Update header after a short delay (ensures UI mount first)
        setTimeout(() => {
            const range = getDateRangeForTab(normalized, selectedDateFromHome);
            setHeaderDateRange(range);
        }, 0);
    }, [route.params?.initialTab]);

    // Update header when tab changes or language changes
    useEffect(() => {
        if (!selectedCalendarDate) {
            setHeaderDateRange(getDateRangeForTab(selectedTab));
        } else {
            // Reformat the selected date with new language
            const formatted = formatDate(selectedCalendarDate, true);
            setHeaderDateRange(formatted);
        }
    }, [selectedTab, selectedCalendarDate, i18n.language]);

    // ✅ Nationality and residency are now loaded via useLocalizedUserData hook

    // Set today's date by default
    useEffect(() => {
        setHeaderDateRange(getDateRangeForTab("instantwith2week"));
    }, []);

    const getApiDateForTab = (tabId: string, calendarDate?: Date): string => {
        const date = getDateForTab(tabId, calendarDate);
        return formatDateForAPI(date);
    };

    const getDateForTab = (tabId: string, calendarDate?: Date): Date => {
        // ✅ Priority 1: Use date from route params (home screen)
        if (selectedDateFromHome) {
            return new Date(selectedDateFromHome);
        }

        // ✅ Priority 2: Use manually selected calendar date
        if (calendarDate) {
            return calendarDate;
        }

        // ✅ Priority 3: Calculate based on tab selection
        const today = new Date();
        const addDays = (days: number) => {
            const newDate = new Date(today);
            newDate.setDate(today.getDate() + days);
            return newDate;
        };

        switch (tabId) {
            case "instantwith2week":
                return addDays(14);
            case "withinmonth":
                return addDays(30);
            case "morethanmonth":
                return addDays(30);
            default:
                return today;
        }
    };
    useEffect(() => {
        const initialHeaderDate = getDateRangeForTab("instantwith2week");
        const initialApiDate = getApiDateForTab("instantwith2week");

        setHeaderDateRange(initialHeaderDate);
        console.log("###DATE")
        setFormattedApiDate(initialApiDate);
    }, []);

    const handleTabSelect = (tabId: string) => {
        setSelectedTab(tabId);
        setSelectedCalendarDate(null); // reset manual date mode

        // Calculate the API date for the new tab
        const apiDate = getApiDateForTab(tabId);
        setFormattedApiDate(apiDate);

        // Update header date range
        const headerDate = getDateRangeForTab(tabId);
        setHeaderDateRange(headerDate);
    };


    // 🆕 Handle selected date from home screen
    useEffect(() => {
        const fromDatePicker = route.params?.fromDatePicker || false;

        if (selectedDateFromHome) {
            const selected = new Date(selectedDateFromHome);

            // 🟢 Determine which tab should be active based on date
            const tabToActivate = getTabFromDate(selected);


            // ✅ Set the appropriate tab
            setSelectedTab(tabToActivate);

            // ✅ Update header with formatted date
            const formatted = formatDate(selected, true);
            setHeaderDateRange(formatted);

            // ✅ Store selected date
            setSelectedCalendarDate(selected);
        }
    }, [selectedDateFromHome, route.params?.fromDatePicker]);

    // 🔗 Navigate to country screen when a card is pressed
    const handleCardPress = (item: any) => {
        const selectedCountry = {
            name: item.name,
            code: item.code || item.id,
            flag: item.image,
            nationality: nationality?.name || nationality?.nationality || '',
            residency: residency?.name || residency?.residency || '',
            popularCities: [],
            acronyms: [],
            continent: item.continent || '',
            currency: item.currency || '',
        };

        // @ts-ignore navigation is untyped here; runtime route name is valid
        navigation.navigate("CountryScreen", { selectedCountry });
    };

    return (
        <View style={styles.container}>
            {/* ==== Header ==== */}
            <View style={styles.headerContainer}>
                {/* 🔙 Back Button */}
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Image
                        source={Images.backArrowBlackIcon}
                        style={[styles.backIcon, I18nManager.isRTL && { transform: [{ scaleX: -1 }] }]}
                    />
                </TouchableOpacity>

                {/* 🧭 Centered Title */}
                <View style={{ alignContent: "flex-end", flex: 1 }}>
                    <Text style={styles.headerTitle}>
                        {selectedDateFromHome ? t("travel_on") :
                            selectedTab === "morethanmonth" ? t("travel_after") :
                                t("travel_before")}
                    </Text>
                </View>


                {/* 📅 Date on the right */}
                <TouchableOpacity
                    style={styles.dateContainer}
                    onPress={() => setIsCalendarVisible(true)}
                >
                    <Image
                        source={Images.calendarIcon}
                        style={styles.calendarIcon}
                    />
                    <Text style={styles.dateText}>{headerDateRange}</Text>
                    <Image
                        source={Images.pencilIcon}
                        style={styles.editIcon}
                    />
                </TouchableOpacity>
            </View>


            {/* ==== Tabs ==== */}
            <SelectableTabs
                tabs={travelTabs}
                selectedTab={selectedTab}
                // onSelect={(tabId) => {
                //     setSelectedTab(tabId);
                //     setSelectedCalendarDate(null); // ✅ reset manual date mode
                // }}
                onSelect={handleTabSelect}
            />

            {/* ==== Grid ==== */}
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
                ) : travelDateValue && travelDateValue.length > 0 ? (
                    <DestinationGrid
                        data={travelDateValue}
                        nationality={nationality}
                        residency={residency}
                        module="TravelDate"
                        onCardPress={handleCardPress}
                    />
                ) : (
                    <View style={styles.noDataContainer}>
                        <Text style={styles.noDataText}>{t('no_record_found_travel_date')}</Text>
                    </View>
                )}
            </ScrollView>

            {/* <ScrollView showsVerticalScrollIndicator={false}>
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
            </ScrollView> */}
            {/* ==== Travel Date Selector Modal ==== */}
            <TravelDateSelector
                isVisible={isCalendarVisible}
                onClose={() => setIsCalendarVisible(false)}
                onConfirm={(dateString) => {
                    // Convert selected date
                    const selected = new Date(dateString);

                    // 🟢 Determine which tab based on date
                    const tabToActivate = getTabFromDate(selected);
                    setSelectedTab(tabToActivate);

                    // 🟢 Show exact selected date in header
                    const formattedDate = formatDate(selected, true);
                    setHeaderDateRange(formattedDate);

                    // 🟢 Store selected date
                    setSelectedCalendarDate(selected);
                    setIsCalendarVisible(false);
                }}
            />
        </View>
    );
};

export default TravelDateScreen;
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: AppColors.white,
        paddingTop: ScaleFont(25)
    },
    headerContainer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: ScaleFont(16),
        paddingTop: ScaleFont(20),
    },
    backButton: {
        width: ScaleFont(40),
        justifyContent: "center",
        alignItems: "flex-start",
    },
    skeleton: {
        height: "100%",
        width: "100%",
        borderRadius: ScaleFont(20),
    },
    headerLeft: {
        flexDirection: "row",
        alignItems: "center",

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
    loadingContainer: {
        padding: ScaleFont(20),
        alignItems: 'center',
    },
    loadingText: {
        fontSize: ScaleFont(14),
        color: AppColors.white_004,
        fontFamily: Fonts.PoppinsRegular,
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
    backIcon: {
        width: ScaleFont(24),
        height: ScaleFont(24),
        resizeMode: "contain",
    },
    headerTitle: {
        flex: 1,
        // textAlign: "center",
        textAlign: 'right',
        fontSize: ScaleFont(16),
        color: AppColors.black,
        fontFamily: Fonts.PoppinsMedium,
        // backgroundColor:'red'


    },
    dateContainer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "flex-end",
        width: ScaleFont(150), // adjust width as needed for spacing
    },

    calendarIcon: {
        width: ScaleFont(14),
        height: ScaleFont(14),
        tintColor: AppColors.blue_003,
        marginRight: ScaleFont(4),
    },

    dateText: {
        fontSize: ScaleFont(12),
        color: AppColors.blue_003,
        fontFamily: Fonts.PoppinsMedium,
    },

    editIcon: {
        width: ScaleFont(13),
        height: ScaleFont(13),
        tintColor: AppColors.blue_015,
        marginLeft: ScaleFont(4),
    },
});
