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
        <Modal visible={visible} animationType="slide" transparent>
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
        flex: 1,
        justifyContent: "flex-end",
        backgroundColor: "rgba(0,0,0,0.4)",
    },
    sheet: {
        backgroundColor: "#fff",
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        paddingHorizontal: 20,
        paddingTop: 35,
        maxHeight: "80%",
    },
    closeWrapper: {
        alignItems: "center",
        position: "absolute",
        top: -45,
        left: 0,
        right: 0,
    },
    closeCircle: {
        backgroundColor: "#fff",
        width: 33.67,
        height: 33.67,
        borderRadius: 21,
        alignItems: "center",
        justifyContent: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.3,
        shadowRadius: 3,
        elevation: 5,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 10,
        marginLeft: 5,
    },
    arrowIcon: {
        width: 24,
        height: 24,
    },
    title: {
        fontSize: 16,
        marginLeft: 15,
        fontWeight: "700",
        color: "#003669",

    },
    searchContainer: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#E0E0E0",
        borderRadius: 12,
        paddingHorizontal: 12,
        marginBottom: 10,
        height: 42,
    },
    searchInput: {
        flex: 1,
        fontSize: 10,
        color: "#0D2750",
    },
    searchIcon: {
        width: 16,
        height: 16,
    },
    optionRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: 12,
        borderBottomWidth: 0.5,
        borderColor: "#E0E0E0",
    },
    countryRow: {
        flexDirection: "row",
        alignItems: "center",
    },
    flag: {
        width: 14,
        height: 14,
        borderRadius: 13,
        marginRight: 12,
    },
    optionText: {
        fontSize: 12,
        color: "#3F6B96",
    },
    arrowTopRightIcon: {
        width: 14,
        height: 14,
        marginRight: 5,
    },
});
