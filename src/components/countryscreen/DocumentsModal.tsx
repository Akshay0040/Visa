import React, { useState } from "react";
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
import { AppColors } from "../../common/Colors";
import { Images } from "../../assets/images";

interface DocumentItem {
    id: string;
    name: string;
    desc: string;
    icon: any;
    fallbackIcon?: any;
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

    const DocumentIcon = ({ item }: { item: DocumentItem }) => {
        const [hasError, setHasError] = useState(false);
        return (
            <Image
                source={hasError ? item.fallbackIcon || Images.documentModalIcon : item.icon}
                style={styles.docIcon}
                onError={() => setHasError(true)}
            />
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
                        <View style={styles.sheet}>
                            {/* Floating Close Button */}
                            <View style={styles.closeWrapper}>
                                <TouchableOpacity style={styles.closeCircle} onPress={handleClose}>
                                    <Icon name="close" size={24} color={AppColors.black} />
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
                                        <DocumentIcon item={item} />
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
        backgroundColor: AppColors.black_059,
    },

    sheet: {
        backgroundColor: AppColors.white,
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
        backgroundColor: AppColors.white,
        width: ScaleFont(33.67),
        height: ScaleFont(33.67),
        borderRadius: ScaleFont(21),
        alignItems: "center",
        justifyContent: "center",
        shadowColor: AppColors.black,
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
        color: AppColors.blue_004,
        fontFamily: Fonts.PoppinsMedium,
    },
    resetText: {
        color: AppColors.blue_015,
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
        color: AppColors.blue_003,
        fontFamily: Fonts.PoppinsMedium,
         textAlign:'left'
    },
    docDesc: {
        fontSize: ScaleFont(12),
        color: AppColors.black_011,
        fontFamily: Fonts.PoppinsRegular,
        // width:"50%",
        width:ScaleFont(250),
         textAlign:'left',
    },

    // Got It Button
    gotItButton: {
        width: "100%",
        backgroundColor: AppColors.blue_015,
        borderColor: AppColors.blue_023,
        paddingVertical: ScaleFont(16),
        borderRadius: ScaleFont(10),
        marginTop: -ScaleFont(10),
        borderBottomWidth: ScaleFont(6),
        elevation: ScaleFont(3),
    },
    gotItText: {
        color: AppColors.white,
        textAlign: "center",
        fontSize: ScaleFont(14),
        fontFamily: Fonts.PoppinsMedium,
    },
});
