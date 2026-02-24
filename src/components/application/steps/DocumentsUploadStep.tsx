import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  Platform,
  ScrollView,
} from 'react-native';
import * as DocumentPicker from '@react-native-documents/picker';
import { launchCamera, MediaType } from 'react-native-image-picker';
import { check, request, openSettings, PERMISSIONS, RESULTS } from 'react-native-permissions';
import { ScaleFont } from '../../../common/ScaleFonts';
import { Fonts } from '../../../common/Fonts';
import { FieldConfig } from '../../../data/mockApplicationData';
import { requestStoragePermission, requestCameraPermission } from '../../../utils/permissions';
import { useTranslation } from 'react-i18next';
import { Images } from '../../../assets/images';
import { AppColors } from '../../../common/Colors';

interface DocumentsUploadStepProps {
  fields: FieldConfig[];
  initialValues?: any;  // ✅ add this
  onFileUploaded: (file: any) => void;
  onProgressUpdate: (completedFields: number) => void;
  onFieldChange?: (fieldId: string, value: any) => void; // ✅ new callback
  onShowToast?: (message: string, type: 'success' | 'error' | 'info') => void;
}


interface UploadedFile {
  fieldId: string;
  type: 'image' | 'pdf';
  name: string;
  uri: string;
  size?: number;
}

