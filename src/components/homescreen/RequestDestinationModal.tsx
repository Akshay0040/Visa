import React, { useState } from "react";
import {
    View,
    Text,
    Modal,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    KeyboardAvoidingView,
    Platform,
    Alert,
    Image,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { ScaleFont } from "../../common/ScaleFonts";
import { Fonts } from "../../common/Fonts";
import SearchDestinationModal from "./SearchDestinationModal";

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

const RequestDestinationModal: React.FC<Props> = ({ visible, onClose, onSubmit, destinations }) => {
    const [country, setCountry] = useState<string>("");
    const [selectedNationality, setSelectedNationality] = useState<Country | null>(null);

    const [email, setEmail] = useState<string>("");
    const [message, setMessage] = useState<string>("");
    const [searchQuery, setSearchQuery] = useState("");
    const [showDestinationModal, setShowDestinationModal] = useState(false);

    const handleSubmit = async () => {
        const payload = { country, email, message };
        console.log("Submitting request:", payload);
        await new Promise((res) => setTimeout(res, 1000)); // simulate 1s API request
        Alert.alert("Success", "Request sent successfully!");
        onSubmit?.(payload);
        setCountry("");
        setEmail("");
        setMessage("");
        onClose();
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent
            presentationStyle="overFullScreen"
        >
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : undefined}
                style={{ flex: 1 }}
            >
                <View style={styles.overlay}>
                    <View style={styles.sheet}>
                        {/* Back Button */}
                        <View style={styles.closeWrapper}>
                            <TouchableOpacity
                                style={styles.closeCircle}
                                onPress={onClose}
                            >
                                <Icon name="arrow-back" size={24} color="#000" />
                            </TouchableOpacity>
                        </View>

                        {/* Header */}
                        <View style={styles.header}>
                            <Text style={styles.title}>Request for new destination</Text>
                        </View>

                        {/* Country Dropdown */}

                        <TouchableOpacity
                            style={styles.inputBox}
                            onPress={() => {
                                setShowDestinationModal(!showDestinationModal)
                            }}>
                            <View style={styles.inputLeft}>
                                {selectedNationality && (
                                    <Image source={{ uri: selectedNationality.flag }} style={styles.flagSmall} />
                                )}
                                <Text style={styles.inputText} numberOfLines={1}>
                                    {country || "Select Country"}
                                </Text>
                            </View>
                            <Image
                                source={require("../../assets/search.png")}
                                style={styles.searchImage}
                            />
                        </TouchableOpacity>

                        {/* Email Input */}
                        <View style={{ marginVertical: ScaleFont(1) }}>
                            <Text style={{ fontFamily: Fonts.PoppinsMedium, marginBottom: 4 }}>Email</Text>
                            <TextInput
                                style={[styles.searchInput]}
                                placeholder="Email"
                                placeholderTextColor="#7A7A7A"
                                value={message}
                                onChangeText={setMessage}
                                multiline

                            />

                        </View>

                        {/* Message Textarea */}
                        <View style={{ marginVertical: ScaleFont(10), }}>
                            <Text style={{ fontFamily: Fonts.PoppinsMedium, marginBottom: 4 }}>Message</Text>
                            <TextInput
                                style={styles.searchMessageInput}
                                placeholder="Enter your message"
                                placeholderTextColor="#7A7A7A"
                                value={searchQuery}
                                onChangeText={setSearchQuery}
                            />
                        </View>

                        {/* Submit Button */}
                        {/* <TouchableOpacity
                            style={[
                                styles.saveButton,
                                { backgroundColor: country ? "#0084FF" : "#B5B5B5",
                                     borderBottomColor: country ? '#7a7878' : '#0868cfff',
                                },
                            ]}
                            disabled={!country}
                            onPress={handleSubmit}
                        >
                            <Text style={styles.submitButtonText}>Send Request</Text>
                        </TouchableOpacity> */}
                        <TouchableOpacity
                            style={[
                                styles.saveButton,
                                {
                                    backgroundColor: country ? "#0084FF" : "#B5B5B5",
                                    borderBottomColor: country ? '#0868cfff' : '#7a7878',

                                },
                            ]}
                        >

                            <Text style={styles.submitButtonText}>Send Request</Text>
                        </TouchableOpacity>
                    </View>
                    {showDestinationModal && (
                        <SearchDestinationModal
                            visible={showDestinationModal}
                            destinations={destinations}
                            onClose={() => setShowDestinationModal(false)}
                            onSelect={(country) => {
                                setCountry(country.name);
                                setSelectedNationality(country)
                                setShowDestinationModal(false);
                            }}
                        />
                    )}

                </View>
            </KeyboardAvoidingView>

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
        marginTop: ScaleFont(25),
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
        borderRadius: ScaleFont(12),
        paddingHorizontal: ScaleFont(10),
        paddingVertical: ScaleFont(10), // add vertical padding
        textAlignVertical: "top",       // ensures text starts at the top for multiline
    },
    searchMessageInput: {
        fontSize: ScaleFont(14),
        color: "#00000",
        borderWidth: ScaleFont(1),
        borderColor: "#E0E0E0",
        borderRadius: ScaleFont(12),
        paddingHorizontal: ScaleFont(10),
        paddingVertical: ScaleFont(10), // add vertical padding
        textAlignVertical: "top",
        height: ScaleFont(100),      // ensures text starts at the top for multiline
    },

});
