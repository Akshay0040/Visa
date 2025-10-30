import React, { useState, useEffect } from "react";
import {
    ScrollView,
    Text,
    StyleSheet,
    TextInput,
    View,
} from "react-native";
import UploadCard from "../applicationComponents/DocumentUploadCard";
import InfoNote from "../applicationComponents/DocumentInfoNote";

interface AddPersonalStepProps {
    fields: any[];
    onFieldUpdate: (id: string, value: string) => void;
    onProgressUpdate?: (completedFields: number) => void; // <-- PARENT expects *count*, not percent
}

const AddPersonalDetailsStep: React.FC<AddPersonalStepProps> = ({
    fields,
    onFieldUpdate,
    onProgressUpdate
}) => {

    // ✅ extract file fields
    const uploadItems = fields.filter(f => f.fieldType === "file");

    // ✅ extract dynamic input field (email or phone)
    const inputField = fields.find(
        f => f.fieldType === "email" || f.fieldType === "phone"
    );

    const [uploadedItems, setUploadedItems] = useState<string[]>([]);
    const [inputValue, setInputValue] = useState(inputField?.defaultValue || "");
    const [inputValid, setInputValid] = useState(!!inputField?.defaultValue);

    useEffect(() => {
        const valid = validateInput(inputValue);
        setInputValid(valid);
        console.log("[PersonalStep] mount → initial", {
            inputField: inputField?.id,
            inputValue,
            inputValid: valid,
            uploadItems: uploadItems.map(u => u.id),
        });
        updateProgress(uploadedItems, valid);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // ✅ Validate either email or phone
    const validateInput = (value: string) => {
        if (!inputField) return true;

        if (inputField.fieldType === "email") {
            const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
            console.log("[PersonalStep] validateEmail", { value, ok });
            return ok;
        }

        if (inputField.fieldType === "phone") {
            const ok = /^[0-9]{7,14}$/.test(value);
            console.log("[PersonalStep] validatePhone", { value, ok });
            return ok;
        }

        return true;
    };

    const handleInputChange = (text: string) => {
        setInputValue(text);
        const valid = validateInput(text);
        setInputValid(valid);
        console.log("[PersonalStep] handleInputChange", { id: inputField?.id, text, valid });
        if (inputField) onFieldUpdate(inputField.id, text); // ✅ send back to store
        updateProgress(uploadedItems, valid);
    };

    const handleUploadComplete = (id: string) => {
        if (!uploadedItems.includes(id)) {
            const updated = [...uploadedItems, id];
            setUploadedItems(updated);
            console.log("[PersonalStep] handleUploadComplete", { id, updated });
            updateProgress(updated, inputValid);
        } else {
            console.log("[PersonalStep] handleUploadComplete (already present)", { id });
        }
    };

    const handleFileRemoved = (id: string) => {
        const updated = uploadedItems.filter(item => item !== id);
        setUploadedItems(updated);
        console.log("[PersonalStep] handleFileRemoved", { id, updated });
        updateProgress(updated, inputValid);
    };

    // IMPORTANT: parent expects **completed count**, not percentage
    const updateProgress = (uploads: string[], valid: boolean) => {
        const requiredUploads = uploadItems.filter(f => f.required).length;
        const uploadsDone = uploads.filter(id =>
            uploadItems.find(f => f.id === id && f.required)
        ).length;

        const totalRequired = requiredUploads + 1; // +1 email/phone
        let completed = uploadsDone;
        if (valid) completed += 1;

        const percent = Math.round((completed / totalRequired) * 100);

        console.log("[PersonalStep] progress", { completed, totalRequired, percent });

        onProgressUpdate?.(percent);
    };


    return (
        <ScrollView contentContainerStyle={styles.container}>
            <InfoNote
                text="Provide details & upload personal verification docs."
                icon={require("../../../assets/doc_icon.png")}
            />

            {/* ✅ Dynamic Email/Phone Input */}
            {inputField && (
                <View style={styles.fieldContainer}>
                    <Text style={styles.label}>{inputField.label}</Text>
                    <TextInput
                        style={styles.input}
                        placeholder={`Enter your ${inputField.fieldType}`}
                        value={inputValue}
                        onChangeText={handleInputChange}
                        keyboardType={
                            inputField.fieldType === "email" ? "email-address" : "phone-pad"
                        }
                    />
                    {!inputValid && inputValue.length > 0 && (
                        <Text style={styles.errorText}>
                            {inputField.fieldType === "email"
                                ? "Enter a valid email"
                                : "Enter valid phone number"
                            }
                        </Text>
                    )}
                </View>
            )}

            {/* ✅ Upload List */}
            {uploadItems.map(item => (
                <UploadCard
                    key={item.id}
                    title={item.label}
                    subtitle={`Upload ${item.label}`}
                    icon={item.icon}
                    required={item.required}
                    onUploadComplete={() => handleUploadComplete(item.id)}
                    onFileRemoved={() => handleFileRemoved(item.id)}
                />
            ))}

            <Text style={styles.footerText}>Supports .png, .jpg, .pdf</Text>
        </ScrollView>
    );
};

export default AddPersonalDetailsStep;

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        paddingHorizontal: 20,
        paddingTop: 40,
        backgroundColor: "#FFF",
    },
    fieldContainer: { marginBottom: 20 },
    label: { fontSize: 14, fontWeight: "600", color: "#00366B", marginBottom: 8 },
    input: {
        borderWidth: 1,
        borderColor: "#C7CCD6",
        borderRadius: 8,
        padding: 12,
        fontSize: 14,
        backgroundColor: "#F9FAFB",
    },
    errorText: { color: "#E53935", fontSize: 12, marginTop: 4 },
    footerText: { fontSize: 12, color: "#999", textAlign: "center", marginTop: 15 },
});