const DocumentsUploadStep: React.FC<DocumentsUploadStepProps> = ({
  fields,
  initialValues,   // ✅ add this
  onFileUploaded,
  onProgressUpdate,
  onFieldChange,   // ✅ add this
  onShowToast,
}) => {
  const { t } = useTranslation();
  const [uploadedFiles, setUploadedFiles] = useState<Map<string, UploadedFile>>(new Map());

  // ✅ Load initialValues on edit mode
  React.useEffect(() => {
    if (initialValues?.documents) {
      const map = new Map<string, UploadedFile>();

      Object.keys(initialValues.documents).forEach((key) => {
        const uri = initialValues.documents[key];

        if (uri) {
          map.set(key, {
            fieldId: key,
            uri,
            name: key + ".jpg", // fallback name
            type: uri.toLowerCase().endsWith(".pdf") ? "pdf" : "image",
          });
        }
      });

      setUploadedFiles(map);

      // ✅ update progress correctly
      onProgressUpdate(map.size);
    }
  }, [initialValues]);



  const requestPhotoLibraryPermission = async (): Promise<boolean> => {
    try {
      if (Platform.OS === 'android') {
        // Request storage/media permission for Android
        return await requestStoragePermission();
      } else {
        // iOS: Check current permission status first
        const checkResult = await check(PERMISSIONS.IOS.PHOTO_LIBRARY);
        
        if (checkResult === RESULTS.GRANTED || checkResult === RESULTS.LIMITED) {
          return true;
        }
        
        // If blocked, user needs to go to settings
        if (checkResult === RESULTS.BLOCKED) {
          Alert.alert(
            t('permission_required'),
            t('photo_library_permission_required'),
            [
              { text: t('cancel'), style: 'cancel' },
              {
                text: t('open_settings'),
                onPress: () => openSettings(),
              },
            ]
          );
          return false;
        }
        
        // Request permission if not granted/blocked
        const result = await request(PERMISSIONS.IOS.PHOTO_LIBRARY);
        return result === RESULTS.GRANTED || result === RESULTS.LIMITED;
      }
    } catch (error) {
      console.error('Error requesting photo library permission:', error);
      return false;
    }
  };

  const handleUploadFromDevice = async (fieldId: string) => {
    try {
      console.log('Starting file upload process for field:', fieldId);
      
      // Request storage/media permission before accessing files (Android only)
      // Note: On iOS, document picker handles permissions internally via UIDocumentPickerViewController
      // Requesting photo library permission before opening picker can interfere with file selection
      if (Platform.OS === 'android') {
        const hasPermission = await requestStoragePermission();
        if (!hasPermission) {
          Alert.alert(
            t('permission_required'),
            t('storage_permission_required'),
            [
              { text: t('cancel'), style: 'cancel' },
              {
                text: t('open_settings'),
                onPress: () => openSettings(),
              },
            ]
          );
          return;
        }
      }
      
      // Use the same approach as AddPassportStep which works on iOS
      const result = await DocumentPicker.pick({
        type: [DocumentPicker.types.images, DocumentPicker.types.pdf],
        allowMultiSelection: false,
      });

      console.log('Document picker result:', result);

      if (result && result.length > 0) {
        const file = result[0];
        console.log('Selected file:', file);
        
        const uploadedFile: UploadedFile = {
          fieldId,
          type: file.type?.includes('pdf') ? 'pdf' : 'image',
          name: file.name || 'document',
          uri: file.uri,
          size: file.size || undefined,
        };

        const newFiles = new Map(uploadedFiles);
        newFiles.set(fieldId, uploadedFile);
        setUploadedFiles(newFiles);
        onFileUploaded(uploadedFile);

        // ✅ store into draft
        onFieldChange?.("documents", {
          ...(initialValues?.documents || {}),
          [fieldId]: uploadedFile.uri
        });

        // update progress - use newFiles.size instead of uploadedFiles.size + 1
        onProgressUpdate(newFiles.size);
        
        onShowToast?.(t('document_uploaded_successfully'), 'success');
      }
    } catch (error: any) {
      console.error('Error picking document:', error);
      
      // Handle cancellation
      if (error?.code === 'DOCUMENT_PICKER_CANCELED' || error?.message === 'User canceled document picker') {
        console.log('User cancelled document picker');
        return;
      }
      
      // Handle permission errors
      if (error?.message?.toLowerCase().includes('permission') || 
          error?.code === 'E_PERMISSION_MISSING' ||
          error?.code === 'E_DOCUMENT_PICKER_PERMISSION') {
        Alert.alert(
          t('permission_required'),
          Platform.OS === 'ios' 
            ? t('photo_library_permission_required')
            : t('storage_permission_required'),
          [
            { text: t('cancel'), style: 'cancel' },
            {
              text: t('open_settings'),
              onPress: () => openSettings(),
            },
          ]
        );
        return;
      }
      
      // Generic error handling
      const errorMessage = error?.message || error?.toString() || t('unknown_error_occurred');
      Alert.alert(t('error'), t('failed_to_select_file', { errorMessage }));
    }
  };

  const handleScanWithCamera = async (fieldId: string) => {
    try {
      console.log('Starting camera process for field:', fieldId);
      
      const hasPermission = await requestCameraPermission();
      console.log('Camera permission granted:', hasPermission);
      
      if (!hasPermission) {
        Alert.alert(
          t('permission_required'),
          t('camera_permission_required_scan'),
          [
            {
              text: t('cancel'),
              style: 'cancel',
            },
            {
              text: t('open_settings'),
              onPress: async () => {
                try {
                  await openSettings();
                } catch (error) {
                  console.error('Error opening settings:', error);
                }
              },
            },
          ]
        );
        return;
      }

      const options = {
        mediaType: 'photo' as MediaType,
        quality: 0.8 as const,
        includeBase64: false,
        saveToPhotos: false, // Don't save to photos library
        presentationStyle: 'fullScreen' as const, // iOS: Use full screen presentation
      };

      console.log('Launching camera with options:', options);

      launchCamera(options, (response) => {
        console.log('Camera response:', response);
        
        if (response.didCancel) {
          console.log('User cancelled camera');
          return;
        }
        
        if (response.errorCode) {
          console.error('Camera error code:', response.errorCode);
          console.error('Camera error message:', response.errorMessage);
          
          let errorMsg = t('failed_to_open_camera', { errorMessage: '' });
          if (response.errorCode === 'camera_unavailable') {
            errorMsg = t('camera_not_available');
          } else if (response.errorCode === 'permission') {
            errorMsg = t('camera_permission_denied');
          } else if (response.errorMessage) {
            errorMsg = response.errorMessage;
          }
          
          Alert.alert(t('camera_error'), errorMsg);
          return;
        }
        
        if (response.errorMessage) {
          console.error('Camera error:', response.errorMessage);
          Alert.alert(t('camera_error'), response.errorMessage);
          return;
        }

        if (response.assets && response.assets.length > 0) {
          const asset = response.assets[0];
          console.log('Camera asset:', asset);
          
          if (!asset.uri) {
            console.error('No URI returned from camera');
            Alert.alert(t('error'), t('failed_to_capture_image'));
            return;
          }
          
          const uploadedFile: UploadedFile = {
            fieldId,
            type: 'image',
            name: asset.fileName || asset.uri.split('/').pop() || 'document_scan.jpg',
            uri: asset.uri,
            size: asset.fileSize,
          };

          const newFiles = new Map(uploadedFiles);
          newFiles.set(fieldId, uploadedFile);
          setUploadedFiles(newFiles);
          onFileUploaded(uploadedFile);
          
          // ✅ store into draft
          onFieldChange?.("documents", {
            ...(initialValues?.documents || {}),
            [fieldId]: uploadedFile.uri
          });

          // Update progress - use newFiles.size instead of uploadedFiles.size + 1
          onProgressUpdate(newFiles.size);
          
          onShowToast?.(t('document_uploaded_successfully'), 'success');
        } else {
          console.log('No assets returned from camera');
          Alert.alert(t('error'), t('no_image_captured'));
        }
      });
    } catch (error: any) {
      console.error('Error launching camera:', error);
      const errorMessage = error?.message || error?.toString() || t('unknown_error_occurred');
      Alert.alert(t('error'), t('failed_to_open_camera', { errorMessage }));
    }
  };

  const handleRemoveFile = (fieldId: string, fieldLabel: string) => {
    Alert.alert(
      t('remove_file'),
      t('confirm_remove_file'),
      [
        {
          text: t('cancel'),
          style: 'cancel',
        },
        {
          text: t('remove_file'),
          style: 'destructive',
          onPress: () => {
            const newFiles = new Map(uploadedFiles);
            newFiles.delete(fieldId);
            setUploadedFiles(newFiles);

            // ✅ remove from draft
            onFieldChange?.("documents", {
              [fieldId]: null
            });

            onProgressUpdate(newFiles.size);
          },
        },
      ],
    );
  };

  const renderDocumentField = (field: FieldConfig) => {
    const uploadedFile = uploadedFiles.get(field.id);
    const isFileUploaded = !!uploadedFile;

    return (
      <View key={field.id} style={styles.documentContainer}>
        <View style={styles.uploadContainer}>
          {/* Document Icon */}
          <View style={styles.iconContainer}>
            <Image
              source={Images.passportIcon}
              style={styles.documentImg}
            />
          </View>

          {/* Title */}
          <Text style={isFileUploaded ? styles.successTitle : styles.title}>
            {field.label}
            {field.required && <Text style={styles.required}> *</Text>}
          </Text>

          {/* Helper Text */}
          {!isFileUploaded && (
            <>
              <Text style={styles.helperText}>
                {t('upload_for_visa_application', { fieldLabel: field.label.toLowerCase() })}
              </Text>
              <Text style={styles.instructionText}>
                {t('make_sure_details_clear')}
              </Text>
            </>
          )}

          {isFileUploaded && (
            <>
              {/* File Preview */}
              <View style={styles.filePreviewContainer}>
                {uploadedFile?.type === 'image' ? (
                  <Image
                    source={{ uri: uploadedFile.uri }}
                    style={styles.imagePreview}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={styles.pdfPreview}>
                    <Text style={styles.pdfIcon}>📄</Text>
                    <Text style={styles.pdfFileName}>{uploadedFile?.name}</Text>
                  </View>
                )}
              </View>

              {/* Remove Link */}
              <TouchableOpacity
                onPress={() => handleRemoveFile(field.id, field.label)}
                style={styles.removeButton}
              >
                <Text style={styles.removeText}>{t('remove')}</Text>
              </TouchableOpacity>
            </>
          )}

          {!isFileUploaded && (
            <>
              {/* Action Buttons */}
              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={styles.primaryButton}
                  onPress={() => handleUploadFromDevice(field.id)}
                  activeOpacity={0.8}
                >
                  <View>
                    <Image
                      source={Images.uploadPassportIcon}
                      style={styles.uploadIcon}
                    />
                  </View>
                  <Text style={styles.primaryButtonText}>{t('upload_from_device')}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.secondaryButton}
                  onPress={() => handleScanWithCamera(field.id)}
                  activeOpacity={0.8}
                >
                  <View>
                    <Image
                      source={Images.cameraIcon}
                      style={styles.cameraIcon}
                    />
                  </View>
                  <Text style={styles.secondaryButtonText}>{t('scan_with_camera')}</Text>
                </TouchableOpacity>
              </View>
            </>
          )}

          {/* Supported File Types */}
          <Text style={styles.fileTypesText}>
            {t('file_supported_png_jpg_pdf')}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <ScrollView 
      style={styles.scrollContainer}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {fields.map(field => renderDocumentField(field))}
    </ScrollView>
  );
};

