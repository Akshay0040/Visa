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
import type { RouteProp } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import { RootStackParamList } from "../../navigations/AppNavigator";
import { useLocalizedUserData } from "../../hooks/useLocalizedUserData";
import DestinationGrid from "../searchResultsScreen/DestinationGrid";
import { ScaleFont } from "../../common/ScaleFonts";
import { Fonts } from "../../common/Fonts";
import { Images } from "../../assets/images";
import { AppColors } from "../../common/Colors";
import { B2C_ENTITY_ID } from "../../services/b2cConfig";
import { getDestinationGridItems } from "../../services/b2cService";

const NationalityFullView = () => {
    const navigation = useNavigation();
    const route = useRoute<RouteProp<RootStackParamList, "NationalityFullView">>();
    const continentName = route.params?.continentName || "";
    const isoCode = route.params?.isoCode || "";

    const [loading, setLoading] = useState(false);
    const { t, i18n } = useTranslation();
    const [nationalityValue, setNationalityValue] = useState<any[]>([]);

    // ✅ Use localized user data hook (updates when language changes)
    const { nationality, residency } = useLocalizedUserData();


    useEffect(() => {
        const fetchDestinations = async () => {
            try {
                setLoading(true);
                const result = await getDestinationGridItems({
                    entityId: B2C_ENTITY_ID,
                    continent: continentName,
                    isoCode2: isoCode,
                    language: i18n.language === 'ar' ? 'ar-AE' : 'en-US',
                });
                if (Array.isArray(result)) {
                    const mapped = result.map((item: any) => ({
                        id: item.id,
                        name: item.countryName || item.name,
                        image: item.image || item.images?.[0]?.filename,
                        price: item.startingPrice ? `₹${item.startingPrice}` : '',
                        time: `${item.getVisaDays || item.time || ''}`,
                        code: item.isoCode2 || item.code || item.id,
                        continent: item.continent || '',
                    }));
                    setNationalityValue(mapped);
                }
            } catch (error) {
                console.error("Error fetching destination data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchDestinations();
    }, [continentName, i18n.language, isoCode]);

    // 🔗 Navigate to country screen when a card is pressed
    const handleCardPress = (item: any) => {
        const selectedCountry = {
            name: item.name,
            code: item.code || item.id,
            flag: item.image,
            nationality: nationality?.name || nationality?.nationality || '',
            residency: residency?.name || residency?.residency || '',
            nationalityCode: nationality?.code || '',
            residencyCode: residency?.code || '',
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
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Image
                        source={Images.backArrowBlackIcon}
                        // style={styles.backIcon}
                        style={[styles.backIcon, I18nManager.isRTL && { transform: [{ scaleX: -1 }] },]}
                    />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{t('based_on_your_nationality')}</Text>
            </View>
            {/* ==== Grid + Info ==== */}
            <ScrollView showsVerticalScrollIndicator={false}>
                {loading ? (
                    <View style={styles.loadingContainer}>
                        <Text style={styles.loadingText}>{t('loading')}...</Text>
                    </View>
                ) : nationalityValue && nationalityValue.length > 0 ? (
                    <DestinationGrid
                        data={nationalityValue}
                        nationality={nationality}
                        residency={residency}
                        module="NationalityWidget"
                        onCardPress={handleCardPress}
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

export default NationalityFullView;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: AppColors.white,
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
});
