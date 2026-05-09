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
import { Images } from "../../assets/images";
import { AppColors } from "../../common/Colors";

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
                    style={styles.keyboardAvoidingView}
                >
                    <TouchableWithoutFeedback
                        onPress={() => {
                            Keyboard.dismiss();
                            validateEmailIfNeeded();
                        }}
                    >
                        <View style={styles.overlay}>

                        <View style={styles.sheet}>
                            {/* Back Button */}
                            <View style={styles.closeWrapper}>
                                <TouchableOpacity
                                    style={styles.closeCircle}
                                    onPress={onClose}
                                >
                                    <Icon name="close" size={24} color={AppColors.black} />
                                </TouchableOpacity>
                            </View>

                            {/* Header */}
                            <View style={styles.header}>
                                <Text style={styles.title}>{t('request_for_new_destination')}</Text>
                            </View>

                            {/* Country Dropdown */}
                            <Text style={styles.titleText}>{t('destination')}</Text>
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
                                    source={Images.searchIcon}
                                    style={styles.searchImage}
                                />
                            </TouchableOpacity>

                            {/* Email Input */}
                            <View style={styles.emailInputContainer}>
                                <Text style={styles.titleText}>{t('email_optional')}</Text>
                                <TextInput
                                    style={[
                                        styles.searchInput,
                                        { borderColor: emailError ? "red" : AppColors.white_001 },
                                    ]}
                                    placeholder={t("enter_your_email_to_be_notified")}
                                    placeholderTextColor={AppColors.black_002}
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
                            <View style={styles.messageInputContainer}>
                                <Text style={styles.titleText}>{t('message_optional')}</Text>
                            
                                <Text style={styles.characterCount}>
                                    {message.length}/{MAX_MESSAGE_LENGTH}
                                </Text>
                                <TextInput
                                    style={styles.searchMessageInput}
                                    placeholder={t('tell_us_more')}
                                    placeholderTextColor={AppColors.black_002}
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
                                        backgroundColor: !isButtonDisabled ? AppColors.blue_045 : AppColors.black_005,
                                        borderBottomColor: !isButtonDisabled ? AppColors.blue_010 : AppColors.black_027,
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
                                    setShowDestinationModal(false);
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
        backgroundColor: AppColors.black_059,
    },
    customToast: {
        position: "absolute",
        top: Platform.OS === "ios" ? 60 : 40,
        left: 20,
        right: 20,
        backgroundColor: AppColors.green_007,
        padding: ScaleFont(12),
        borderRadius: ScaleFont(12),
        alignItems: "center",
        zIndex: 9999,
        shadowColor: AppColors.black,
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
        color: AppColors.blue_003,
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
        borderWidth: 1,
        borderColor: AppColors.white_001,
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
        paddingVertical: ScaleFont(14),
        borderRadius: ScaleFont(12),
        borderStartEndRadius: 10,
        borderEndEndRadius: 10,
        borderBottomWidth: ScaleFont(6),
        alignItems: "center",
        marginTop: ScaleFont(15),
        marginBottom: ScaleFont(30),
    },
    submitButtonText: {
        color: AppColors.white,
        fontFamily: Fonts.PoppinsSemiBold,
        fontSize: ScaleFont(14),
    },
    sheet: {
        backgroundColor: AppColors.white,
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
    },
    searchContainer: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: ScaleFont(1),
        borderColor: AppColors.white_001,
        borderRadius: ScaleFont(12),
        paddingHorizontal: ScaleFont(12),
        height: ScaleFont(42),
    },
    searchInput: {
        fontSize: ScaleFont(14),
        color: AppColors.black,
        borderWidth: ScaleFont(1),
        borderColor: AppColors.white_001,
         fontFamily: Fonts.PoppinsRegular,
        borderRadius: ScaleFont(12),
        paddingHorizontal: ScaleFont(10),
        paddingVertical: ScaleFont(10),
        textAlignVertical: "top",
    },
    searchMessageInput: {
        fontSize: ScaleFont(14),
        color: AppColors.black,
        fontFamily: Fonts.PoppinsRegular,
        borderWidth: ScaleFont(1),
        borderColor: AppColors.white_001,
        borderRadius: ScaleFont(12),
        paddingHorizontal: ScaleFont(10),
        paddingVertical: ScaleFont(10),
        textAlignVertical: "top",
        height: ScaleFont(60),
        width:'100%'
    },
    characterCount: {
        fontSize: ScaleFont(12),
        color: AppColors.black_002,
        fontFamily: Fonts.PoppinsRegular,
        textAlign: "right",
        marginTop: ScaleFont(4),
    },
    errorText: {
        fontSize: ScaleFont(12),
        color: AppColors.red,
        fontFamily: Fonts.PoppinsRegular,
        marginTop: ScaleFont(4),
    },
    titleText: {
        fontFamily: Fonts.PoppinsRegular,
        color: AppColors.blue_003,
    },
    messageInputContainer: {
        marginVertical: ScaleFont(10),
    },
    emailInputContainer: {
        marginVertical: ScaleFont(10),
    },
    keyboardAvoidingView: {
        flex: 1,
    },
});
