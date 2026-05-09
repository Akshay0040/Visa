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
    TouchableWithoutFeedback,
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
import { Images } from "../../assets/images";
import { AppColors } from "../../common/Colors";
import { trackEvent } from "../../analytics/tracker";
import { EventConstants } from "../../common/EventsConstant";

export type Destination = {
    id?: string;
    popularCities: string[];
    residency: string;
    residencyCode?: string;
    nationality: string;
    nationalityCode?: string;
    acronyms: string[];
    continent: string;
    currency: string;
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
    title,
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
    const displayTitle = title || t('search_destination');
    
    // ✅ Load recent searches and match with localized destinations
    useEffect(() => {
        if (visible) loadRecent();
    }, [visible, destinations, i18n.language]); // ✅ Re-load when language or destinations change
    
    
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
        const params = {
            query: searchQuery
        };
        await trackEvent(EventConstants.VISA_SEARCH_DESTINATION_INPUT, params);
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
                    source={Images.arrowTopRightIcon}
                    style={[styles.arrowTopRightIcon, I18nManager.isRTL && { transform: [{ scaleX: -1 }] }]}
                    resizeMode="contain"
                />
            </TouchableOpacity>
        );
    };


    


    return (
        <Modal
            visible={visible}
            animationType="none"
            transparent
            presentationStyle="overFullScreen"

        >
            <TouchableWithoutFeedback onPress={onClose}>
                <KeyboardAvoidingView
                    behavior={Platform.OS === "ios" ? "padding" : undefined}
                    style={{ flex: 1 }}
                >
                    <View style={styles.overlay}>
                        <CustomToast
                            visible={toastVisible}
                            type="success"
                            message={t('request_recorded_thank_you')}
                            onHide={handleToastHide} // hide toast and close modal
                        />
                        <View style={styles.sheet}>
                            {/* Floating Close Button */}
                            <View style={styles.closeWrapper}>
                                <TouchableOpacity style={styles.closeCircle} onPress={handleClose}>
                                    <Icon name="close" size={24} color={AppColors.black} />
                                </TouchableOpacity>
                            </View>

                            {/* Header */}
                            <View style={styles.header}>
                                <Text style={[styles.title]}>
                                {displayTitle}
                                </Text>

                            </View>

                            {/* Search Field */}
                            <View style={[styles.searchContainer, I18nManager.isRTL && styles.searchContainerRTL]}>
                                {I18nManager.isRTL && (
                                    <Image
                                        source={Images.searchingIcon}
                                        style={styles.searchIcon}
                                        resizeMode="contain"
                                    />
                                )}
                                <TextInput
                                    style={styles.searchInput}
                                    placeholder={t("search_by_country_or_city")}
                                    placeholderTextColor={AppColors.black_005}
                                    value={searchQuery}
                                    onChangeText={setSearchQuery}
                                    textAlign={I18nManager.isRTL ? 'right' : 'left'}
                                />
                                {!I18nManager.isRTL && (
                                    <Image
                                        source={Images.searchingIcon}
                                        style={styles.searchIcon}
                                        resizeMode="contain"
                                    />
                                )}
                            </View>

                            {/* Conditional Rendering */}
                            <FlatList
                                style={{ height: '60%' }}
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
                                            <Text style={[styles.sectionTitle, { marginTop: ScaleFont(15), textAlign:'left' }]}>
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
            </TouchableWithoutFeedback>

            <RequestDestinationModal
                visible={noDestinationModalVisible}
                onClose={() => setNoDestinationModalVisible(false)}
                destinations={destinations}
                initialSearchQuery={searchQuery}
                onSubmit={(payload) => {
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
        backgroundColor: AppColors.black_059,
    },
    sheet: {
        backgroundColor: AppColors.white,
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
        backgroundColor: AppColors.white,
        width: ScaleFont(33.67),
        height: ScaleFont(33.67),
        borderRadius: ScaleFont(21),
        alignItems: "center",
        justifyContent: "center",
        shadowColor: AppColors.black,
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
        color: AppColors.blue_004,
        fontFamily: Fonts.PoppinsSemiBold,
        textAlign:'left'
    },
    searchContainer: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: ScaleFont(1),
        borderColor: AppColors.white_001,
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
        color: AppColors.blue_005,
    },
    searchIcon: {
        width: ScaleFont(14),
        height: ScaleFont(14),
    },
    sectionTitle: {
        fontSize: ScaleFont(12),
        color: AppColors.blue_012,
        fontFamily: Fonts.PoppinsRegular,
        marginTop: ScaleFont(10),
        marginBottom: ScaleFont(4),
        textAlign:'left'
        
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
        color: AppColors.blue_004,
        fontFamily: Fonts.PoppinsRegular,
        width: "87%",
         textAlign:'left'
    },
    arrowTopRightIcon: {
        width: ScaleFont(11.67),
        height: ScaleFont(11.67),
        marginRight: ScaleFont(6),
    },
    noResultsText: {
        textAlign: "center",
        color: AppColors.blue_005,
        marginTop: ScaleFont(10),
        fontFamily: Fonts.PoppinsItalic,
        fontSize: ScaleFont(13),
        marginBottom: ScaleFont(30),
    },
     noDestiationText: {
        textAlign: "center",
        color: AppColors.white_022,
        marginTop: ScaleFont(10),
        fontFamily: Fonts.PoppinsRegular,
        fontSize: ScaleFont(10),
        marginBottom: ScaleFont(30),
    },
});
