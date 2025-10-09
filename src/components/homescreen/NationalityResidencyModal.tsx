import React, { useState, useEffect } from "react";
import {
    Modal,
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
    ScrollView,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { ScaleFont } from "../../common/ScaleFonts";
import { Fonts } from "../../common/Fonts";
import CountrySelectorModal, { Country } from "../../common/CountrySelectorModal";
import countries from "../../visaData/countries.json";
import { getUserData, storeUserData } from "../../utils/onBoardStorage"; // ✅ import storage helpers

type Props = {
    visible: boolean;
    onClose: () => void;
    onUpdate?: () => void; // ✅ new optional prop to refresh Navbar flag
};

const NationalityResidencyModal: React.FC<Props> = ({ visible, onClose, onUpdate }) => {
    const [countryModalVisible, setCountryModalVisible] = useState(false);
    const [countryModalType, setCountryModalType] = useState<"nationality" | "residency">(
        "nationality"
    );

    const [selectedNationality, setSelectedNationality] = useState<Country | null>(null);
    const [selectedResidency, setSelectedResidency] = useState<Country | null>(null);

    // ✅ Load previously saved data
    useEffect(() => {
        const loadStoredUserData = async () => {
            const data = await getUserData();
            if (data.nationality) setSelectedNationality(data.nationality);
            if (data.residency) setSelectedResidency(data.residency);
        };
        loadStoredUserData();
    }, [visible]);

    // ✅ Handle when user selects a country from modal
    const handleCountrySelect = (country: Country) => {
        if (countryModalType === "nationality") {
            setSelectedNationality(country);
        } else {
            setSelectedResidency(country);
        }
        setCountryModalVisible(false);
    };

    // ✅ Save updated data
    const handleContinue = async () => {
        if (selectedNationality && selectedResidency) {
            await storeUserData(selectedNationality, selectedResidency);
            onClose();
            if (onUpdate) onUpdate(); // refresh Navbar flag
        }
    };

    return (
        <Modal visible={visible} animationType="slide" transparent>
            <View style={styles.overlay}>
                <View style={styles.sheet}>
                    {/* Floating Close Button */}
                    <View style={styles.closeWrapper}>
                        <TouchableOpacity style={styles.closeCircle} onPress={onClose}>
                            <Icon name="close" size={ScaleFont(22)} color="#000" />
                        </TouchableOpacity>
                    </View>

                    <ScrollView showsVerticalScrollIndicator={false}>
                        {/* Header */}
                        <View style={styles.headerContainer}>
                            <Image
                                source={require("../../assets/countries.png")}
                                style={styles.flagIcon}
                                resizeMode="cover"
                            />

                            <Text style={styles.title}>Update your nationality and residency</Text>
                            <Text style={styles.subtitle}>
                                Get accurate visa info, pricing and privileges for your nationality and
                                residency.
                            </Text>
                        </View>

                        {/* Select Nationality */}
                        <Text style={styles.label}>Select your nationality</Text>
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
                                <Text style={styles.inputText}>
                                    {selectedNationality ? selectedNationality.name : "Select nationality"}
                                </Text>
                            </View>
                            <Icon name="search" size={ScaleFont(18)} color="#8C8C8C" />
                        </TouchableOpacity>

                        {/* Select Residency */}
                        <Text style={[styles.label, { marginTop: ScaleFont(16) }]}>Select your residency</Text>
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
                                <Text style={styles.inputText}>
                                    {selectedResidency ? selectedResidency.name : "Select residency"}
                                </Text>
                            </View>
                            <Icon name="search" size={ScaleFont(18)} color="#8C8C8C" />
                        </TouchableOpacity>

                        {/* Continue Button */}
                        <TouchableOpacity
                            style={[
                                styles.continueButton,
                                !(selectedNationality && selectedResidency) && { opacity: 0.6 },
                            ]}
                            disabled={!selectedNationality || !selectedResidency}
                            onPress={handleContinue}
                        >
                            <Text style={styles.continueText}>Continue</Text>
                        </TouchableOpacity>
                    </ScrollView>
                </View>
            </View>

            {/* Country Selector Modal */}
            <CountrySelectorModal
                visible={countryModalVisible}
                title={
                    countryModalType === "nationality" ? "Select Nationality" : "Select Residency"
                }
                countries={countries}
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
        backgroundColor: "rgba(0,0,0,0.4)",
    },
    sheet: {
        backgroundColor: "#fff",
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        paddingHorizontal: ScaleFont(20),
        paddingTop: ScaleFont(25),
        paddingBottom: ScaleFont(5),
        height: "61%",
        elevation: 10,
    },
    closeWrapper: {
        alignItems: "center",
        position: "absolute",
        top: -ScaleFont(40),
        left: 0,
        right: 0,
    },
    closeCircle: {
        backgroundColor: "#fff",
        width: ScaleFont(34),
        height: ScaleFont(34),
        borderRadius: ScaleFont(17),
        alignItems: "center",
        justifyContent: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.3,
        shadowRadius: 3,
        elevation: 5,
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
        color: "#003669",
        marginBottom: ScaleFont(8),
    },
    subtitle: {
        fontSize: ScaleFont(12),
        fontFamily: Fonts.PoppinsRegular,
        color: "#003669",
        marginBottom: ScaleFont(20),
    },
    label: {
        fontSize: ScaleFont(14),
        fontFamily: Fonts.PoppinsRegular,
        color: "#003669",
        marginBottom: ScaleFont(6),
    },
    inputBox: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        borderWidth: 1,
        borderColor: "#E0E0E0",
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
    },
    inputText: {
        fontSize: ScaleFont(14),
        fontFamily: Fonts.PoppinsRegular,
        color: "#00366B",
        marginTop: 4,
    },
    continueButton: {
        backgroundColor: "#0084FF",
        paddingVertical: ScaleFont(14),
        borderRadius: ScaleFont(12),
        alignItems: "center",
        marginTop: ScaleFont(25),
        marginBottom: ScaleFont(25),
        shadowColor: "#0066CC",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 3,
        elevation: 5,
    },
    continueText: {
        color: "#fff",
        fontSize: ScaleFont(16),
        fontFamily: Fonts.PoppinsMedium,
    },
});
