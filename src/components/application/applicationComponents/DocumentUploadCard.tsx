import React, { useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
    Alert,
} from "react-native";
import { pick } from "@react-native-documents/picker";
import { ScaleFont } from '../../../common/ScaleFonts';
import { Fonts } from '../../../common/Fonts';

interface UploadCardProps {
    title: string;
    subtitle: string;
    icon: any;
    required?: boolean;
    onUploadComplete?: (file: any) => void; // ✅ typed as optional function
    onFileRemoved?: () => void;    // ✅ typed as optional function
    id: string;
}

const DocumentUploadCard: React.FC<UploadCardProps> = ({
    title,
    subtitle,
    icon,
    required,
    onUploadComplete, // ✅ added
    onFileRemoved,    // ✅ added
}) => {
    const [file, setFile] = useState<{ name: string; uri: string } | null>(null);

    const handleUpload = async () => {
        try {
            const result = await pick({
                allowMultiSelection: false,
                type: ["image/*", "application/pdf"],
            });

            if (result && result[0]) {
                const selected = result[0];
                const uploadedFile = {
                    name: selected.name ?? "file",   // ✅ fallback string
                    uri: selected.uri,
                };
                setFile(uploadedFile);
                onUploadComplete?.({ id: title, file: uploadedFile });

            }
        } catch (err: any) {
            if (err?.message?.includes("cancelled")) {
                console.log("User cancelled picker");
            } else {
                console.error("Error picking file:", err);
                Alert.alert("Error", "Something went wrong while picking file.");
            }
        }
    };

    const handleRemove = () => {
        Alert.alert("Remove file", "Are you sure you want to remove this file?", [
            { text: "Cancel", style: "cancel" },
            {
                text: "Remove",
                style: "destructive",
                onPress: () => {
                    setFile(null);

                    // ✅ Notify parent that file is removed
                    onFileRemoved?.();
                },
            },
        ]);
    };


    // ✅ Uploaded view (matches your screenshot)
    if (file) {
        return (
            <View style={styles.uploadedCard}>
                {/* Left Section */}
                <View style={styles.leftSection}>
                    <Image
                        source={require("../../../assets/upload_icon.png")}
                        style={styles.uploadIcon}
                    />
                    <View style={{ flex: 1 }}>
                        <Text style={styles.successText}>{title} added successfully</Text>

                        <View style={styles.previewContainer}>
                            {file.uri ? (
                                <Image
                                    source={{ uri: file.uri }}
                                    style={styles.previewImage}
                                    resizeMode="cover"
                                />
                            ) : (
                                <View style={styles.previewPlaceholder} />
                            )}
                        </View>
                    </View>
                </View>

                {/* Remove Button */}
                <TouchableOpacity style={{ alignSelf: "flex-end" }} onPress={handleRemove}>
                    <Text style={styles.removeText}>Remove</Text>
                </TouchableOpacity>
            </View>
        );
    }

    // Default (before upload)
    return (
        <View style={styles.uploadCard}>
            {/* Left Section */}
            <View style={styles.cardLeft}>
                <Image source={icon} style={styles.icon} />
                <View style={styles.textContainer}>
                    <Text style={styles.cardTitle}>
                        {title}
                        {required && <Text style={styles.required}> *</Text>}
                    </Text>
                    <Text style={styles.cardSubtitle}>{subtitle}</Text>
                </View>
            </View>

            {/* Upload Button */}
            <TouchableOpacity style={styles.uploadButton} onPress={handleUpload}>
                <Text style={styles.uploadButtonText}>Upload</Text>
            </TouchableOpacity>
        </View>
    );
};

export default DocumentUploadCard;

const styles = StyleSheet.create({
    uploadCard: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        borderWidth: ScaleFont(1),
        borderColor: "#BDBFC1",
        borderStyle: "dashed",
        borderRadius: ScaleFont(10),
        paddingVertical: ScaleFont(15),
        paddingHorizontal: ScaleFont(15),
        marginBottom: ScaleFont(15),
        backgroundColor: "#FFFFFF",
    },
    cardLeft: {
        flexDirection: "row",
        alignItems: "flex-start",
        flex: 1,
    },
    icon: {
        width: ScaleFont(24),
        height: ScaleFont(24),
        resizeMode: "contain",
        marginRight: 10,
        // marginTop: 3,
    },
    textContainer: { flex: 1 },
    cardTitle: { 
        fontSize: 14, 
        color: "#00366B",
        fontFamily:Fonts.PoppinsMedium
    },
    cardSubtitle: { 
        fontSize: 12,
        color: "#707478",
        fontFamily: Fonts.PoppinsRegular,
         marginTop: 2 
        },
    required: { color: "#BB0F0C" },
    uploadButton: {
        backgroundColor: "#2979FF",
        borderRadius: 8,
        paddingVertical: 8,
        paddingHorizontal: 18,
        alignSelf: "flex-end",
        borderBottomWidth: ScaleFont(5),
        borderColor:"#0868cf"
    },
    uploadButtonText: { color: "#FFF", fontSize: 14, fontWeight: "600" },

    // ✅ Uploaded State Styles
    uploadedCard: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#C7CCD6",
        borderStyle: "dashed",
        borderRadius: 10,
        paddingVertical: 15,
        paddingHorizontal: 15,
        marginBottom: 15,
        backgroundColor: "#FFFFFF",
    },
    leftSection: { flexDirection: "row", alignItems: "flex-start", flex: 1 },
    uploadIcon: {
        width: 20,
        height: 20,
        tintColor: "#1976D2",
        marginRight: 8,
    },
    successText: {
        color: "#07A654",
        fontSize: 14,
        fontWeight: "600",
        marginBottom: 6,
    },
    previewContainer: { flexDirection: "row", alignItems: "center" },
    previewImage: {
        width: 45,
        height: 45,
        borderRadius: 6,
        backgroundColor: "#F3F4F6",
    },
    previewPlaceholder: {
        width: 45,
        height: 45,
        borderRadius: 6,
        backgroundColor: "#E5E7EB",
    },
    removeText: {
        color: "#E53935",
        fontSize: 14,
        fontWeight: "600",


    },
});
// function onUploadComplete() {
//     throw new Error("Function not implemented.");
// }

// function onFileRemoved() {
//     throw new Error("Function not implemented.");
// }

