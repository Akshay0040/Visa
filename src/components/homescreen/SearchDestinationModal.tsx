import React, { useState, useEffect } from "react";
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
    I18nManager,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { ScaleFont } from "../../common/ScaleFonts";
import { Fonts } from "../../common/Fonts";
import {
    getRecentDestinations,
    saveRecentDestination,
} from "../../utils/recentDestinations";
import RequestDestinationModal from "./RequestDestinationModal";
import CustomToast from "../../common/CommonToast";
import { useTranslation } from "react-i18next";

export type Destination = {
    popularCities: never[];
    residency: any;
    nationality: any;
    acronyms: any;
    continent: any;
    currency: any;
    name: string;
    code: string;
    flag: string;
};

type Props = {
    visible: boolean;
    title?: string;
    destinations: Destination[];
    onClose: () => void;
    onSelect: (destination: Destination) => void;
    isRequestDestination: boolean;
};

const SearchDestinationModal: React.FC<Props> = ({
    visible,
    title = "Search destination",
    destinations,
    onClose,
    onSelect,
    isRequestDestination
}) => {
    const [searchQuery, setSearchQuery] = useState("");
    const [recentSearches, setRecentSearches] = useState<Destination[]>([]);
    const [noDestinationModalVisible, setNoDestinationModalVisible] = useState(false);
    const [toastVisible, setToastVisible] = useState(false);
    const { t, i18n } = useTranslation();
    
    // ✅ Load recent searches and match with localized destinations
    useEffect(() => {
        if (visible) loadRecent();
    }, [visible, destinations, i18n.language]); // ✅ Re-load when language or destinations change
    
    console.log("##isRequestDestination", isRequestDestination)
    
    const loadRecent = async () => {
        const storedRecents = await getRecentDestinations();
        
        // ✅ Match stored recent destinations with current localized destinations by code
        const localizedRecents = storedRecents.map((stored) => {
            // Find matching destination in current destinations array (which has localized names)
            const matched = destinations.find((dest) => dest.code === stored.code);
            if (matched) {
                // Use the localized name from current destinations
                return {
                    ...stored,
                    name: matched.name, // ✅ Use localized name
                    residency: matched.residency, // ✅ Update other localized fields too
                    nationality: matched.nationality,
                };
            }
            // Fallback to stored data if not found in current destinations
            return stored;
        });
        
        setRecentSearches(localizedRecents);
    };

    const handleSelect = async (destination: Destination) => {
        setSearchQuery("");
        const updated = await saveRecentDestination(destination);
        setRecentSearches(updated);
        onSelect(destination);
    };

    const handleClose = () => {
        setSearchQuery("");
        onClose();
    };

    const handleNoDestinationClick = () => {
        setNoDestinationModalVisible(true);
        console.log("###CLicked")
    };
    const handleToastHide = () => {
        setToastVisible(false);
    };

    // 🧠 Enhanced filtering logic (same as your CountrySelectorModal)
    const filteredDestinations = destinations.filter((item) => {
        const query = searchQuery.trim().toLowerCase();
        if (!query || query.length < 2) return true;

        // Combine all searchable fields
        const searchableFields = [
            item.name,
            item.code,
            item.currency,
            item.continent,
            item.acronyms?.join(" "),
            item.nationality,
            item.residency,
            ...(item.popularCities || []),
        ]
            .filter(Boolean)
            .map((val) => val.toString().toLowerCase());

        // Match any field that contains the query
        return searchableFields.some((field) => field.includes(query));
    });

    const renderItem = (item: Destination) => {
        const query = searchQuery.trim().toLowerCase();

        let matchedCity: string | null = null;

        if (query.length >= 2 && Array.isArray(item.popularCities) && item.popularCities.length > 0) {
            matchedCity =
                item.popularCities.find((city: string) =>
                    city.toLowerCase().includes(query)
                ) ?? null;
        }

        const displayName = matchedCity ? `${matchedCity}, ${item.name}` : item.name;

        return (
            <TouchableOpacity style={styles.optionRow} onPress={() => handleSelect(item)}>
                <View style={styles.destinationRow}>
                    <Image source={{ uri: item.flag }} style={styles.flag} />
                    <Text style={styles.optionText}>{displayName}</Text>
                </View>
                <Image
                    source={require("../../assets/arrow_top_right_icon.png")}
                    style={[styles.arrowTopRightIcon, I18nManager.isRTL && { transform: [{ scaleX: -1 }] }]}
                    resizeMode="contain"
                />
            </TouchableOpacity>
        );
    };


    const renderItem1 = (item: Destination) => (
        <TouchableOpacity style={styles.optionRow} onPress={() => handleSelect(item)}>
            <View style={styles.destinationRow}>
                <Image source={{ uri: item.flag }} style={styles.flag} />
                <Text style={styles.optionText}>{item.name}</Text>
            </View>
            <Image
                source={require("../../assets/arrow_top_right_icon.png")}
                style={[styles.arrowTopRightIcon, I18nManager.isRTL && { transform: [{ scaleX: -1 }] }]}
                resizeMode="contain"
            />
        </TouchableOpacity>
    );


    return (
        <Modal
            visible={visible}
            animationType="none"
            transparent
            presentationStyle="overFullScreen"

        >
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : undefined}
                style={{ flex: 1 }}
            >
                <View style={styles.overlay}>
                    <CustomToast
                        visible={toastVisible}
                        type="success"
                        message="Thank you. We’ve recorded your request. We’ll notify you if this destination becomes available."
                        onHide={handleToastHide} // hide toast and close modal
                    />
                    <View style={styles.sheet}>
                        {/* Floating Close Button */}
                        <View style={styles.closeWrapper}>
                            <TouchableOpacity style={styles.closeCircle} onPress={handleClose}>
                                <Icon name="close" size={24} color="#000000" />
                            </TouchableOpacity>
                        </View>

                        {/* Header */}
                        <View style={styles.header}>
                            <Text style={[styles.title]}>
                               {t("search_destination")}
                                </Text>

                        </View>

                        {/* Search Field */}
                        <View style={[styles.searchContainer, I18nManager.isRTL && styles.searchContainerRTL]}>
                            {I18nManager.isRTL && (
                                <Image
                                    source={require("../../assets/search_icon.png")}
                                    style={styles.searchIcon}
                                    resizeMode="contain"
                                />
                            )}
                            <TextInput
                                style={styles.searchInput}
                                placeholder={t("search_by_country_or_city")}
                                placeholderTextColor="#B5B5B5"
                                value={searchQuery}
                                onChangeText={setSearchQuery}
                                textAlign={I18nManager.isRTL ? 'right' : 'left'}
                            />
                            {!I18nManager.isRTL && (
                                <Image
                                    source={require("../../assets/search_icon.png")}
                                    style={styles.searchIcon}
                                    resizeMode="contain"
                                />
                            )}
                        </View>

                        {/* Conditional Rendering */}
                        <FlatList
                            ListHeaderComponent={
                                <>
                                    {recentSearches.length > 0 && searchQuery.trim().length === 0 && (
                                        <>
                                            <Text style={[styles.sectionTitle]}>{t("recent_searches")}</Text>
                                            {recentSearches.map((item) => (
                                                <View key={item.code}>{renderItem(item)}</View>
                                            ))}
                                        </>
                                    )}

                                    {/* ✅ Only show "All destinations" if there are matches */}
                                    {filteredDestinations.length > 0 && (
                                        <Text style={[styles.sectionTitle, { marginTop: ScaleFont(15), textAlign: I18nManager.isRTL ? 'right' : 'left' }]}>
                                            {t("all_destinations")}
                                        </Text>
                                    )}
                                </>
                            }
                            data={filteredDestinations}
                            keyExtractor={(item) => item.code}
                            showsVerticalScrollIndicator={false}
                            keyboardShouldPersistTaps="handled"
                            renderItem={({ item }) => renderItem(item)}

                            // ✅ Show “No destination found” when list is empty
                            ListEmptyComponent={() => (
                                !isRequestDestination ? (
                                    <View style={{flexDirection:'column'}}>
                                         {/* <Text style={styles.noDestiationText}>No destination found</Text> */}
                                    <TouchableOpacity onPress={handleNoDestinationClick} activeOpacity={0.7}>
                                        <Text style={styles.noResultsText}>{t('cant_find_your_destination')}</Text>
                                    </TouchableOpacity>
                                    </View>
                                ) : (
                                    <View /> // 👈 Empty view when isRequestDestination = false
                                )
                            )}
                        />



                    </View>
                </View>
            </KeyboardAvoidingView>

            <RequestDestinationModal
                visible={noDestinationModalVisible}
                onClose={() => setNoDestinationModalVisible(false)}
                destinations={destinations}
                onSubmit={(payload) => {
                    console.log("New destination request submitted:", payload);
                    setSearchQuery("")
                    setToastVisible(true);
                    setNoDestinationModalVisible(false)
                }}
            />



        </Modal>
    );
};

