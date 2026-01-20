import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    Modal,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    KeyboardAvoidingView,
    Platform,
    Image,
    TouchableWithoutFeedback,
    Keyboard,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { ScaleFont } from "../../common/ScaleFonts";
import { Fonts } from "../../common/Fonts";
import SearchDestinationModal from "./SearchDestinationModal";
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
    onClose: () => void;
    onSubmit?: (payload: { country: string; email?: string; message?: string }) => void;
    destinations: Destination[];
    initialSearchQuery?: string;
};
export type Country = {
    id?: string;
    name?: string;
    code: string;
    flag: string;
    nationality?: string;
    residency?: string;
    popularCities?: string[];
    acronyms?: string[];
};

const RequestDestinationModal: React.FC<Props> = ({ visible, onClose, onSubmit, destinations, initialSearchQuery }) => {
    const [country, setCountry] = useState<string>("");
    const [selectedNationality, setSelectedNationality] = useState<Country | null>(null);
    const { t } = useTranslation();

    const [email, setEmail] = useState<string>("");
    const [message, setMessage] = useState<string>("");
    const [showDestinationModal, setShowDestinationModal] = useState(false);
    const [toastVisible, setToastVisible] = useState(false);

    const [countryError, setCountryError] = useState(false);
    const [emailError, setEmailError] = useState(false);

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const MAX_MESSAGE_LENGTH = 500;

    // Reset form fields when modal closes or set initial search query when modal opens
    useEffect(() => {
        if (!visible) {
            setCountry("");
            setSelectedNationality(null);
            setEmail("");
            setMessage("");
            setCountryError(false);
            setEmailError(false);
            setShowDestinationModal(false);
        } else if (visible && initialSearchQuery) {
            // Set the search query as the country value when modal opens
            setCountry(initialSearchQuery);
            setCountryError(false);
        }
    }, [visible, initialSearchQuery]);

    // --- Reset errors when inputs change ---
    const handleCountryChange = (name: string, countryObj: Country) => {

        setCountry(name);
        setSelectedNationality(countryObj);
        if (countryError) setCountryError(false); // reset error
    };

    const validateEmailIfNeeded = () => {
        if (!email) {
            setEmailError(false);
            return;
        }

        setEmailError(!emailRegex.test(email));
    };

    const handleEmailChange = (text: string) => {
        setEmail(text);

        if (emailError) {
            setEmailError(false);
        }
    };

    const handleMessageChange = (text: string) => {
        if (text.length <= MAX_MESSAGE_LENGTH) {
            setMessage(text);
        }

        validateEmailIfNeeded();
    };

    // Button should be disabled only if country is not selected
    const isButtonDisabled = !selectedNationality;

    const handleSubmit = async () => {
        if (isButtonDisabled) {
            return;
        }

        // Validate email if provided
        if (email && !emailRegex.test(email)) {
            setEmailError(true);
            return;
        }

        // All validations passed
        const payload = { country, email, message };
        // Reset fields
        setCountry("");
        setSelectedNationality(null);
        setEmail("");
        setMessage("");
        setEmailError(false);

        // Show toast
        setToastVisible(true);

        // Optionally call external onSubmit
        onSubmit?.(payload);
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
                    <TouchableWithoutFeedback
                        onPress={() => {
                            Keyboard.dismiss();
                            validateEmailIfNeeded();
                        }}
                    >
                        <View style={styles.overlay}>
                        {/* <CustomToast
                            visible={toastVisible}
                            type="success"
                            message="Thank you. We’ve recorded your request. We’ll notify you if this destination becomes available."
                            onHide={handleToastHide} // hide toast and close modal
                        /> */}

                        <View style={styles.sheet}>
                            {/* Back Button */}
                            <View style={styles.closeWrapper}>
                                <TouchableOpacity
                                    style={styles.closeCircle}
                                    onPress={onClose}
                                >
                                    <Icon name="close" size={24} color="#000000" />
                                </TouchableOpacity>
                            </View>

                            {/* Header */}
                            <View style={styles.header}>
                                <Text style={styles.title}>{t('request_for_new_destination')}</Text>
                            </View>

                            {/* Country Dropdown */}
                            <Text style={{ fontFamily: Fonts.PoppinsRegular,  color: "#00366B", }}>{t('destination')}</Text>
                            <TouchableOpacity
                                style={styles.inputBox}
                                onPress={() => {
                                    setShowDestinationModal(!showDestinationModal)
                                }}>
                                <View style={styles.inputLeft}>
                                    {selectedNationality && (
                                        <Image
                                            source={{ uri: selectedNationality.flag }}
                                            style={styles.flagSmall}
                                        />
                                    )}
                                    <Text style={styles.inputText} numberOfLines={1}>
                                        
                                        {country || t('select_country')}
                                    </Text>
                                </View>
                                <Image
                                    source={require("../../assets/search.png")}
                                    style={styles.searchImage}
                                />
                            </TouchableOpacity>

                            {/* Email Input */}
                            <View style={{ marginVertical: ScaleFont(1) }}>
                                <Text style={{ fontFamily: Fonts.PoppinsRegular,  color: "#00366B", }}>{t('email_optional')}</Text>
                                <TextInput
                                    style={[
                                        styles.searchInput,
                                        { borderColor: emailError ? "red" : "#E0E0E0" },
                                    ]}
                                    placeholder={t("enter_your_email_to_be_notified")}
                                    placeholderTextColor="#7A7A7A"
                                    value={email}
                                    onChangeText={handleEmailChange}
                                    onBlur={validateEmailIfNeeded}
                                    multiline
                                />
                                {emailError && (
                                    <Text style={styles.errorText}>{t('please_enter_valid_email')}</Text>
                                )}
                            </View>

                            {/* Message Input */}
                            <View style={{ marginVertical: ScaleFont(10) }}>
                                <Text style={{ fontFamily: Fonts.PoppinsRegular, color: "#00366B", }}>{t('message_optional')}</Text>
                            
                                <Text style={styles.characterCount}>
                                    {message.length}/{MAX_MESSAGE_LENGTH}
                                </Text>
                                <TextInput
                                    style={styles.searchMessageInput}
                                    placeholder={t('tell_us_more')}
                                    placeholderTextColor="#7A7A7A"
                                    value={message}
                                    onChangeText={handleMessageChange}
                                    maxLength={MAX_MESSAGE_LENGTH}
                                    multiline={true}
                                />
                            
                            </View>

                            {/* Submit Button */}
                            <TouchableOpacity
                                style={[
                                    styles.saveButton,
                                    {
                                        backgroundColor: !isButtonDisabled ? "#0084FF" : "#B5B5B5",
                                        borderBottomColor: !isButtonDisabled ? '#0868cfff' : '#7a7878',
                                    },
                                ]}
                                onPress={handleSubmit}
                                disabled={isButtonDisabled}
                            >
                                <Text style={styles.submitButtonText}>{t('send_request')}</Text>
                            </TouchableOpacity>
                        </View>

                        {showDestinationModal && (
                            <SearchDestinationModal
                                visible={showDestinationModal}
                                destinations={destinations}
                                onClose={() => setShowDestinationModal(false)}
                                onSelect={(country) => {
                                    handleCountryChange(country.name, country);
                                    setShowDestinationModal(false); // 👈 close modal after selection
                                }}
                                isRequestDestination={true}
                            />
                        )}
                    </View>
                    </TouchableWithoutFeedback>
                </KeyboardAvoidingView>
            </TouchableWithoutFeedback>
        </Modal>
    );
};



