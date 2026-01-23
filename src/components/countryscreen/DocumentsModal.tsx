import React from "react";
import {
    Modal,
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Image,
    Platform,
    KeyboardAvoidingView,
    TouchableWithoutFeedback,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { ScaleFont } from "../../common/ScaleFonts";
import { Fonts } from "../../common/Fonts";
import { useTranslation } from "react-i18next";

interface DocumentItem {
    id: string;
    name: string;
    desc: string;
    icon: any;
}

interface Props {
    visible: boolean;
    onClose: () => void;
    documents: DocumentItem[];
    nationality?: string; // Optional dynamic country name for title
}

const DocumentsModal: React.FC<Props> = ({
    visible,
    onClose,
    documents,
    nationality,
}) => {
    const handleClose = () => {
        onClose();
    };

    const { t } = useTranslation();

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
                        <View style={styles.sheet}>
                            {/* Floating Close Button */}
                            <View style={styles.closeWrapper}>
                                <TouchableOpacity style={styles.closeCircle} onPress={handleClose}>
                                    <Icon name="close" size={24} color="#000000" />
                                </TouchableOpacity>
                            </View>

                            {/* Header */}
                            <View style={styles.header}>
                                {/* <Text style={styles.title}>{`${t('documents_required_for')} ${nationality} ${t('visa')}`}</Text> */}
                                <Text style={styles.title}>{`${t('documents_required_for')} ${nationality} ${t('visa')}`}</Text>
                                {/* <TouchableOpacity>
                                <Text style={styles.resetText}>Reset</Text>
                            </TouchableOpacity> */}
                            </View>

                            {/* Scrollable Documents List */}
                            <ScrollView
                                showsVerticalScrollIndicator={false}
                                contentContainerStyle={styles.scrollContent}
                            >
                                {documents.map((item) => (
                                    <View key={item.id} style={styles.docRow}>
                                        <Image source={item.icon} style={styles.docIcon} />
                                        <View>
                                            <Text style={styles.docName}>{item.name}</Text>
                                            <Text style={styles.docDesc}>{item.desc}</Text>
                                        </View>
                                    </View>
                                ))}
                            </ScrollView>

                            {/* Footer Button */}
                            <TouchableOpacity style={styles.gotItButton} onPress={onClose}>
                                <Text style={styles.gotItText}>{t('got_it')}</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </KeyboardAvoidingView>
            </TouchableWithoutFeedback>
        </Modal>
    );
};

export default DocumentsModal;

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
        paddingBottom: ScaleFont(20),
        maxHeight: "90%",
        position: "relative",
    },

    // Floating Close Button
    closeWrapper: {
        alignItems: "center",
        position: "absolute",
        top: -ScaleFont(45),
        left: 0,
        right: 0,
        zIndex: 10,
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
        shadowOpacity: 0.3,
        shadowRadius: 3,
        elevation: 5,
    },

    // Header Section
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: ScaleFont(15),
        marginLeft: ScaleFont(5),
    },
    title: {
        fontSize: ScaleFont(16),
        color: "#003669",
        fontFamily: Fonts.PoppinsMedium,
    },
    resetText: {
        color: "#0080FF",
        fontFamily: Fonts.PoppinsMedium,
        fontSize: ScaleFont(12),
    },

    // Documents List
    scrollContent: {
        paddingBottom: ScaleFont(40),
    },
    docRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: ScaleFont(16),
        // backgroundColor:'red',
       
    },
    docIcon: {
        width: ScaleFont(40),
        height: ScaleFont(40),
        marginRight: ScaleFont(16),
    },
    docName: {
        fontSize: ScaleFont(12),
        color: "#00366B",
        fontFamily: Fonts.PoppinsMedium,
         textAlign:'left'
    },
    docDesc: {
        fontSize: ScaleFont(12),
        color: "#54595E",
        fontFamily: Fonts.PoppinsRegular,
        // width:"50%",
        width:ScaleFont(250),
         textAlign:'left',
    },

    // Got It Button
    gotItButton: {
        width: "100%",
        backgroundColor: "#0080FF",
        borderColor: "#0868cf",
        paddingVertical: ScaleFont(16),
        borderRadius: ScaleFont(10),
        marginTop: -ScaleFont(10),
        borderBottomWidth: ScaleFont(6),
        elevation: ScaleFont(3),
    },
    gotItText: {
        color: "#fff",
        textAlign: "center",
        fontSize: ScaleFont(14),
        fontFamily: Fonts.PoppinsMedium,
    },
});
