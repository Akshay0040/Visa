import React, { useMemo, useState, useEffect } from "react";
import {
    View,
    Text,
    TouchableOpacity,
    Image,
    ScrollView,
    StyleSheet,
    I18nManager,
    TextInput,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import SelectableTabs from "../components/searchResultsScreen/SelectableTabs";
import DestinationGrid from "../components/searchResultsScreen/DestinationGrid";
import { useLocalizedUserData } from "../hooks/useLocalizedUserData";
import { Fonts } from '../common/Fonts';
import { ScaleFont } from '../common/ScaleFonts';
import type { RouteProp } from "@react-navigation/native";
import type { RootStackParamList } from "../navigations/AppNavigator";
import { useTranslation } from "react-i18next";
import NationalityResidencyModal from "../components/homescreen/NationalityResidencyModal";
import type { Country } from "../common/CountrySelectorModal";
import { getUserData } from "../utils/onBoardStorage";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";
import { SafeAreaView } from "react-native-safe-area-context";
import { Images } from "../assets/images";
import { AppColors } from "../common/Colors";
import {
    selectAllDestinations,
    selectVisaModeChips,
    useHomepageContext,
} from "../hooks/useHomepage";
import { resolveB2CImageUri } from "../services/b2cService";

interface VisaMode {
    code: string;
    name: string;
    description?: string;
    url?: string;
}

const VisaModeScreen = () => {
    const navigation = useNavigation();
    const route = useRoute<RouteProp<RootStackParamList, "VisaModeScreen">>();
    // Use Code from route params (e.g., "ALL", "EV", "SV", "VOA").
    const initialTabFromHome = route.params?.initialTab || "ALL";
    const [selectedTab, setSelectedTab] = useState(initialTabFromHome);
    const [searchTerm, setSearchTerm] = useState("");
    const { data: homepage, loading } = useHomepageContext();
    const { t } = useTranslation();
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
    const visaModes = selectVisaModeChips(homepage)
        .map(mode => ({
            code: mode.Code || '',
            name: mode.Name || mode.Code || '',
            url: mode.Icon,
        }))
        .filter(mode => mode.code && mode.name);

    const visaTabs = useMemo(
        () => [
            { id: "ALL", label: t('all', { defaultValue: 'All' }), icon: undefined },
            ...visaModes.map((mode) => ({
                id: mode.code,
                label: mode.name,
                icon: mode.url ? { uri: mode.url } : undefined,
            })),
        ],
        [t, visaModes],
    );

    // ✅ Update selected tab when route params change or visa modes load
    useEffect(() => {
        const nextTab = route.params?.initialTab || "ALL";
        if (nextTab !== selectedTab) {
            setSelectedTab(nextTab);
        }
    }, [route.params?.initialTab]);

    const normalizeVisaMode = (value?: string) => {
        const code = (value || '').toUpperCase();
        const aliases: Record<string, string> = {
            EVIS: 'EV',
            EVISA: 'EV',
            STKR: 'SV',
            STICKER: 'SV',
            ETA: 'ET',
            OFFV: 'OFF',
        };
        return aliases[code] || code;
    };

    const selectedMode = normalizeVisaMode(selectedTab);
    const normalizedSearchTerm = searchTerm.trim().toLowerCase();
    const visaModeValue = selectAllDestinations(homepage)
        .filter(item => {
            if (selectedMode === "ALL") return true;
            const destinationMode = normalizeVisaMode(item.VisaMode);
            const skuMatches = item.Skus?.some(
                sku => normalizeVisaMode(sku.VisaMode) === selectedMode,
            );
            return destinationMode === selectedMode || skuMatches;
        })
        .map(item => ({
            id: item.IsoCode2 || item.Name || '',
            name: item.Name || item.IsoCode2 || '',
            image: resolveB2CImageUri(item.Image, item.Images, item.IsoCode2),
            price: item.StartingPrice || item.Price
                ? `${item.CurrencyCode || ''} ${item.StartingPrice || item.Price}`.trim()
                : '',
            time: item.GetVisaDays ? `${item.GetVisaDays}` : item.Time || '',
            code: item.IsoCode2 || '',
            continent: item.ContinentCode || '',
            currency: item.CurrencyCode || '',
        }))
        .filter(item => item.id && item.name)
        .filter(item => {
            if (!normalizedSearchTerm) return true;
            return (
                item.name.toLowerCase().includes(normalizedSearchTerm) ||
                item.code.toLowerCase().includes(normalizedSearchTerm)
            );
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
                <Text style={styles.headerTitle}>
                    {selectedMode === "ALL"
                        ? t('search_all_destinations', { defaultValue: 'Search all destinations' })
                        : t('visa_mode')}
                </Text>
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

            {!loading && (
                <View style={styles.searchBox}>
                    <TextInput
                        accessibilityLabel={t('search_by_country_or_city')}
                        placeholder={t('search_by_country_or_city')}
                        placeholderTextColor={AppColors.black_005}
                        value={searchTerm}
                        onChangeText={setSearchTerm}
                        style={styles.searchInput}
                    />
                    <Image source={Images.searchIcon} style={styles.searchIcon} />
                </View>
            )}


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
    searchBox: {
        minHeight: ScaleFont(48),
        marginHorizontal: ScaleFont(16),
        marginTop: ScaleFont(12),
        paddingHorizontal: ScaleFont(16),
        borderWidth: 1,
        borderColor: AppColors.blue_007,
        borderRadius: ScaleFont(14),
        backgroundColor: AppColors.white,
        flexDirection: 'row',
        alignItems: 'center',
    },
    searchInput: {
        flex: 1,
        paddingVertical: 0,
        fontSize: ScaleFont(14),
        color: AppColors.blue_003,
        fontFamily: Fonts.PoppinsRegular,
        textAlign: 'left',
    },
    searchIcon: {
        width: ScaleFont(18),
        height: ScaleFont(18),
        resizeMode: 'contain',
        marginLeft: ScaleFont(8),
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