export default DocumentsUploadStep;

const styles = StyleSheet.create({
  scrollContainer: {
    flex: 1,
  },
  container: {
    alignItems: 'center',
    paddingHorizontal: ScaleFont(30),
    paddingBottom: ScaleFont(20),
  },
  documentContainer: {
    width: '100%',
    marginBottom: ScaleFont(20),
  },
  uploadContainer: {
    paddingVertical: ScaleFont(60),
    paddingHorizontal: ScaleFont(50),
    borderWidth: ScaleFont(1),
    borderColor: AppColors.blue_012,
    borderStyle: 'dashed',
    borderRadius: ScaleFont(10),
    alignItems: 'center',
    backgroundColor: AppColors.white_014,
  },
  iconContainer: {
    marginBottom: ScaleFont(10),
  },
  documentImg: {
    width: ScaleFont(60),
    height: ScaleFont(80),
    resizeMode: 'contain',
  },
  title: {
    fontSize: ScaleFont(18),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.blue_003,
    marginBottom: ScaleFont(20),
    textAlign: 'center',
  },
  successTitle: {
    fontSize: ScaleFont(18),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.green_002,
    marginBottom: ScaleFont(20),
    textAlign: 'center',
  },
  required: {
    color: AppColors.red_005,
  },
  helperText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.blue_003,
    textAlign: 'center',
    marginBottom: ScaleFont(20),
    lineHeight: ScaleFont(20),
  },
  instructionText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.white_004,
    textAlign: 'center',
    marginBottom: ScaleFont(20),
    lineHeight: ScaleFont(20),
  },
  buttonContainer: {
    width: '100%',
    marginBottom: ScaleFont(16),
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.blue_015,
    paddingVertical: ScaleFont(12),
    paddingHorizontal: ScaleFont(20),
    borderRadius: ScaleFont(6),
    marginBottom: ScaleFont(12),
    borderStartEndRadius: ScaleFont(10),
    borderEndEndRadius: ScaleFont(10),
    borderBottomWidth: ScaleFont(6),
    borderBottomColor: AppColors.blue_010,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.white,
    paddingVertical: ScaleFont(12),
    paddingHorizontal: ScaleFont(20),
    borderRadius: ScaleFont(6),
    borderWidth: ScaleFont(1),
    borderColor: AppColors.blue_012,
    borderStartEndRadius: ScaleFont(10),
    borderEndEndRadius: ScaleFont(10),
    borderBottomWidth: ScaleFont(6),
  },
  uploadIcon: {
    width: ScaleFont(20),
    height: ScaleFont(20),
    resizeMode: 'contain',
    marginRight: ScaleFont(8),
  },
  cameraIcon: {
    width: ScaleFont(25),
    height: ScaleFont(20),
    resizeMode: 'cover',
    marginRight: ScaleFont(8),
  },
  primaryButtonText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.white,
  },
  secondaryButtonText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.blue_003,
  },
  fileTypesText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.blue_012,
    textAlign: 'center',
  },
  filePreviewContainer: {
    width: '100%',
    alignItems: 'center',
    marginBottom: ScaleFont(16),
  },
  imagePreview: {
    width: ScaleFont(200),
    height: ScaleFont(120),
    borderRadius: ScaleFont(8),
    backgroundColor: AppColors.white_012,
  },
  pdfPreview: {
    width: ScaleFont(200),
    height: ScaleFont(120),
    backgroundColor: AppColors.white_012,
    borderRadius: ScaleFont(8),
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: ScaleFont(1),
    borderColor: AppColors.white_001,
    borderStyle: 'dashed',
  },
  pdfIcon: {
    fontSize: ScaleFont(32),
    marginBottom: ScaleFont(8),
  },
  pdfFileName: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.black_019,
    textAlign: 'center',
  },
  removeButton: {
    marginBottom: ScaleFont(16),
  },
  removeText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.red_005,
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
});