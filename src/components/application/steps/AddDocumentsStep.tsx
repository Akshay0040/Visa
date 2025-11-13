import React, { useEffect, useState } from "react";
import { ScrollView, Text, StyleSheet } from "react-native";
import UploadCard from "../applicationComponents/DocumentUploadCard";
import InfoNote from "../applicationComponents/DocumentInfoNote";
import { ScaleFont } from '../../../common/ScaleFonts';
import { Fonts } from '../../../common/Fonts';
import { useTranslation } from "react-i18next";

interface AddDocumentsStepProps {
    fields: any[];
    screenIcon?: any;
    description?: string;
    initialValues?: any;  // ✅ new
    onFileUploaded: (file: any) => void;
    onProgressUpdate: (count: number) => void;
    onShowToast?: (message: string, type: "success" | "error" | "info") => void;
    existingFile?: { uri: string; name: string };


    // ✅ required to store in draft
    onFieldChange?: (key: string, value: any) => Promise<void>;
    onUploadComplete?: () => void;
}

const AddDocumentsStep: React.FC<AddDocumentsStepProps> = ({
    fields,
    screenIcon,
    initialValues,
    onFileUploaded,
    onProgressUpdate,
    description,
    onShowToast,
    onFieldChange,
    existingFile,
    onUploadComplete
}) => {
    const { t } = useTranslation();
    const [uploaded, setUploaded] = useState<Record<string, any>>({});

    const handleUploadComplete = async (id: any, uri: string, file?: any) => {
        // ✅ DocumentUploadCard passes (uri, file) - so we need to handle both
        // If file is provided, use it; otherwise create file object from uri
        const fileObj = file || {
            uri: uri,
            name: id,
            type: uri.includes('.pdf') ? 'pdf' : 'image'
        };

        const updated = { ...uploaded, [id]: fileObj };
        setUploaded(updated);

        // ✅ Call onFileUploaded FIRST to update formData in parent (for progress calculation)
        // This immediately updates formData and triggers progress recalculation
        await onFileUploaded?.({ id, file: fileObj });

        // ✅ Then save in draft - use the updated state (which includes all files)
        // Wait a bit to ensure formData state has been updated before syncing
        // This ensures all uploaded files are included in the data passed to onFieldChange
        await new Promise<void>(resolve => setTimeout(() => resolve(), 0)); // Allow React to process state update
        await onFieldChange?.("documents", updated);

        // Progress will be calculated from formData automatically, so we don't need onProgressUpdate
        onShowToast?.(t("document_uploaded"), "success");
        onUploadComplete?.();
    };


    useEffect(() => {
        const docs = initialValues?.documents || {};
        const validDocs: any = {};

        // ✅ Check both uri and direct file object structure
        Object.keys(docs).forEach((key) => {
            const doc = docs[key];
            if (doc) {
                // Handle file object format: { uri, name, type }
                if (typeof doc === 'object' && doc.uri) {
                    validDocs[key] = {
                        uri: doc.uri,
                        name: doc.name || key,
                        type: doc.type || (doc.uri.includes('.pdf') ? 'pdf' : 'image')
                    };
                } else if (typeof doc === 'string' && doc.trim()) {
                    // If it's just a URI string
                    validDocs[key] = {
                        uri: doc,
                        name: key,
                        type: doc.includes('.pdf') ? 'pdf' : 'image'
                    };
                }
            }
        });

        setUploaded(validDocs);
        // Progress will be calculated from formData automatically when screen loads
        // No need to call onProgressUpdate here
    }, [initialValues]);




    const handleFileRemoved = async (id: string | number) => {
        const updated = { ...uploaded };
        delete updated[id];
        setUploaded(updated);

        // ✅ Call onFileUploaded with null to update formData (remove the field)
        onFileUploaded?.({ id: id.toString(), file: null });

        // ✅ Then update draft - use the updated state (which excludes the removed file)
        await onFieldChange?.("documents", updated);

        // Progress will be calculated from formData automatically
        onShowToast?.(t("document_removed"), "info");
    };


    return (
        <ScrollView contentContainerStyle={styles.container}>
            <InfoNote
                text={description || "Upload required documents for visa processing."}
                icon={screenIcon}
                iconSize={14}
            />

            {fields?.map((field) => (
                <UploadCard
                    key={field.id}
                    id={field.id}
                    title={field.label}
                    subtitle={field.subtitle}
                    required={field.required}
                    icon={field.icon}
                    successMessage={field.successMessage} 
                    // ✅ pass stored file when editing
                    existingFile={uploaded[field.id]}

                    onUploadComplete={(uri, file) => handleUploadComplete(field.id, uri, file)}
                    onFileRemoved={() => handleFileRemoved(field.id)}
                />
            ))}


            <Text style={styles.footerText}>{t("file_supported_png_jpg_pdf")}</Text>
        </ScrollView>
    );
};

export default AddDocumentsStep;

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        paddingHorizontal: ScaleFont(30),
        backgroundColor: "#FFFFFF",
    },
    footerText: {
        fontSize: ScaleFont(12),
        color: "#BDBFC1",
        textAlign: "center",
        marginTop: ScaleFont(4),
        fontFamily: Fonts.PoppinsMedium
    },
});
