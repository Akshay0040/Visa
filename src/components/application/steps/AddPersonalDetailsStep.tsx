import React, { useState, useEffect } from 'react';
import {
  ScrollView,
  Text,
  StyleSheet,
  TextInput,
  View,
  I18nManager,
} from 'react-native';
import UploadCard from '../applicationComponents/DocumentUploadCard';
import InfoNote from '../applicationComponents/DocumentInfoNote';
import { ScaleFont } from '../../../common/ScaleFonts';
import { Fonts } from '../../../common/Fonts';
import { useTranslation } from 'react-i18next';
import { Images } from '../../../assets/images';
import { AppColors } from '../../../common/Colors';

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
  initialValues, // ✅ add
  onFieldUpdate,
  onProgressUpdate,
  description,
  screenIcon,
}) => {
  const { t } = useTranslation();

  // ✅ extract file fields
  const uploadItems = fields.filter(f => f.fieldType === 'file');

  // ✅ extract dynamic input field (email or phone)
  const inputField = fields.find(
    f => f.fieldType === 'email' || f.fieldType === 'phone',
  );

  const [uploadedItems, setUploadedItems] = useState<
    Record<string, { uri: string; name?: string; type?: string }>
  >(() => {
    if (initialValues?.personal) {
      const items: Record<
        string,
        { uri: string; name?: string; type?: string }
      > = {};
      Object.keys(initialValues.personal).forEach(key => {
        if (key !== inputField?.id && initialValues.personal[key]) {
          const value = initialValues.personal[key];
          if (typeof value === 'string' && value.trim()) {
            // It's a URI string
            items[key] = {
              uri: value,
              name: key,
              type: value.includes('.pdf') ? 'pdf' : 'image',
            };
          } else if (value && typeof value === 'object' && value.uri) {
            // It's a file object
            items[key] = {
              uri: value.uri,
              name: value.name || key,
              type:
                value.type || (value.uri.includes('.pdf') ? 'pdf' : 'image'),
            };
          }
        }
      });
      return items;
    }
    return {};
  });

  const [inputValue, setInputValue] = useState(
    initialValues?.personal?.[inputField?.id] || inputField?.defaultValue || '',
  );
  const [inputValid, setInputValid] = useState(!!inputField?.defaultValue);

  // ✅ Load files + progress from draft on first render
  useEffect(() => {
    if (initialValues?.personal) {
      const items: Record<
        string,
        { uri: string; name?: string; type?: string }
      > = {};
      Object.keys(initialValues.personal).forEach(key => {
        if (key !== inputField?.id && initialValues.personal[key]) {
          const value = initialValues.personal[key];
          if (typeof value === 'string' && value.trim()) {
            items[key] = {
              uri: value,
              name: key,
              type: value.includes('.pdf') ? 'pdf' : 'image',
            };
          } else if (value && typeof value === 'object' && value.uri) {
            items[key] = {
              uri: value.uri,
              name: value.name || key,
              type:
                value.type || (value.uri.includes('.pdf') ? 'pdf' : 'image'),
            };
          }
        }
      });

      setUploadedItems(items);

      const valid = validateInput(initialValues.personal[inputField?.id] || '');
      setInputValid(valid);
      updateProgress(Object.keys(items), valid);
    }
  }, []);

  useEffect(() => {
    const valid = validateInput(inputValue);
    setInputValid(valid);
    updateProgress(Object.keys(uploadedItems), valid);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ✅ Validate either email or phone
  const validateInput = (value: string) => {
    if (!inputField) return true;

    if (inputField.fieldType === 'email') {
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      return ok;
    }

    if (inputField.fieldType === 'phone') {
      const ok = /^[0-9]{7,14}$/.test(value);
      return ok;
    }

    return true;
  };

  const handleInputChange = (text: string) => {
    setInputValue(text);
    const valid = validateInput(text);
    setInputValid(valid);

    if (inputField) onFieldUpdate(inputField.id, text); // ✅ send back to store
    updateProgress(Object.keys(uploadedItems), valid);
  };

  const handleUploadComplete = (id: string, uri: string, file?: any) => {
    const fileObj = file || {
      uri,
      name: id,
      type: uri.includes('.pdf') ? 'pdf' : 'image',
    };

    if (!uploadedItems[id]) {
      const updated = { ...uploadedItems, [id]: fileObj };
      setUploadedItems(updated);
      onFieldUpdate(id, fileObj); // ✅ Save in draft
      updateProgress(Object.keys(updated), inputValid);
    } else {
    }
  };

  const handleFileRemoved = (id: string) => {
    const updated = { ...uploadedItems };
    delete updated[id];
    setUploadedItems(updated);
    onFieldUpdate(id, null);
    updateProgress(Object.keys(updated), inputValid);
  };

  // IMPORTANT: parent expects **completed count**, not percentage
  const updateProgress = (uploads: string[], valid: boolean) => {
    // ✅ Safety check: ensure uploads is an array
    if (!Array.isArray(uploads)) {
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
    onProgressUpdate?.(percent);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <InfoNote
        text={description || t('personal_details_secure_message')}
        icon={screenIcon || Images.trustIcon}
        iconSize={20}
      />

      {/* ✅ Dynamic Email/Phone Input */}
      {inputField && (
        <View style={styles.fieldContainer}>
          <Text style={styles.label}>{inputField.label}</Text>
          <TextInput
            style={[
              styles.input,
              { textAlign: I18nManager.isRTL ? 'right' : 'left' },
            ]}
            placeholder={
              inputField.fieldType === 'email'
                ? t('enter_your_email_placeholder')
                : t('enter_your_phone_placeholder')
            }
            value={inputValue}
            onChangeText={handleInputChange}
            keyboardType={
              inputField.fieldType === 'email' ? 'email-address' : 'phone-pad'
            }
          />
          {!inputValid && inputValue.length > 0 && (
            <Text style={styles.errorText}>
              {inputField.fieldType === 'email'
                ? t('enter_valid_email_error')
                : t('enter_valid_phone_error')}
            </Text>
          )}
        </View>
      )}

      {/* ✅ Upload List */}
      {uploadItems.map(item => (
        <UploadCard
          key={item.id}
          id={item.id} // ✅ make sure this exists
          title={item.label}
          subtitle={t('upload_your_field', { fieldLabel: item.label })}
          icon={item.icon}
          required={item.required}
          successMessage={item.successMessage}
          existingFile={uploadedItems[item.id]} // ✅ Pass existing file for edit mode
          onUploadComplete={(uri, file) =>
            handleUploadComplete(item.id, uri, file)
          }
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
    backgroundColor: AppColors.white,
  },
  fieldContainer: { marginBottom: ScaleFont(20) },
  label: {
    fontSize: ScaleFont(14),
    color: AppColors.white_004,
    marginBottom: ScaleFont(8),
    fontFamily: Fonts.PoppinsRegular,
  },
  input: {
    borderWidth: ScaleFont(2),
    borderColor: AppColors.blue_007,
    borderRadius: ScaleFont(14),
    padding: ScaleFont(12),
    fontSize: ScaleFont(14),
    backgroundColor: AppColors.white,
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.blue_003,
  },
  errorText: { color: AppColors.red_006, fontSize: 12, marginTop: 4 },
  footerText: {
    fontSize: ScaleFont(12),
    color: AppColors.blue_012,
    textAlign: 'center',
    fontFamily: Fonts.PoppinsMedium,
  },
});
