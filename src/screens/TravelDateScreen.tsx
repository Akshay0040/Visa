// import React, { useState, useEffect } from "react";
// import {
//     View,
//     Text,
//     TouchableOpacity,
//     Image,
//     ScrollView,
//     StyleSheet,
// } from "react-native";
// import { useNavigation, useRoute, RouteProp, useFocusEffect } from "@react-navigation/native";
// import { getUserData } from "../utils/onBoardStorage";
// import visaDestinations from "../visaData/mockVisaData.json";
// import { useFilteredDestinations } from "../hooks/useFilteredDestinations";
// import SelectableTabs from "../components/searchResultsScreen/SelectableTabs";
// import DestinationGrid from "../components/searchResultsScreen/DestinationGrid";
// import TravelDateSelector from "../components/homescreen/TravelDateSelector";
// import { Fonts } from '../common/Fonts';
// import { ScaleFont } from '../common/ScaleFonts';
// import type { RootStackParamList } from "../navigations/AppNavigator";
// import { useTranslation } from "react-i18next";

// const TravelDateScreen = () => {
//     const navigation = useNavigation();
//     const route = useRoute<RouteProp<RootStackParamList, "TravelDateScreen">>();
//     const initialTabFromHome = route.params?.initialTab?.toLowerCase() || "instantwith2week";
//     const selectedDateFromHome = route.params?.selectedDate;
//     const [selectedTab, setSelectedTab] = useState(initialTabFromHome);
//     console.log("###initialTabFromHome", initialTabFromHome)
//     console.log("###initialTabFromHome123", selectedDateFromHome)
//     const { t } = useTranslation();

//     // Tabs for travel date filter
//     const travelTabs = [
//         { id: "instantwith2week", label: t("instant_(within_2_weeks)"), icon: require("../assets/instant.png") },
//         { id: "withinmonth", label: t("within_a_month"), icon: require("../assets/month.png") },
//         { id: "morethanmonth", label: t("more_than_a_month"), icon: require("../assets/beyond_month.png") },
//         // { id: "beyondmonth", label: "Beyond a month", icon: require("../assets/beyond_month.png") },
//     ];

//     const [isCalendarVisible, setIsCalendarVisible] = useState(false);
//     const [headerDateRange, setHeaderDateRange] = useState<string>("");
//     const [selectedCalendarDate, setSelectedCalendarDate] = useState<Date | null>(null);

//     const [nationality, setNationality] = useState<any>(null);
//     const [residency, setResidency] = useState<any>(null);

//     const filteredData = useFilteredDestinations(
//         visaDestinations,
//         "date",
//         selectedTab
//     );

//     // Helper: format date nicely
//     const formatDate = (date: Date, includeDay = false) => {
//         const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
//         const months = [
//             "Jan", "Feb", "Mar", "Apr", "May", "Jun",
//             "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
//         ];
//         const day = date.getDate();
//         const month = months[date.getMonth()];
//         const year = date.getFullYear().toString().slice(-2);

//         return includeDay
//             ? `${weekdays[date.getDay()]}, ${day} ${month} ${year}` // 👈 include weekday
//             : `${day} ${month} ${year}`; // 👈 without weekday
//     };

//     // 🧮 Get range text for current tab
//     const getDateRangeForTab = (tabId: string, selectedDate?: Date): string => {
//         const today = new Date();

//         const addDays = (days: number) => {
//             const newDate = new Date(today);
//             newDate.setDate(today.getDate() + days);
//             return newDate;
//         };
//         console.log("###Tab", tabId)
//         // ✅ Case 1: Specific date selected
//         if (selectedDate) {
//             return `${formatDate(selectedDate)}`;
//         }

//         // ✅ Case 2: Based on tab selection

//         switch (tabId) {

//             case "instantwith2week": {
//                 const endDate = addDays(14);
//                 return `${formatDate(endDate)}`;
//             }
//             case "withinmonth": {
//                 const endDate = addDays(30);
//                 return `${formatDate(endDate)}`;
//             }
//             case "morethanmonth": {
//                 const startDate = addDays(30);
//                 return `${formatDate(startDate)}`;
//             }
//             default:
//                 return `${formatDate(today)}`;
//         }
//     };



//     // 🧮 Helper: get tab name based on selected date difference
//     const getTabFromDateDifference = (selectedDate: Date): string => {
//         const today = new Date();
//         const diffTime = selectedDate.getTime() - today.getTime();
//         const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

//         if (diffDays <= 1) return "instantwith2week";
//         if (diffDays <= 7) return "withinmonth";
//         if (diffDays <= 30) return "morethanmonth";
//         return "beyondmonth";
//     };

//     // ✅ Always update tab + header after navigation param arrives
//     useEffect(() => {
//         // Wait until params are defined
//         if (!route.params?.initialTab) return;

//         const normalized = route.params.initialTab.toLowerCase();

//         // ✅ Update selected tab (for UI)
//         setSelectedTab(normalized);

