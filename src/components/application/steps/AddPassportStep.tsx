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
} from 'react-native';
import * as DocumentPicker from '@react-native-documents/picker';
import {
  launchCamera,
  MediaType,
} from 'react-native-image-picker';
import { request, PERMISSIONS, RESULTS } from 'react-native-permissions';
import { ScaleFont } from '../../../common/ScaleFonts';
import { Fonts } from '../../../common/Fonts';

interface AddPassportStepProps {
  onFileUploaded: (file: any) => void;
  onProgressUpdate: (completedFields: number) => void;
  onFieldChange?: (fieldId: string, value: any) => void; // ✅ Add this
  onShowToast?: (message: string, type: 'success' | 'error' | 'info') => void;
}

interface UploadedFile {
  type: 'image' | 'pdf';
  name: string;
  uri: string;
  size?: number;
}

const AddPassportStep: React.FC<AddPassportStepProps> = ({
  onFileUploaded,
  onProgressUpdate,
  onFieldChange,
  onShowToast,
}) => {
  const [isFileUploaded, setIsFileUploaded] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null);

  const requestCameraPermission = async (): Promise<boolean> => {
    try {
      if (Platform.OS === 'android') {
        // Check if permission is already granted
        const hasPermission = await PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.CAMERA,
        );

        if (hasPermission) {
          return true;
        }

        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: 'Camera Permission',
            message: 'This app needs access to camera to scan passport',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          },
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } else {
        const result = await request(PERMISSIONS.IOS.CAMERA);
        return result === RESULTS.GRANTED;
      }
    } catch (error) {
      console.error('Error requesting camera permission:', error);
      return false;
    }
  };

  const handleUploadFromDevice = async () => {
    try {
      console.log('Starting file upload process...');

      // For DocumentPicker, we don't actually need storage permission on Android 13+
      // Let's try without permission check first
      const result = await DocumentPicker.pick({
        type: [DocumentPicker.types.images, DocumentPicker.types.pdf],
        allowMultiSelection: false,
      });

      console.log('Document picker result:', result);

      if (result && result.length > 0) {
        const file = result[0];
        console.log('Selected file:', file);

        const uploadedFile: UploadedFile = {
          type: file.type?.includes('pdf') ? 'pdf' : 'image',
          name: file.name || 'passport',
          uri: file.uri,
          size: file.size || undefined,
        };

        setIsFileUploaded(true);
        setUploadedFile(uploadedFile);
        onFileUploaded(uploadedFile);
        // ✅ Tell parent that passport-file is completed
        onFieldChange?.('passport-file', uploadedFile);
        onProgressUpdate(1);
        onShowToast?.('Passport uploaded successfully', 'success');
      }
    } catch (error) {
      console.error('Error picking document:', error);

      // Check if user cancelled the picker
      if (
        error &&
        typeof error === 'object' &&
        'code' in error &&
        (error as any).code === 'DOCUMENT_PICKER_CANCELED'
      ) {
        console.log('User cancelled document picker');
        return;
      }

      // Check if it's a permission error
      if (error && typeof error === 'object' && 'message' in error) {
        const errorMessage = (error as any).message;
        if (errorMessage && errorMessage.includes('permission')) {
          Alert.alert(
            'Permission Required',
            'Please grant storage permission in your device settings to select files.',
          );
          return;
        }
      }

      Alert.alert('Error', `Failed to select file: ${error}`);
    }
  };

  const handleScanWithCamera = async () => {
    try {
      console.log('Starting camera process...');

      const hasPermission = await requestCameraPermission();
      console.log('Camera permission granted:', hasPermission);

      if (!hasPermission) {
        Alert.alert(
          'Permission Required',
          'Camera permission is required to scan passport. Please grant camera permission in your device settings.',
        );
        return;
      }

      const options = {
        mediaType: 'photo' as MediaType,
        quality: 0.8 as const,
        includeBase64: false,
      };

      console.log('Launching camera with options:', options);

      launchCamera(options, response => {
        console.log('Camera response:', response);

        if (response.didCancel) {
          console.log('User cancelled camera');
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

          const uploadedFile: UploadedFile = {
            type: 'image',
            name: asset.fileName || 'passport_scan.jpg',
            uri: asset.uri || '',
            size: asset.fileSize,
          };

          setIsFileUploaded(true);
          setUploadedFile(uploadedFile);
          onFileUploaded(uploadedFile);
          // ✅ Tell parent that passport-file is completed
          onFieldChange?.('passport-file', uploadedFile);
          onProgressUpdate(1);
          onShowToast?.('Passport scanned successfully', 'success');
        } else {
          console.log('No assets returned from camera');
        }
      });
    } catch (error) {
      console.error('Error launching camera:', error);
      Alert.alert('Error', `Failed to open camera: ${error}`);
    }
  };

  const handleRemoveFile = () => {
    Alert.alert(
      'Remove Passport',
      'Are you sure you want to remove the uploaded passport?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            setIsFileUploaded(false);
            setUploadedFile(null);
            onProgressUpdate(0); // Reset progress
            onFieldChange?.('passport-file', null); // ✅ reset field to incomplete
          },
        },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.uploadContainer}>
        {/* Passport Icon */}
        <View style={styles.iconContainer}>
          <Image
            source={require('../../../assets/passport.png')}
            style={styles.passportImg}
          />
        </View>

        {/* Title */}
        {!isFileUploaded ? (
          <Text style={styles.title}>Add passport</Text>
        ) : (
          <Text style={styles.sucessTitle}>Passport added successfuly</Text>
        )}

        {/* Helper Text */}
        <Text style={styles.helperText}>
          We'll auto-fill your details for faster completion.
        </Text>
        {!isFileUploaded && (
          <Text style={styles.instructionText}>
            Make sure all details are clear before uploading.
          </Text>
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
              onPress={handleRemoveFile}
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
                onPress={handleUploadFromDevice}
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
                onPress={handleScanWithCamera}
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

export default AddPassportStep;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: ScaleFont(30),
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
  passportImg: {
    width: ScaleFont(60),
    height: ScaleFont(80),
    resizeMode: 'contain',
  },
  yellowStripe: {
    width: ScaleFont(30),
    height: ScaleFont(3),
    backgroundColor: '#FFD700',
    borderRadius: ScaleFont(2),
  },
  title: {
    fontSize: ScaleFont(18),
    fontFamily: Fonts.PoppinsMedium,
    color: '#00366B',
    marginBottom: ScaleFont(20),
    textAlign: 'center',
  },
  sucessTitle: {
    fontSize: ScaleFont(18),
    fontFamily: Fonts.PoppinsMedium,
    color: '#07A654',
    marginBottom: ScaleFont(20),
    textAlign: 'center',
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
  // Success State Styles
  successIcon: {
    width: ScaleFont(80),
    height: ScaleFont(60),
    backgroundColor: '#4CAF50',
    borderRadius: ScaleFont(8),
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  successCheckmark: {
    width: ScaleFont(40),
    height: ScaleFont(40),
    backgroundColor: '#FFFFFF',
    borderRadius: ScaleFont(20),
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmarkText: {
    fontSize: ScaleFont(24),
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  successTitle: {
    fontSize: ScaleFont(20),
    fontFamily: Fonts.PoppinsBold,
    color: '#4CAF50',
    marginBottom: ScaleFont(8),
    textAlign: 'center',
  },
  successHelperText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: '#1976D2',
    textAlign: 'center',
    marginBottom: ScaleFont(4),
    lineHeight: ScaleFont(20),
  },
  successInstructionText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: '#9CA3AF',
    textAlign: 'center',
    marginBottom: ScaleFont(20),
    lineHeight: ScaleFont(16),
  },
  // File Preview Styles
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
  // Remove Button Styles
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
