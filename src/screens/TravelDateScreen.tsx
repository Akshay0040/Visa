import React, { useMemo, useState, useEffect } from "react";
import {
    View,
    Text,
    TouchableOpacity,
    Image,
    ScrollView,
    StyleSheet,
    I18nManager,
} from "react-native";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { useLocalizedUserData } from "../hooks/useLocalizedUserData";
import SelectableTabs from "../components/searchResultsScreen/SelectableTabs";
import DestinationGrid from "../components/searchResultsScreen/DestinationGrid";
import TravelDateSelector from "../components/homescreen/TravelDateSelector";
import NationalityResidencyModal from "../components/homescreen/NationalityResidencyModal";
import { Fonts } from '../common/Fonts';
import { ScaleFont } from '../common/ScaleFonts';
import type { RootStackParamList } from "../navigations/AppNavigator";
import type { Country } from "../common/CountrySelectorModal";
import { useTranslation } from "react-i18next";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";
import { Images } from "../assets/images";
import { AppColors } from "../common/Colors";
import { selectAllDestinations, useHomepageContext } from "../hooks/useHomepage";
import { resolveB2CImageUri } from "../services/b2cService";
import type { DestinationSkuSummary, DestinationSummary } from "../services/b2cTypes";
import { getUserData } from "../utils/onBoardStorage";

const TRAVEL_TAB_BUCKETS: Record<string, string[]> = {
    instantwith2week: ["instant", "week"],
    withinmonth: ["month"],
    morethanmonth: [],
};

const isUnfilteredTravelTab = (tabId: string) => tabId === "morethanmonth";

const normalizeBucketId = (value?: string) =>
    (value || "").trim().toLowerCase().replace(/[\s_-]+/g, "");

const firstFiniteNumber = (...values: Array<number | undefined>) =>
    values.find(value => typeof value === "number" && Number.isFinite(value));

const parseProcessingDaysFromLabel = (label?: string) => {
    if (!label) return undefined;
    const normalized = label.trim().toLowerCase();
    const values = normalized.match(/\d+/g)?.map(value => Number(value)).filter(Number.isFinite) ?? [];
    if (values.length === 0) return /instant|same\s*day/.test(normalized) ? 1 : undefined;
    const maxValue = Math.max(...values);
    return /hour|hr/.test(normalized) ? Math.max(1, Math.ceil(maxValue / 24)) : maxValue;
};

const skuProcessingDays = (sku?: DestinationSkuSummary) =>
    firstFiniteNumber(
        sku?.ProcessingMaxDays,
        sku?.ProcessingMinDays,
        parseProcessingDaysFromLabel(sku?.ProcessingLabel || sku?.Processing),
    );

const destinationProcessingDays = (destination: DestinationSummary) =>
    firstFiniteNumber(
        destination.GetVisaDays,
        parseProcessingDaysFromLabel(
            destination.Time === undefined ? undefined : String(destination.Time),
        ),
    );

const dayMatchesTravelTab = (days: number | undefined, tabId: string) => {
    if (typeof days !== "number" || !Number.isFinite(days)) return false;
    if (tabId === "instantwith2week") return days <= 14;
    if (tabId === "withinmonth") return days >= 15 && days <= 30;
    if (tabId === "morethanmonth") return days > 30;
    return true;
};

const skuMatchesTravelTab = (sku: DestinationSkuSummary, tabId: string) => {
    if (isUnfilteredTravelTab(tabId)) return true;
    const buckets = TRAVEL_TAB_BUCKETS[tabId] ?? [];
    const processingId = normalizeBucketId(sku.ProcessingId);
    if (processingId && buckets.includes(processingId)) return true;
    return dayMatchesTravelTab(skuProcessingDays(sku), tabId);
};

const cheapestSku = (skus: DestinationSkuSummary[]) =>
    skus.reduce<DestinationSkuSummary | undefined>((best, sku) => {
        const price = typeof sku.Price === "number" && Number.isFinite(sku.Price)
            ? sku.Price
            : Number.POSITIVE_INFINITY;
        const bestPrice = typeof best?.Price === "number" && Number.isFinite(best.Price)
            ? best.Price
            : Number.POSITIVE_INFINITY;
        return !best || price < bestPrice ? sku : best;
    }, undefined);

const formatPrice = (amount?: number, currencyCode?: string) => {
    if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) return "";
    const code = (currencyCode || "").trim().toUpperCase();
    if (code === "INR") return `₹${amount}`;
    return `${code} ${amount}`.trim();
};

