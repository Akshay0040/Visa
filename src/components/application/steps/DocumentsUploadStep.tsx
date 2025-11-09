import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  Platform,
  PermissionsAndroid,
  ScrollView,
} from 'react-native';
import * as DocumentPicker from '@react-native-documents/picker';
import { launchCamera, MediaType } from 'react-native-image-picker';
import { check, request, openSettings, PERMISSIONS, RESULTS } from 'react-native-permissions';
import { ScaleFont } from '../../../common/ScaleFonts';
import { Fonts } from '../../../common/Fonts';
import { FieldConfig } from '../../../data/dmockApplicationData';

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



  const requestCameraPermission = async (): Promise<boolean> => {
    try {
      if (Platform.OS === 'android') {
        const hasPermission = await PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.CAMERA
        );
        
        if (hasPermission) {
          return true;
        }

        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: 'Camera Permission',
            message: 'This app needs access to camera to scan documents',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } else {
        // iOS: Check current permission status first
        console.log("Permis","checkResult")
        const checkResult = await check(PERMISSIONS.IOS.CAMERA);
        
        
        if (checkResult === RESULTS.GRANTED || checkResult === RESULTS.LIMITED) {
          return true;
        }
        
        // If blocked, user needs to go to settings
        if (checkResult === RESULTS.BLOCKED) {
          return false;
        }
        
        // Request permission if not granted/blocked
        const result = await request(PERMISSIONS.IOS.CAMERA);
        return result === RESULTS.GRANTED || result === RESULTS.LIMITED;
      }
    } catch (error) {
      console.error('Error requesting camera permission:', error);
      return false;
    }
  };

  const requestPhotoLibraryPermission = async (): Promise<boolean> => {
    try {
      if (Platform.OS === 'android') {
        // Android handles this through document picker
        return true;
      } else {
        // iOS: Check current permission status first
        const checkResult = await check(PERMISSIONS.IOS.PHOTO_LIBRARY);
        
        if (checkResult === RESULTS.GRANTED || checkResult === RESULTS.LIMITED) {
          return true;
        }
        
        // If blocked, user needs to go to settings
        if (checkResult === RESULTS.BLOCKED) {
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
      
      // Note: Document picker on iOS doesn't require photo library permission
      // as it uses UIDocumentPickerViewController which handles permissions internally
      // However, we can optionally request it for better user experience
      
      const pickerOptions: any = {
        type: [DocumentPicker.types.images, DocumentPicker.types.pdf],
        allowMultiSelection: false,
      };
      
      // iOS-specific options
      if (Platform.OS === 'ios') {
        pickerOptions.copyTo = 'cachesDirectory'; // Copy file to cache directory for better access
      }
      
      const result = await DocumentPicker.pick(pickerOptions);

      console.log('Document picker result:', result);

      if (result && result.length > 0) {
        const file = result[0];
        console.log('Selected file:', file);
        
        const uploadedFile: UploadedFile = {
          fieldId,
          type: file.type?.includes('pdf') ? 'pdf' : 'image',
          name: file.name || 'document',
          uri: file.fileCopyUri || file.uri, // Use fileCopyUri on iOS if available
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
        
        onShowToast?.('Document uploaded successfully', 'success');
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
          'Permission Required',
          Platform.OS === 'ios' 
            ? 'Photo library permission is required. Please grant permission in Settings > MusafirVisa > Photos.'
            : 'Please grant storage permission in your device settings to select files.'
        );
        return;
      }
      
      // Generic error handling
      const errorMessage = error?.message || error?.toString() || 'Unknown error occurred';
      Alert.alert('Error', `Failed to select file: ${errorMessage}`);
    }
  };

  const handleScanWithCamera = async (fieldId: string) => {
    try {
      console.log('Starting camera process for field:', fieldId);
      
      const hasPermission = await requestCameraPermission();
      console.log('Camera permission granted:', hasPermission);
      
      if (!hasPermission) {
        Alert.alert(
          'Permission Required',
          'Camera permission is required to scan documents. Please grant camera permission in your device settings.',
          [
            {
              text: 'Cancel',
              style: 'cancel',
            },
            {
              text: 'Open Settings',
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
          
          let errorMsg = 'Failed to open camera';
          if (response.errorCode === 'camera_unavailable') {
            errorMsg = 'Camera is not available on this device';
          } else if (response.errorCode === 'permission') {
            errorMsg = 'Camera permission was denied. Please grant permission in Settings.';
          } else if (response.errorMessage) {
            errorMsg = response.errorMessage;
          }
          
          Alert.alert('Camera Error', errorMsg);
          return;
        }
        
        if (response.errorMessage) {
          console.error('Camera error:', response.errorMessage);
          Alert.alert('Camera Error', response.errorMessage);
          return;
        }

        if (response.assets && response.assets.length > 0) {
          const asset = response.assets[0];
          console.log('Camera asset:', asset);
          
          if (!asset.uri) {
            console.error('No URI returned from camera');
            Alert.alert('Error', 'Failed to capture image. Please try again.');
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
          
          onShowToast?.('Document scanned successfully', 'success');
        } else {
          console.log('No assets returned from camera');
          Alert.alert('Error', 'No image was captured. Please try again.');
        }
      });
    } catch (error: any) {
      console.error('Error launching camera:', error);
      const errorMessage = error?.message || error?.toString() || 'Unknown error occurred';
      Alert.alert('Error', `Failed to open camera: ${errorMessage}`);
    }
  };

  const handleRemoveFile = (fieldId: string, fieldLabel: string) => {
    Alert.alert(
      'Remove Document',
      `Are you sure you want to remove ${fieldLabel}?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Remove',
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
              source={require('../../../assets/passport.png')}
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
                Upload {field.label.toLowerCase()} for your visa application
              </Text>
              <Text style={styles.instructionText}>
                Make sure all details are clear before uploading.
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
                <Text style={styles.removeText}>Remove</Text>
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
                      source={require('../../../assets/upload_passport.png')}
                      style={styles.uploadIcon}
                    />
                  </View>
                  <Text style={styles.primaryButtonText}>Upload from device</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.secondaryButton}
                  onPress={() => handleScanWithCamera(field.id)}
                  activeOpacity={0.8}
                >
                  <View>
                    <Image
                      source={require('../../../assets/camera.png')}
                      style={styles.cameraIcon}
                    />
                  </View>
                  <Text style={styles.secondaryButtonText}>Scan with camera</Text>
                </TouchableOpacity>
              </View>
            </>
          )}

          {/* Supported File Types */}
          <Text style={styles.fileTypesText}>
            File supported .png, .jpg & .pdf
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
    borderColor: '#BDBFC1',
    borderStyle: 'dashed',
    borderRadius: ScaleFont(10),
    alignItems: 'center',
    backgroundColor: '#fafafa',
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
    color: '#00366B',
    marginBottom: ScaleFont(20),
    textAlign: 'center',
  },
  successTitle: {
    fontSize: ScaleFont(18),
    fontFamily: Fonts.PoppinsMedium,
    color: '#07A654',
    marginBottom: ScaleFont(20),
    textAlign: 'center',
  },
  required: {
    color: '#EF4444',
  },
  helperText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsRegular,
    color: '#00366B',
    textAlign: 'center',
    marginBottom: ScaleFont(20),
    lineHeight: ScaleFont(20),
  },
  instructionText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsRegular,
    color: '#707478',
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
    backgroundColor: '#0080FF',
    paddingVertical: ScaleFont(12),
    paddingHorizontal: ScaleFont(20),
    borderRadius: ScaleFont(6),
    marginBottom: ScaleFont(12),
    borderStartEndRadius: ScaleFont(10),
    borderEndEndRadius: ScaleFont(10),
    borderBottomWidth: ScaleFont(6),
    borderBottomColor: '#0868cfff',
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: ScaleFont(12),
    paddingHorizontal: ScaleFont(20),
    borderRadius: ScaleFont(6),
    borderWidth: ScaleFont(1),
    borderColor: '#BDBFC1',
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
    color: '#FFFFFF',
  },
  secondaryButtonText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
    color: '#00366B',
  },
  fileTypesText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
    color: '#BDBFC1',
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
    backgroundColor: '#F5F5F5',
  },
  pdfPreview: {
    width: ScaleFont(200),
    height: ScaleFont(120),
    backgroundColor: '#F5F5F5',
    borderRadius: ScaleFont(8),
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: ScaleFont(1),
    borderColor: '#E0E0E0',
    borderStyle: 'dashed',
  },
  pdfIcon: {
    fontSize: ScaleFont(32),
    marginBottom: ScaleFont(8),
  },
  pdfFileName: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
    color: '#374151',
    textAlign: 'center',
  },
  removeButton: {
    marginBottom: ScaleFont(16),
  },
  removeText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: '#EF4444',
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
});