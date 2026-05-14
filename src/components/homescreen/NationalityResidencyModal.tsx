import React, { useState, useEffect } from "react";
import {
    Modal,
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
    ScrollView,
    TouchableWithoutFeedback,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { ScaleFont } from "../../common/ScaleFonts";
import { Fonts } from "../../common/Fonts";
import CountrySelectorModal, { Country } from "../../common/CountrySelectorModal";
import { getUserData, storeUserData } from "../../utils/onBoardStorage";
import ApiService from "../../services/ApiService"; // ✅ Import ApiService
import { useTranslation } from "react-i18next";
import { Images } from "../../assets/images";
import { AppColors } from "../../common/Colors";

type Props = {
    visible: boolean;
    onClose: () => void;
    onUpdate?: () => void;
};

const NationalityResidencyModal: React.FC<Props> = ({ visible, onClose, onUpdate }) => {
    const [countryModalVisible, setCountryModalVisible] = useState(false);
    const [countryModalType, setCountryModalType] = useState<"nationality" | "residency">("nationality");

    const [selectedNationality, setSelectedNationality] = useState<Country | null>(null);
    const [selectedResidency, setSelectedResidency] = useState<Country | null>(null);
    const [countries, setCountries] = useState<Country[]>([]);
    const [loading, setLoading] = useState(false);
     const { t } = useTranslation();

    // ✅ Fetch countries from API and match with stored data
    useEffect(() => {
        const fetchCountriesAndMatchStored = async () => {
            setLoading(true);
            try {
                const result: any = await ApiService.request("v1/visa/countries/all", "", "GET");

                if (result?.response && Array.isArray(result.response)) {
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

                    // ✅ After fetching countries, match stored data with localized names
                    const storedData = await getUserData();
                    
                    if (storedData.nationality && storedData.nationality.code) {
                        // Find matching country by code to get localized nationality name
                        const matchedNationality = mapped.find(
                            (c: any) => c.code === storedData.nationality!.code
                        );
                        if (matchedNationality) {
                            setSelectedNationality({
                                ...matchedNationality,
                                name: matchedNationality.nationality || matchedNationality.name,
                            });
                        } else {
                            // Fallback to stored data if not found
                            setSelectedNationality(storedData.nationality);
                        }
                    }

                    if (storedData.residency && storedData.residency.code) {
                        // Find matching country by code to get localized residency name
                        const matchedResidency = mapped.find(
                            (c: any) => c.code === storedData.residency!.code
                        );
                        if (matchedResidency) {
                            setSelectedResidency({
                                ...matchedResidency,
                                name: matchedResidency.residency || matchedResidency.name,
                            });
                        } else {
                            // Fallback to stored data if not found
                            setSelectedResidency(storedData.residency);
                        }
                    }
                } else {
                }
            } catch (error) {
            } finally {
                setLoading(false);
            }
        };

        if (visible) fetchCountriesAndMatchStored(); // ✅ fetch only when modal opens
    }, [visible]);

    // ✅ Handle country select
    const handleCountrySelect = (country: Country) => {
        if (countryModalType === "nationality") {
            setSelectedNationality({
                ...country,
                name: country.nationality || country.name, // Set name to localized nationality
            });
        } else {
            setSelectedResidency({
                ...country,
                name: country.residency || country.name, // Set name to localized residency
            });
        }
        setCountryModalVisible(false);
    };

    // ✅ Handle save
    const handleContinue = async () => {
        if (selectedNationality && selectedResidency) {
            await storeUserData(selectedNationality, selectedResidency);
            onClose();
            if (onUpdate) onUpdate();
        }
    };

    // ✅ Prepare filtered list for modal based on selected field
    const getFilteredCountries = () => {
        return countries.map((c: any) => ({
            name: (countryModalType === "nationality" ? c.nationality : c.residency) || c.name || '',
            code: c.code,
            flag: c.flag,
            nationality: c.nationality,
            residency: c.residency,
            popularCities: c.popularCities,
            acronyms: c.acronyms,
        }));
    };

    return (
        <Modal visible={visible} animationType="none" transparent>
            <TouchableWithoutFeedback onPress={onClose}>
                <View style={styles.overlay}>
                    <View style={styles.sheet}>
                        {/* Floating Close Button */}
                        <View style={styles.closeWrapper}>
                            <TouchableOpacity style={styles.closeCircle} onPress={onClose}>
                                <Icon name="close" size={ScaleFont(22)} color={AppColors.black} />
                            </TouchableOpacity>
                        </View>

                        <View >
                            {/* Header */}
                            <View style={styles.headerContainer}>
                                <Image
                                    source={Images.countriesIcon}
                                    style={styles.flagIcon}
                                    resizeMode="cover"
                                />
                                <Text style={styles.title}>{t('update_nationality_residency')}</Text>
                                <Text style={styles.subtitle}>
                                    {t('update_nationality_residency_subtext')}
                                </Text>
                            </View>

                            {/* Nationality Field */}
                            <Text style={styles.label}>{t('select_your_nationality')}</Text>
                            <TouchableOpacity
                                style={styles.inputBox}
                                onPress={() => {
                                    setCountryModalType("nationality");
                                    setCountryModalVisible(true);
                                }}
                            >
                                <View style={styles.inputLeft}>
                                    {selectedNationality && (
                                        <Image source={{ uri: selectedNationality.flag }} style={styles.flagSmall} />
                                    )}
                                    <Text style={styles.inputText} numberOfLines={1}>
                                        {selectedNationality
                                            ? selectedNationality.name || selectedNationality.nationality
                                            : loading
                                                ? "Loading..."
                                                : t("select_nationality")}
                                    </Text>
                                </View>
                                <Image
                                    source={Images.searchIcon}
                                    style={styles.searchImage}
                                />
                            </TouchableOpacity>

                            {/* Residency Field */}
                            <Text style={[styles.label, { marginTop: ScaleFont(16) }]}>{t('select_your_residency')}</Text>
                            <TouchableOpacity
                                style={styles.inputBox}
                                onPress={() => {
                                    setCountryModalType("residency");
                                    setCountryModalVisible(true);
                                }}
                            >
                                <View style={styles.inputLeft}>
                                    {selectedResidency && (
                                        <Image source={{ uri: selectedResidency.flag }} style={styles.flagSmall} />
                                    )}
                                    <Text style={styles.inputText} numberOfLines={1}>
                                        {selectedResidency
                                            ? selectedResidency.name || selectedResidency.residency
                                            : loading
                                                ? "Loading..."
                                                : t("select_residency")}
                                    </Text>
                                </View>
                                <Image
                                    source={Images.searchIcon}
                                    style={styles.searchImage}
                                />
                            </TouchableOpacity>

                            {/* Continue Button */}
                            <TouchableOpacity
                                style={[
                                    styles.saveButton,
                                    !(selectedNationality && selectedResidency) && { opacity: 0.6 },
                                ]}
                                disabled={!selectedNationality || !selectedResidency}
                                onPress={handleContinue}
                            >
                                <Text style={styles.saveText}>{t('save')}</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </TouchableWithoutFeedback>

            {/* ✅ Country Selector Modal */}
            <CountrySelectorModal
                visible={countryModalVisible}
                title={countryModalType === "nationality" ? t("search_nationality") : t("select_residency")}
                countries={getFilteredCountries()} // ✅ dynamic nationality/residency mapping
                onClose={() => setCountryModalVisible(false)}
                onSelect={handleCountrySelect}
            />
        </Modal>
    );
};

export default NationalityResidencyModal;

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: "flex-end",
        backgroundColor: AppColors.black_059,
    },
    sheet: {
        backgroundColor: AppColors.white,
        borderTopLeftRadius: ScaleFont(30),
        borderTopRightRadius: ScaleFont(30),
        paddingHorizontal: ScaleFont(20),
        paddingTop: ScaleFont(25),
        elevation: ScaleFont(10),
    },
    closeWrapper: {
        alignItems: "center",
        position: "absolute",
        top: -ScaleFont(40),
        left: ScaleFont(0),
        right: ScaleFont(0),
    },
    closeCircle: {
        backgroundColor: AppColors.white,
        width: ScaleFont(34),
        height: ScaleFont(34),
        borderRadius: ScaleFont(17),
        alignItems: "center",
        justifyContent: "center",
        shadowColor: AppColors.black,
        shadowOffset: { width: ScaleFont(0), height: ScaleFont(3) },
        shadowOpacity: ScaleFont(0.3),
        shadowRadius: ScaleFont(3),
        elevation: ScaleFont(5),
    },
    headerContainer: {
        alignItems: "flex-start",
    },
    flagIcon: {
        width: ScaleFont(34),
        height: ScaleFont(34),
        marginBottom: ScaleFont(10),
        
    },
    title: {
        fontSize: ScaleFont(24),
        fontFamily: Fonts.PoppinsMedium,
        color: AppColors.blue_004,
        marginBottom: ScaleFont(8),
    },
    subtitle: {
        fontSize: ScaleFont(12),
        fontFamily: Fonts.PoppinsRegular,
        color: AppColors.blue_004,
        marginBottom: ScaleFont(20),
        textAlign:'left'
    },
    label: {
        fontSize: ScaleFont(14),
        fontFamily: Fonts.PoppinsRegular,
        color: AppColors.blue_004,
        marginBottom: ScaleFont(6),
        textAlign:'left'

        
    },
    inputBox: {
        flexDirection: "row",
        alignItems: "center",
        // justifyContent: "flex-start",
        borderWidth: 1,
        borderColor: AppColors.white_001,
        borderRadius: ScaleFont(12),
        paddingHorizontal: ScaleFont(12),
        paddingVertical: ScaleFont(10),
    },
    inputLeft: {
        flexDirection: "row",
        alignItems: "center",
        gap: ScaleFont(8),
    },
    flagSmall: {
        width: ScaleFont(18),
        height: ScaleFont(18),
        borderRadius: ScaleFont(10),
        resizeMode: "stretch",
    },
    inputText: {
        fontSize: ScaleFont(14),
        fontFamily: Fonts.PoppinsRegular,
        color: AppColors.blue_003,
        marginTop: ScaleFont(4),
        width: "87%",
        textAlign:'left'

    },
    searchImage: {
        width: ScaleFont(14),
        height: ScaleFont(14),
    },
    saveButton: {
        backgroundColor: AppColors.blue_045,
        paddingVertical: ScaleFont(14),
        borderRadius: ScaleFont(12),
        borderStartEndRadius: 10,
        borderEndEndRadius: 10,
        borderBottomWidth: ScaleFont(6),
        alignItems: "center",
        marginTop: ScaleFont(25),
        marginBottom: ScaleFont(30),
        borderBottomColor: AppColors.blue_010,
    },
    saveText: {
        color: AppColors.white,
        fontSize: ScaleFont(16),
        fontFamily: Fonts.PoppinsMedium,
    },
});