const mapDestinationForTravelDate = (
    destination: DestinationSummary,
    selectedTab: string,
) => {
    const skus = destination.Skus ?? [];
    const matchingSkus = skus.filter(sku => skuMatchesTravelTab(sku, selectedTab));
    const representativeSku = cheapestSku(matchingSkus);
    const fallbackDays = destinationProcessingDays(destination);

    if (
        !isUnfilteredTravelTab(selectedTab) &&
        !representativeSku &&
        !dayMatchesTravelTab(fallbackDays, selectedTab)
    ) {
        return null;
    }

    const displayDays = skuProcessingDays(representativeSku) ?? fallbackDays;
    const price = representativeSku?.Price ?? destination.StartingPrice ?? destination.Price;
    const currencyCode = representativeSku?.CurrencyCode || destination.CurrencyCode;

    return {
        id: destination.IsoCode2 || destination.Name || "",
        name: destination.Name || destination.IsoCode2 || "",
        image: resolveB2CImageUri(destination.Image, destination.Images, destination.IsoCode2),
        price: formatPrice(price, currencyCode),
        time: displayDays ? `${displayDays}` : "",
        code: destination.IsoCode2 || "",
        continent: destination.ContinentCode || "",
        currency: currencyCode || "",
        dayCount: displayDays ?? Number.POSITIVE_INFINITY,
    };
};

const TravelDateScreen = () => {
    const navigation = useNavigation();
    const route = useRoute<RouteProp<RootStackParamList, "TravelDateScreen">>();
    const initialTabFromHome = route.params?.initialTab?.toLowerCase() || "instantwith2week";
    const selectedDateFromHome = route.params?.selectedDate;
    const [selectedTab, setSelectedTab] = useState(initialTabFromHome);
    const { t, i18n } = useTranslation();
    const { data: homepage, loading } = useHomepageContext();


    // Tabs for travel date filter
    const travelTabs = [
        { id: "instantwith2week", label: t("instant_(within_2_weeks)"), icon: Images.instantIcon },
        { id: "withinmonth", label: t("within_a_month"), icon: Images.monthIcon },
        { id: "morethanmonth", label: t("more_than_a_month"), icon: Images.beyondMonthIcon },
    ];

    const [isCalendarVisible, setIsCalendarVisible] = useState(false);
    const [headerDateRange, setHeaderDateRange] = useState<string>("");
    const [selectedCalendarDate, setSelectedCalendarDate] = useState<Date | null>(null);
    // ✅ Use localized user data hook (updates when language changes)
    const { nationality, residency } = useLocalizedUserData();
    const [natResModalVisible, setNatResModalVisible] = useState(false);
    const [localNationality, setLocalNationality] = useState<Country | null>(null);
    const [localResidency, setLocalResidency] = useState<Country | null>(null);
    const activeNationality = localNationality || nationality;
    const activeResidency = localResidency || residency;

    useEffect(() => {
        setLocalNationality(nationality);
        setLocalResidency(residency);
    }, [nationality, residency]);

    const travelDateValue = useMemo(() => {
        const destinations = selectAllDestinations(homepage);
        return destinations
            .map(destination => mapDestinationForTravelDate(destination, selectedTab))
            .filter((item): item is NonNullable<typeof item> => Boolean(item && item.id && item.name))
            .map(({ dayCount, ...item }) => item);
    }, [homepage, selectedTab]);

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

    const handleTabSelect = (tabId: string) => {
        setSelectedTab(tabId);
        setSelectedCalendarDate(null); // reset manual date mode

        // Update header date range
        const headerDate = getDateRangeForTab(tabId);
        setHeaderDateRange(headerDate);
    };


    // 🆕 Handle selected date from home screen
    useEffect(() => {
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
            nationality: activeNationality?.name || activeNationality?.nationality || '',
            residency: activeResidency?.name || activeResidency?.residency || '',
            popularCities: [],
            acronyms: [],
            continent: item.continent || '',
            currency: item.currency || '',
        };

        // @ts-ignore navigation is untyped here; runtime route name is valid
        navigation.navigate("CountryScreen", { selectedCountry });
    };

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

    return (
        <View style={styles.container}>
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
                ) : (
                    <DestinationGrid
                        data={travelDateValue}
                        nationality={activeNationality}
                        residency={activeResidency}
                        onEditPress={() => setNatResModalVisible(true)}
                        module="TravelDate"
                        onCardPress={handleCardPress}
                        emptyText={t('no_record_found_travel_date')}
                    />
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
