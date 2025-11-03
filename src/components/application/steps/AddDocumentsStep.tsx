import React, { useState } from "react";
import { ScrollView, Text, StyleSheet } from "react-native";
import UploadCard from "../applicationComponents/DocumentUploadCard";
import InfoNote from "../applicationComponents/DocumentInfoNote";
import { ScaleFont } from '../../../common/ScaleFonts';
import { Fonts } from '../../../common/Fonts';

interface AddDocumentsStepProps {
    fields: any[];
    screenIcon?: any;
    description?: string;
    onFileUploaded: (file: any) => void;
    onProgressUpdate: (count: number) => void;
    onShowToast?: (message: string, type: "success" | "error" | "info") => void;
}

const AddDocumentsStep: React.FC<AddDocumentsStepProps> = ({
    fields,
    screenIcon,
    onFileUploaded,
    onProgressUpdate,
    description,
    onShowToast
}) => {
    const [uploaded, setUploaded] = useState<Record<string, any>>({});


    const handleUploadComplete = async (id: any, file: any) => {
        const updated = { ...uploaded, [id]: file };
        setUploaded(updated);

        const requiredFields = fields.map(f => f.id); // count all fields
        const completedRequired = requiredFields.filter(rid => updated[rid]).length;

        console.log("✅ Required:", requiredFields);
        console.log("📦 Done:", completedRequired);

        // 🔥 Calculate partial progress (like AddPersonalDetailsStep)
        const progress = completedRequired === requiredFields.length ? requiredFields.length : 0;
        onProgressUpdate?.(progress);

        onFileUploaded?.({ id, file });
    };







    const handleFileRemoved = async (id: string | number) => {
        const updated = { ...uploaded };
        delete updated[id];
        setUploaded(updated);

        const requiredFields = fields.filter(f => f.required).map(f => f.id);
        const completedRequired = requiredFields.filter(rid => updated[rid]).length;

        const progress = completedRequired === requiredFields.length ? requiredFields.length : 0;

        console.log("❌ Removed:", id, "Progress:", progress);

        onProgressUpdate?.(progress);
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
                    onUploadComplete={(file) => handleUploadComplete(field.id, file, field.required)}
                    onFileRemoved={() => handleFileRemoved(field.id)}
                />
            ))}

            <Text style={styles.footerText}>File supported .png, .jpg & .pdf</Text>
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