//         // ✅ Update header after a short delay (ensures UI mount first)
//         setTimeout(() => {
//             const range = getDateRangeForTab(normalized, selectedDateFromHome);
//             setHeaderDateRange(range);
//         }, 0);
//     }, [route.params?.initialTab]);

//     // Update header when tab changes
//     useEffect(() => {
//         if (!selectedCalendarDate) {
//             setHeaderDateRange(getDateRangeForTab(selectedTab));
//         }
//     }, [selectedTab, selectedCalendarDate]);

//     // Load user nationality/residency
//     useEffect(() => {
//         const fetchUserData = async () => {
//             const { nationality, residency } = await getUserData();
//             setNationality(nationality);
//             setResidency(residency);
//         };
//         fetchUserData();
//     }, []);

//     // Set today's date by default
//     useEffect(() => {
//         setHeaderDateRange(getDateRangeForTab("instantwith2week"));
//     }, []);

//     useEffect(() => {
//         const fromDatePicker = route.params?.fromDatePicker || false;

//         if (selectedDateFromHome) {
//             const selected = new Date(selectedDateFromHome);
//             const formatted = formatDate(selected, true);

//             if (fromDatePicker) {
//                 // 🟢 Case 1: Manual date selection → tabs inactive
//                 setSelectedTab("");
//             } else {
//                 // 🟢 Case 2: TabSelector tab → activate correct tab
//                 const tabToActivate = getTabFromDateDifference(selected);
//                 setSelectedTab(tabToActivate);
//             }

//             // ✅ Always update header + store selected date
//             setHeaderDateRange(formatted);
//             setSelectedCalendarDate(selected);
//         }
//     }, [selectedDateFromHome, route.params?.fromDatePicker]);

//     return (
//         <View style={styles.container}>
//             {/* ==== Header ==== */}
//             <View style={styles.headerContainer}>
//                 <View style={styles.headerLeft}>
//                     <TouchableOpacity onPress={() => navigation.goBack()}>
//                         <Image
//                             source={require("../assets/back_arrow_black.png")}
//                             style={styles.backIcon}
//                         />
//                     </TouchableOpacity>
//                     <Text style={styles.headerTitle}>
//                         {selectedDateFromHome ? t("travel_on") :
//                             selectedTab === "morethanmonth" ? t("travel_after") :
//                                 t("travel_before")}
//                     </Text>

//                 </View>

//                 <TouchableOpacity
//                     style={styles.dateContainer}
//                     onPress={() => setIsCalendarVisible(true)}
//                 >
//                     <Image
//                         source={require("../assets/calendar.png")}
//                         style={styles.calendarIcon}
//                     />
//                     <Text style={styles.dateText}>{headerDateRange}</Text>
//                     <Image
//                         source={require("../assets/pencil_icon.png")}
//                         style={styles.editIcon}
//                     />
//                 </TouchableOpacity>
//             </View>

//             {/* ==== Tabs ==== */}
//             <SelectableTabs
//                 tabs={travelTabs}
//                 selectedTab={selectedTab}
//                 onSelect={(tabId) => {
//                     setSelectedTab(tabId);
//                     setSelectedCalendarDate(null); // ✅ reset manual date mode
//                 }}
//             />

//             {/* ==== Grid ==== */}
//             <ScrollView showsVerticalScrollIndicator={false}>
//                 <DestinationGrid
//                     data={filteredData}
//                     nationality={nationality}
//                     residency={residency}
//                     module="TravelDate"
//                 />
//             </ScrollView>

//             {/* ==== Travel Date Selector Modal ==== */}
//             <TravelDateSelector
//                 isVisible={isCalendarVisible}
//                 onClose={() => setIsCalendarVisible(false)}
//                 onConfirm={(dateString) => {
//                     // Convert selected date
//                     const selected = new Date(dateString);

//                     // 🟢 Clear the active tab
//                     setSelectedTab("");

//                     // 🟢 Show exact selected date in header
//                     const formattedDate = formatDate(selected, true);
//                     setHeaderDateRange(formattedDate);

//                     // 🟢 Optionally store it for persistence
//                     setSelectedCalendarDate(selected);
//                     setIsCalendarVisible(false);
//                 }}
//             />
//         </View>
//     );
// };

// export default TravelDateScreen;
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

