import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    TouchableOpacity,
    Image,
    ScrollView,
    StyleSheet,
} from "react-native";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { getUserData } from "../utils/onBoardStorage";
import visaDestinations from "../visaData/mockVisaData.json";
import { useFilteredDestinations } from "../hooks/useFilteredDestinations";
import SelectableTabs from "../components/searchResultsScreen/SelectableTabs";
import DestinationGrid from "../components/searchResultsScreen/DestinationGrid";
import TravelDateSelector from "../components/homescreen/TravelDateSelector";
import { Fonts } from '../common/Fonts';
import { ScaleFont } from '../common/ScaleFonts';
import type { RootStackParamList } from "../navigations/AppNavigator";


// Tabs for travel date filter
const travelTabs = [
    { id: "rightaway", label: "Right away", icon: require("../assets/instant.png") },
    { id: "nextfewdays", label: "Next few days", icon: require("../assets/week.png") },
    { id: "thismonth", label: "Within a month", icon: require("../assets/month.png") },
    { id: "beyondmonth", label: "Beyond a month", icon: require("../assets/beyond_month.png") },
];


const TravelDateScreen = () => {
    const navigation = useNavigation();
    const route = useRoute<RouteProp<RootStackParamList, "TravelDateScreen">>();
    const initialTabFromHome = route.params?.initialTab?.toLowerCase() || "rightaway";
    const [selectedTab, setSelectedTab] = useState(initialTabFromHome);


    const [isCalendarVisible, setIsCalendarVisible] = useState(false);
    const [headerDateRange, setHeaderDateRange] = useState<string>("");

    const [nationality, setNationality] = useState<any>(null);
    const [residency, setResidency] = useState<any>(null);

    const filteredData = useFilteredDestinations(
        visaDestinations,
        "date",
        selectedTab
    );

    // Helper: format date nicely
    const formatDate = (date: Date, includeDay = false) => {
        const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
        const months = [
            "Jan", "Feb", "Mar", "Apr", "May", "Jun",
            "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
        ];
        const day = date.getDate();
        const month = months[date.getMonth()];
        const year = date.getFullYear().toString().slice(-2);

        return includeDay
            ? `${weekdays[date.getDay()]}, ${day} ${month} ${year}` // 👈 include weekday
            : `${day} ${month} ${year}`; // 👈 without weekday
    };

    // 🧮 Get range text for current tab
    const getDateRangeForTab = (tabId: string): string => {
        const today = new Date();
        const addDays = (days: number) => {
            const newDate = new Date(today);
            newDate.setDate(today.getDate() + days);
            return newDate;
        };

        switch (tabId) {
            case "rightaway":
                return `${formatDate(today, true)}`; // 👈 include weekday
            case "nextfewdays":
                return `${formatDate(today)} - ${formatDate(addDays(7))}`;
            case "withinmonth":
                return `${formatDate(today)} - ${formatDate(addDays(30))}`;
            case "beyondmonth":
                return `After ${formatDate(addDays(30))}`;
            default:
                return formatDate(today, true);
        }
    };

    // 🧮 Helper: get tab name based on selected date difference
    const getTabFromDateDifference = (selectedDate: Date): string => {
        const today = new Date();
        const diffTime = selectedDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays <= 1) return "rightaway";
        if (diffDays <= 7) return "nextfewdays";
        if (diffDays <= 30) return "withinmonth";
        return "beyondmonth";
    };

    useEffect(() => {
        if (route.params?.initialTab && route.params.initialTab.toLowerCase() !== selectedTab) {
            console.log("🔁 Updating selectedTab from route param:", route.params.initialTab);
            setSelectedTab(route.params.initialTab.toLowerCase());
        }
    }, [route.params?.initialTab]);


    // Update header when tab changes
    useEffect(() => {
        setHeaderDateRange(getDateRangeForTab(selectedTab));
    }, [selectedTab]);

    // Load user nationality/residency
    useEffect(() => {
        const fetchUserData = async () => {
            const { nationality, residency } = await getUserData();
            setNationality(nationality);
            setResidency(residency);
        };
        fetchUserData();
    }, []);

    // Set today's date by default
    useEffect(() => {
        setHeaderDateRange(getDateRangeForTab("rightaway"));
    }, []);

    return (
        <View style={styles.container}>
            {/* ==== Header ==== */}
            <View style={styles.headerContainer}>
                <View style={styles.headerLeft}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <Image
                            source={require("../assets/back_arrow_black.png")}
                            style={styles.backIcon}
                        />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Travel date</Text>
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
                onSelect={setSelectedTab}
                defaultSelected="rightaway"
                selectedTab={selectedTab}
            />




            {/* ==== Grid ==== */}
            <ScrollView showsVerticalScrollIndicator={false}>
                <DestinationGrid
                    data={filteredData}
                    nationality={nationality}
                    residency={residency}
                />
            </ScrollView>

            {/* ==== Travel Date Selector Modal ==== */}
            <TravelDateSelector
                isVisible={isCalendarVisible}
                onClose={() => setIsCalendarVisible(false)}
                onConfirm={(dateString) => {
                    const selected = new Date(dateString);
                    const tabToActivate = getTabFromDateDifference(selected);

                    // Detect if user already picked a date before (second selection)
                    setSelectedTab(tabToActivate);

                    // 🧠 If user already opened calendar before, show exact date
                    setHeaderDateRange((prevRange) => {
                        if (!prevRange || prevRange.includes(" - ") || prevRange.startsWith("After")) {
                            // First pick → show range
                            return getDateRangeForTab(tabToActivate);
                        } else {
                            // Second pick → show only chosen date
                            return formatDate(selected, tabToActivate === "rightaway");
                        }
                    });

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
    },
    headerContainer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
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
        backgroundColor: "#F9FAFB",
        borderRadius: ScaleFont(16),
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
