// CountrySelectorModal.tsx
import React, { useState } from "react";
import {
    View,
    Text,
    Modal,
    StyleSheet,
    TouchableOpacity,
    FlatList,
    Image,
    TextInput,
    KeyboardAvoidingView,
    Platform,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { ScaleFont } from '../common/ScaleFonts';
import { Fonts } from '../common/Fonts';

export type Country = {
    name: string;
    code: string;
    flag: string;
};

type Props = {
    visible: boolean;
    title: string;
    countries: Country[];
    onClose: () => void;
    onSelect: (country: Country) => void;
};

const CountrySelectorModal: React.FC<Props> = ({
    visible,
    title,
    countries,
    onClose,
    onSelect,
}) => {
    const [searchQuery, setSearchQuery] = useState("");

    // Clear search on modal close
    const handleClose = () => {
        setSearchQuery("");
        onClose();
    };

    // Smarter search: supports full names, codes, abbreviations (UAE, USA, UK)
    const filteredCountries = countries.filter((item) => {
        const query = searchQuery.trim().toLowerCase();
        if (!query) return true;

        const name = item.name.toLowerCase();
        const code = item.code.toLowerCase();
        const words = name.split(" ").filter((w) => !["of", "the", "and"].includes(w));
        const abbreviation = words.map((w) => w[0]).join("");
        const nameNoSpaces = name.replace(/ /g, "");

        return (
            name.includes(query) ||
            code.includes(query) ||
            abbreviation.includes(query) ||
            nameNoSpaces.includes(query)
        );
    });

    return (
        <Modal visible={visible} animationType="slide" transparent presentationStyle="overFullScreen">
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : undefined}
                style={{ flex: 1 }}
            >
                <View style={styles.overlay}>
                    <View style={styles.sheet}>
                        {/* Floating Close Button */}
                        <View style={styles.closeWrapper}>
                            <TouchableOpacity style={styles.closeCircle} onPress={handleClose}>
                                <Icon name="close" size={24} color="#000000" />
                            </TouchableOpacity>
                        </View>

                        {/* Header */}
                        <View style={styles.header}>
                            <TouchableOpacity onPress={handleClose}>
                                <Image source={require('../assets/arrow_left.png')} style={styles.arrowIcon} resizeMode="contain" />
                            </TouchableOpacity>
                            <Text style={styles.title}>{title}</Text>
                            {/* <View style={{ width: 24 }} /> */}
                        </View>

                        {/* Search Bar */}
                        <View style={styles.searchContainer}>
                            <TextInput
                                style={styles.searchInput}
                                placeholder="Search country..."
                                placeholderTextColor="#7A7A7A"
                                value={searchQuery}
                                onChangeText={setSearchQuery}
                            />
                            <Image source={require('../assets/search_icon.png')} style={styles.searchIcon} resizeMode="contain" />
                        </View>

                        {/* Country List */}
                        <FlatList
                            data={filteredCountries}
                            keyExtractor={(item) => item.code}
                            showsVerticalScrollIndicator={false}
                            keyboardShouldPersistTaps="handled"
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    style={styles.optionRow}
                                    onPress={() => {
                                        setSearchQuery("");
                                        onSelect(item);
                                    }}
                                >
                                    <View style={styles.countryRow}>
                                        <Image source={{ uri: item.flag }} style={styles.flag} />
                                        <Text style={styles.optionText}>{item.name}</Text>
                                    </View>
                                    <Image source={require('../assets/arrow_top_right_icon.png')} style={styles.arrowTopRightIcon} resizeMode="contain" />
                                </TouchableOpacity>
                            )}
                        />
                    </View>
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
};

export default CountrySelectorModal;

const styles = StyleSheet.create({
    overlay: {
        flex: ScaleFont(1),
        justifyContent: "flex-end",
        backgroundColor: "rgba(0,0,0,0.4)",
    },
    sheet: {
        backgroundColor: "#fff",
        borderTopLeftRadius: ScaleFont(30),
        borderTopRightRadius: ScaleFont(30),
        paddingHorizontal: ScaleFont(20),
        paddingTop: ScaleFont(35),
        maxHeight: "80%",
        // height:"70%"
    },
    closeWrapper: {
        alignItems: "center",
        position: "absolute",
        top: -ScaleFont(45),
        left: ScaleFont(0),
        right: ScaleFont(0),
    },
    closeCircle: {
        backgroundColor: "#fff",
        width: ScaleFont(33.67),
        height: ScaleFont(33.67),
        borderRadius: ScaleFont(21),
        alignItems: "center",
        justifyContent: "center",
        shadowColor: "#000",
        shadowOffset: { width: ScaleFont(0), height: ScaleFont(3) },
        shadowOpacity: ScaleFont(0.3),
        shadowRadius: ScaleFont(3),
        elevation: ScaleFont(5),
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: ScaleFont(15),
        marginLeft: ScaleFont(5),
    },
    arrowIcon: {
        width: ScaleFont(24),
        height: ScaleFont(24),
    },
    title: {
        fontSize: ScaleFont(16),
        marginLeft: ScaleFont(15),
        color: "#003669",
        fontFamily: Fonts.PoppinsSemiBold

    },
    searchContainer: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: ScaleFont(1),
        borderColor: "#E0E0E0",
        borderRadius: ScaleFont(12),
        paddingHorizontal: ScaleFont(12),
        marginBottom: ScaleFont(10),
        height: ScaleFont(42),
    },
    searchInput: {
        flex: ScaleFont(1),
        fontSize: ScaleFont(14),
        color: "#3F6B96",
    },
    searchIcon: {
        width: ScaleFont(14),
        height: ScaleFont(14),
    },
    optionRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: ScaleFont(12),
        borderBottomWidth: ScaleFont(0.5),
        borderColor: "#FFFFFF",
    },
    countryRow: {
        flexDirection: "row",
        alignItems: "center",
    },
    flag: {
        width: ScaleFont(14),
        height: ScaleFont(14),
        borderRadius: ScaleFont(13),
        marginRight: ScaleFont(10),
    },
    optionText: {
        fontSize: ScaleFont(12),
        color: "#3F6B96",
        fontFamily: Fonts.PoppinsRegular,
    },
    arrowTopRightIcon: {
        width: ScaleFont(11.67),
        height: ScaleFont(11.67),
        marginRight: ScaleFont(6),
    },
});
