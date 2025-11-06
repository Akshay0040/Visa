import React, { useState, useEffect } from 'react';
import { ScrollView, Text, StyleSheet, TextInput, View } from 'react-native';
import UploadCard from '../applicationComponents/DocumentUploadCard';
import InfoNote from '../applicationComponents/DocumentInfoNote';
import { ScaleFont } from '../../../common/ScaleFonts';
import { Fonts } from '../../../common/Fonts';

interface AddPersonalStepProps {
  fields: any[];
  initialValues?: any; // ✅ add
  onFieldUpdate: (id: string, value: string | null | any) => void; // ✅ Allow null and any type
  onProgressUpdate?: (completedFields: number) => void;
  description?: string;
  screenIcon?: any;
}


const AddPersonalDetailsStep: React.FC<AddPersonalStepProps> = ({
  fields,
  initialValues,   // ✅ add
  onFieldUpdate,
  onProgressUpdate,
  description,
  screenIcon,
}) => {

  // ✅ extract file fields
  const uploadItems = fields.filter(f => f.fieldType === 'file');

  // ✅ extract dynamic input field (email or phone)
  const inputField = fields.find(
    f => f.fieldType === 'email' || f.fieldType === 'phone',
  );

  const [uploadedItems, setUploadedItems] = useState<Record<string, { uri: string; name?: string; type?: string }>>(() => {
    if (initialValues?.personal) {
      const items: Record<string, { uri: string; name?: string; type?: string }> = {};
      Object.keys(initialValues.personal).forEach((key) => {
        if (key !== inputField?.id && initialValues.personal[key]) {
          const value = initialValues.personal[key];
          if (typeof value === 'string' && value.trim()) {
            // It's a URI string
            items[key] = {
              uri: value,
              name: key,
              type: value.includes('.pdf') ? 'pdf' : 'image'
            };
          } else if (value && typeof value === 'object' && value.uri) {
            // It's a file object
            items[key] = {
              uri: value.uri,
              name: value.name || key,
              type: value.type || (value.uri.includes('.pdf') ? 'pdf' : 'image')
            };
          }
        }
      });
      return items;
    }
    return {};
  });


  const [inputValue, setInputValue] = useState(
    initialValues?.personal?.[inputField?.id] || inputField?.defaultValue || ''
  );
  const [inputValid, setInputValid] = useState(!!inputField?.defaultValue);


  // ✅ Load files + progress from draft on first render
  useEffect(() => {
    if (initialValues?.personal) {
      const items: Record<string, { uri: string; name?: string; type?: string }> = {};
      Object.keys(initialValues.personal).forEach((key) => {
        if (key !== inputField?.id && initialValues.personal[key]) {
          const value = initialValues.personal[key];
          if (typeof value === 'string' && value.trim()) {
            items[key] = {
              uri: value,
              name: key,
              type: value.includes('.pdf') ? 'pdf' : 'image'
            };
          } else if (value && typeof value === 'object' && value.uri) {
            items[key] = {
              uri: value.uri,
              name: value.name || key,
              type: value.type || (value.uri.includes('.pdf') ? 'pdf' : 'image')
            };
          }
        }
      });

      setUploadedItems(items);

      const valid = validateInput(initialValues.personal[inputField?.id] || "");
      setInputValid(valid);
      updateProgress(Object.keys(items), valid);
    }

  }, []);

  useEffect(() => {
    const valid = validateInput(inputValue);
    setInputValid(valid);
    console.log('[PersonalStep] mount → initial', {
      inputField: inputField?.id,
      inputValue,
      inputValid: valid,
      uploadItems: uploadItems.map(u => u.id),
    });
    updateProgress(Object.keys(uploadedItems), valid);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ✅ Validate either email or phone
  const validateInput = (value: string) => {
    if (!inputField) return true;

    if (inputField.fieldType === 'email') {
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      console.log('[PersonalStep] validateEmail', { value, ok });
      return ok;
    }

    if (inputField.fieldType === 'phone') {
      const ok = /^[0-9]{7,14}$/.test(value);
      console.log('[PersonalStep] validatePhone', { value, ok });
      return ok;
    }

    return true;
  };

  const handleInputChange = (text: string) => {
    setInputValue(text);
    const valid = validateInput(text);
    setInputValid(valid);
    console.log('[PersonalStep] handleInputChange', {
      id: inputField?.id,
      text,
      valid,
    });
    if (inputField) onFieldUpdate(inputField.id, text); // ✅ send back to store
    updateProgress(Object.keys(uploadedItems), valid);
  };

  const handleUploadComplete = (id: string, uri: string, file?: any) => {
    const fileObj = file || { uri, name: id, type: uri.includes('.pdf') ? 'pdf' : 'image' };

    if (!uploadedItems[id]) {
      const updated = { ...uploadedItems, [id]: fileObj };
      setUploadedItems(updated);
      onFieldUpdate(id, fileObj); // ✅ Save in draft
      console.log('[PersonalStep] handleUploadComplete', { id, updated });
      updateProgress(Object.keys(updated), inputValid);
    } else {
      console.log('[PersonalStep] handleUploadComplete (already present)', {
        id,
      });
    }
  };

  const handleFileRemoved = (id: string) => {
    const updated = { ...uploadedItems };
    delete updated[id];
    setUploadedItems(updated);
    onFieldUpdate(id, null);
    console.log('[PersonalStep] handleFileRemoved', { id, updated });
    updateProgress(Object.keys(updated), inputValid);
  };

  // IMPORTANT: parent expects **completed count**, not percentage
  const updateProgress = (uploads: string[], valid: boolean) => {
    // ✅ Safety check: ensure uploads is an array
    if (!Array.isArray(uploads)) {
      console.warn('[PersonalStep] updateProgress: uploads is not an array', uploads);
      uploads = [];
    }

    const requiredUploads = uploadItems.filter(f => f.required).length;
    const uploadsDone = uploads.filter(id =>
      uploadItems.find(f => f.id === id && f.required),
    ).length;

    const totalRequired = requiredUploads + 1; // +1 email/phone
    let completed = uploadsDone;
    if (valid) completed += 1;

    const percent = Math.round((completed / totalRequired) * 100);

    console.log('[PersonalStep] progress', {
      completed,
      totalRequired,
      percent,
    });

    onProgressUpdate?.(percent);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <InfoNote
        text={description || "Your details are secure and will only be used for your visa application."}
        icon={screenIcon || require('../../../assets/trust_icon.png')}
        iconSize={20}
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
              inputField.fieldType === 'email' ? 'email-address' : 'phone-pad'
            }
          />
          {!inputValid && inputValue.length > 0 && (
            <Text style={styles.errorText}>
              {inputField.fieldType === 'email'
                ? 'Enter a valid email'
                : 'Enter valid phone number'}
            </Text>
          )}
        </View>
      )}

      {/* ✅ Upload List */}
      {uploadItems.map(item => (
        <UploadCard
          key={item.id}
          id={item.id}             // ✅ make sure this exists
          title={item.label}
          subtitle={`Upload your ${item.label}`}
          icon={item.icon}
          required={item.required}
          existingFile={uploadedItems[item.id]} // ✅ Pass existing file for edit mode
          onUploadComplete={(uri, file) => handleUploadComplete(item.id, uri, file)}
          onFileRemoved={() => handleFileRemoved(item.id)}
        />

      ))}

      {/* <Text style={styles.footerText}>Supports .png, .jpg, .pdf</Text> */}
    </ScrollView>
  );
};

export default AddPersonalDetailsStep;

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: ScaleFont(30),
    backgroundColor: '#FFF',
  },
  fieldContainer: { marginBottom: ScaleFont(20) },
  label: {
    fontSize: ScaleFont(14),
    color: '#707478',
    marginBottom: ScaleFont(8),
    fontFamily: Fonts.PoppinsRegular,
  },
  input: {
    borderWidth: ScaleFont(2),
    borderColor: '#F2F2F8',
    borderRadius: ScaleFont(14),
    padding: ScaleFont(12),
    fontSize: ScaleFont(14),
    backgroundColor: '#FFFFFF',
    fontFamily: Fonts.PoppinsRegular,
    color: '#00366B',
  },
  errorText: { color: '#E53935', fontSize: 12, marginTop: 4 },
  footerText: {
    fontSize: ScaleFont(12),
    color: '#BDBFC1',
    textAlign: 'center',
    // marginTop: ScaleFont(4),
    fontFamily: Fonts.PoppinsMedium,
  },
});