export default SearchDestinationModal;

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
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
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: ScaleFont(0.3),
        shadowRadius: ScaleFont(3),
        elevation: ScaleFont(5),
    },
    header: {
        marginBottom: ScaleFont(10),
        marginLeft: ScaleFont(3),
    },
    title: {
        fontSize: ScaleFont(16),
        color: "#003669",
        fontFamily: Fonts.PoppinsSemiBold,
        textAlign:'left'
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
    searchContainerRTL: {
        flexDirection: "row-reverse",
    },
    searchInput: {
        flex: 1,
        fontSize: ScaleFont(14),
        color: "#3F6B96",
    },
    searchIcon: {
        width: ScaleFont(14),
        height: ScaleFont(14),
    },
    sectionTitle: {
        fontSize: ScaleFont(12),
        color: "#BDBFC1",
        fontFamily: Fonts.PoppinsRegular,
        marginTop: ScaleFont(10),
        marginBottom: ScaleFont(4),
        
    },
    optionRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: ScaleFont(10),
    },
    destinationRow: {
        flexDirection: "row",
        alignItems: "center",
    },
    flag: {
        width: ScaleFont(16),
        height: ScaleFont(16),
        borderRadius: ScaleFont(13),
        marginRight: ScaleFont(10),
        resizeMode: "stretch",
    },
    optionText: {
        fontSize: ScaleFont(13),
        color: "#003669",
        fontFamily: Fonts.PoppinsRegular,
        width: "87%",
    },
    arrowTopRightIcon: {
        width: ScaleFont(11.67),
        height: ScaleFont(11.67),
        marginRight: ScaleFont(6),
    },
    noResultsText: {
        textAlign: "center",
        color: "#3F6B96",
        marginTop: ScaleFont(10),
        fontFamily: Fonts.PoppinsItalic,
        fontSize: ScaleFont(13),
        marginBottom: ScaleFont(30),
    },
     noDestiationText: {
        textAlign: "center",
        color: "#757779ff",
        marginTop: ScaleFont(10),
        fontFamily: Fonts.PoppinsRegular,
        fontSize: ScaleFont(10),
        marginBottom: ScaleFont(30),
    },
});
