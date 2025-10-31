import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    TouchableOpacity,
    Image,
    ScrollView,
    StyleSheet,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import visaDestinations from "../visaData/mockVisaData.json";
import { useFilteredDestinations } from "../hooks/useFilteredDestinations";
import SelectableTabs from "../components/searchResultsScreen/SelectableTabs";
import DestinationGrid from "../components/searchResultsScreen/DestinationGrid";
import { getUserData } from "../utils/onBoardStorage";
import { Fonts } from '../common/Fonts';
import { ScaleFont } from '../common/ScaleFonts';
import type { RouteProp } from "@react-navigation/native";
import type { RootStackParamList } from "../navigations/AppNavigator";
import { useTranslation } from "react-i18next";

const VisaModeScreen = () => {
    const navigation = useNavigation();
    const route = useRoute<RouteProp<RootStackParamList, "VisaModeScreen">>();
    const initialTabFromHome = route.params?.initialTab || "eVisa";
    const [selectedTab, setSelectedTab] = useState(initialTabFromHome);
    const { t } = useTranslation();

    const visaTabs = [
        { id: "evisa", label: t("e_visa"), icon: require("../assets/evisa.png") },
        { id: "visaonarrival", label: t("visa_on_arrival"), icon: require("../assets/voa.png") },
        { id: "stickervisa", label: t("sticker_visa"), icon: require("../assets/sticker.png") },
        // { id: "tourist", label: "Tourist Visa", icon: require("../assets/tourist_icon.png") },
        // { id: "transit", label: "Transit Visa", icon: require("../assets/transit_icon.png") },
        // { id: "business", label: "Business Visa", icon: require("../assets/business_icon.png") },
    ];

    const [nationality, setNationality] = useState<any>(null);
    const [residency, setResidency] = useState<any>(null);

    // const filteredData = useFilteredDestinations(
    //     visaDestinations,
    //     "visa",
    //     selectedTab
    // );
    useEffect(() => {
        if (route.params?.initialTab && route.params.initialTab.toLowerCase() !== selectedTab) {
            setSelectedTab(route.params.initialTab.toLowerCase());
        }
    }, [route.params?.initialTab]);

    const filteredData = useFilteredDestinations(
        visaDestinations,
        "visa",
        selectedTab
    );


    // ✅ Fetch nationality and residency from AsyncStorage
    useEffect(() => {
        const fetchUserData = async () => {
            const { nationality, residency } = await getUserData();
            setNationality(nationality);
            setResidency(residency);
        };
        fetchUserData();
    }, []);

    return (
        <View style={styles.container}>
            {/* ==== Header ==== */}
            <View style={styles.headerContainer}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Image
                        source={require("../assets/back_arrow_black.png")}
                        style={styles.backIcon}
                    />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{t('visa_mode')}</Text>
            </View>

            {/* ==== Tabs ==== */}
            <SelectableTabs
                tabs={visaTabs}
                onSelect={setSelectedTab}
                selectedTab={selectedTab}
            />


            {/* ==== Grid + Info ==== */}
            <ScrollView showsVerticalScrollIndicator={false}>
                <DestinationGrid
                    data={filteredData}
                    nationality={nationality}
                    residency={residency}
                    module="VisaMode"
                />
            </ScrollView>
        </View>
    );
};

export default VisaModeScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#FFFFFF",
        paddingTop:ScaleFont(25)
    },
    headerContainer: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: ScaleFont(16),
        paddingTop: ScaleFont(20),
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
});