const TravelDateScreen = () => {
    const navigation = useNavigation();
    const route = useRoute<RouteProp<RootStackParamList, "TravelDateScreen">>();
    const initialTabFromHome = route.params?.initialTab?.toLowerCase() || "instantwith2week";
    const selectedDateFromHome = route.params?.selectedDate;
    const [selectedTab, setSelectedTab] = useState(initialTabFromHome);
    const { t, i18n } = useTranslation();

    // Tabs for travel date filter
    const travelTabs = [
        { id: "instantwith2week", label: t("instant_(within_2_weeks)"), icon: require("../assets/instant.png") },
        { id: "withinmonth", label: t("within_a_month"), icon: require("../assets/month.png") },
        { id: "morethanmonth", label: t("more_than_a_month"), icon: require("../assets/beyond_month.png") },
    ];

    const [isCalendarVisible, setIsCalendarVisible] = useState(false);
    const [headerDateRange, setHeaderDateRange] = useState<string>("");
    const [selectedCalendarDate, setSelectedCalendarDate] = useState<Date | null>(null);

    // ✅ Use localized user data hook (updates when language changes)
    const { nationality, residency } = useLocalizedUserData();

    const filteredData = useFilteredDestinations(
        visaDestinations,
        "date",
        selectedTab
    );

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

    // 🆕 Helper: Determine tab based on date difference from today
    const getTabFromDate = (selectedDate: Date): string => {
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Reset time to start of day

        const selected = new Date(selectedDate);
        selected.setHours(0, 0, 0, 0);

        const diffTime = selected.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        console.log("###Days difference:", diffDays);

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
    const getDateRangeForTab = (tabId: string, selectedDate?: Date): string => {
        const today = new Date();

        const addDays = (days: number) => {
            const newDate = new Date(today);
            newDate.setDate(today.getDate() + days);
            return newDate;
        };

        // ✅ Case 1: Specific date selected
        if (selectedDate) {
            return `${formatDate(selectedDate)}`;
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

    // 🆕 Handle selected date from home screen
    useEffect(() => {
        const fromDatePicker = route.params?.fromDatePicker || false;

        if (selectedDateFromHome) {
            const selected = new Date(selectedDateFromHome);

            // 🟢 Determine which tab should be active based on date
            const tabToActivate = getTabFromDate(selected);

            console.log("###Selected date:", selected);
            console.log("###Tab to activate:", tabToActivate);

            // ✅ Set the appropriate tab
            setSelectedTab(tabToActivate);

            // ✅ Update header with formatted date
            const formatted = formatDate(selected, true);
            setHeaderDateRange(formatted);

            // ✅ Store selected date
            setSelectedCalendarDate(selected);
        }
    }, [selectedDateFromHome, route.params?.fromDatePicker]);

    return (
        <View style={styles.container}>
            {/* ==== Header ==== */}
            <View style={styles.headerContainer}>
                <View style={styles.headerLeft}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <Image
                            source={require("../assets/back_arrow_black.png")}
                            style={[styles.backIcon, I18nManager.isRTL && { transform: [{ scaleX: -1 }] },]}
                        />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>
                        {selectedDateFromHome ? t("travel_on") :
                            selectedTab === "morethanmonth" ? t("travel_after") :
                                t("travel_before")}
                    </Text>
                </View>

                <TouchableOpacity
                    style={styles.dateContainer}
                    onPress={() => setIsCalendarVisible(true)}
                >
                    <Image
                        source={require("../assets/calendar.png")}
                        style={styles.calendarIcon}
                    />
                    <Text style={styles.dateText}>{headerDateRange}</Text>
                    <Image
                        source={require("../assets/pencil_icon.png")}
                        style={styles.editIcon}
                    />
                </TouchableOpacity>
            </View>

            {/* ==== Tabs ==== */}
            <SelectableTabs
                tabs={travelTabs}
                selectedTab={selectedTab}
                onSelect={(tabId) => {
                    setSelectedTab(tabId);
                    setSelectedCalendarDate(null); // ✅ reset manual date mode
                }}
            />

            {/* ==== Grid ==== */}
            <ScrollView showsVerticalScrollIndicator={false}>
                <DestinationGrid
                    data={filteredData}
                    nationality={nationality}
                    residency={residency}
                    module="TravelDate"
                />
            </ScrollView>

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
        backgroundColor: "#FFFFFF",
        paddingTop: ScaleFont(25)
    },
    headerContainer: {
        flexDirection: "row",
        alignItems: "center",
        // justifyContent: "space-between",
        paddingHorizontal: ScaleFont(16),
        paddingTop: ScaleFont(20),
    },
    headerLeft: {
        flexDirection: "row",
        alignItems: "center",

    },
    backIcon: {
        width: ScaleFont(24),
        height: ScaleFont(24),
        resizeMode: "contain",
    },
    headerTitle: {
        fontSize: ScaleFont(16),
        color: "#000000",
        marginLeft: ScaleFont(20),
        fontFamily: Fonts.PoppinsMedium
    },
    dateContainer: {
        flexDirection: "row",
        alignItems: "center",
        // backgroundColor: "#F9FAFB",
        // borderRadius: ScaleFont(16),
        paddingHorizontal: ScaleFont(10),
        paddingVertical: ScaleFont(6),
    },
    calendarIcon: {
        width: ScaleFont(14),
        height: ScaleFont(14),
        tintColor: "#00366B",
        marginRight: ScaleFont(5),
    },
    dateText: {
        fontSize: ScaleFont(12),
        marginTop: ScaleFont(2),
        color: "#00366B",
        fontFamily: Fonts.PoppinsMedium
    },
    editIcon: {
        width: ScaleFont(13),
        height: ScaleFont(13),
        tintColor: "#0080FF",
        marginLeft: ScaleFont(5),
    },
});