export default RequestDestinationModal;

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: "flex-end",
        backgroundColor: "rgba(0,0,0,0.4)",
    },
    customToast: {
        position: "absolute",
        top: Platform.OS === "ios" ? 60 : 40, // leave space for status bar
        left: 20,
        right: 20,
        backgroundColor: "#28a745", // green success color
        padding: ScaleFont(12),
        borderRadius: ScaleFont(12),
        alignItems: "center",
        zIndex: 9999, // make sure it's above everything
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 3,
        elevation: 5,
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
        color: "#00366B",
        marginTop: ScaleFont(4),
        width: "87%",
    },
    searchImage: {
        width: ScaleFont(14),
        height: ScaleFont(14),
    },
    inputBox: {
        flexDirection: "row",
        alignItems: "center",
        // justifyContent: "flex-start",
        borderWidth: 1,
        borderColor: "#E0E0E0",
        justifyContent: 'space-between',
        borderRadius: ScaleFont(12),
        paddingHorizontal: ScaleFont(12),
        paddingVertical: ScaleFont(10),
        marginBottom:ScaleFont(10)
        
    },
    inputLeft: {
        flexDirection: "row",
        alignItems: "center",
        gap: ScaleFont(8),

    },
    submitButton: {
        paddingVertical: ScaleFont(12),
        borderRadius: ScaleFont(12),
        alignItems: "center",
        marginTop: ScaleFont(15),
        marginBottom: ScaleFont(10),
    },
    saveButton: {
        // backgroundColor: "#0084FF",
        paddingVertical: ScaleFont(14),
        borderRadius: ScaleFont(12),
        borderStartEndRadius: 10,
        borderEndEndRadius: 10,
        borderBottomWidth: ScaleFont(6),
        alignItems: "center",
        marginTop: ScaleFont(15),
        marginBottom: ScaleFont(30),
        // borderBottomColor: '#0868cfff',
    },
    submitButtonText: {
        color: "#fff",
        fontFamily: Fonts.PoppinsSemiBold,
        fontSize: ScaleFont(14),
    },
    sheet: {
        backgroundColor: "#fff",
        borderTopLeftRadius: ScaleFont(30),
        borderTopRightRadius: ScaleFont(30),
        paddingHorizontal: ScaleFont(20),
        paddingTop: ScaleFont(35),
        maxHeight: "85%",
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
    },
    searchContainer: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: ScaleFont(1),
        borderColor: "#E0E0E0",
        borderRadius: ScaleFont(12),
        paddingHorizontal: ScaleFont(12),
        height: ScaleFont(42),
    },
    searchInput: {
        fontSize: ScaleFont(14),
        color: "#00000",
        borderWidth: ScaleFont(1),
        borderColor: "#E0E0E0",
         fontFamily: Fonts.PoppinsRegular,
        borderRadius: ScaleFont(12),
        paddingHorizontal: ScaleFont(10),
        paddingVertical: ScaleFont(10), // add vertical padding
        textAlignVertical: "top", 
              // ensures text starts at the top for multiline
    },
    searchMessageInput: {
        fontSize: ScaleFont(14),
        color: "#00000",
        fontFamily: Fonts.PoppinsRegular,
        borderWidth: ScaleFont(1),
        borderColor: "#E0E0E0",
        borderRadius: ScaleFont(12),
        paddingHorizontal: ScaleFont(10),
        paddingVertical: ScaleFont(10), // add vertical padding
        textAlignVertical: "top",
        height: ScaleFont(60),      // ensures text starts at the top for multiline
        width:'100%'
    },
    characterCount: {
        fontSize: ScaleFont(12),
        color: "#7A7A7A",
        fontFamily: Fonts.PoppinsRegular,
        textAlign: "right",
        marginTop: ScaleFont(4),
    },
    errorText: {
        fontSize: ScaleFont(12),
        color: "red",
        fontFamily: Fonts.PoppinsRegular,
        marginTop: ScaleFont(4),
    },

});
