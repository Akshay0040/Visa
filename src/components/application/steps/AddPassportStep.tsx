import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { ScaleFont } from '../../../common/ScaleFonts';
import { Fonts } from '../../../common/Fonts';

interface AddPassportStepProps {
  onFileUploaded: (file: any) => void;
  onProgressUpdate: (completedFields: number) => void;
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
}) => {
  const [isFileUploaded, setIsFileUploaded] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null);

  const handleUploadFromDevice = () => {
    // Simulate file upload - in real implementation, this would open file picker
    const mockFile: UploadedFile = {
      type: 'image',
      name: 'passport.jpg',
      uri: 'https://via.placeholder.com/300x200/1976D2/FFFFFF?text=Passport+Image',
      size: 1024000,
    };

    setIsFileUploaded(true);
    setUploadedFile(mockFile);
    onFileUploaded(mockFile);
    onProgressUpdate(1); // Binary step - 1 field completed (passport uploaded)
  };

  const handleScanWithCamera = () => {
    // Simulate camera scan - in real implementation, this would open camera
    const mockFile: UploadedFile = {
      type: 'image',
      name: 'passport_scan.jpg',
      uri: 'https://via.placeholder.com/300x200/1976D2/FFFFFF?text=Camera+Scan',
      size: 2048000,
    };

    setIsFileUploaded(true);
    setUploadedFile(mockFile);
    onFileUploaded(mockFile);
    onProgressUpdate(1); // Binary step - 1 field completed (passport scanned)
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
        {!isFileUploaded ? <Text style={styles.title}>Add passport</Text> : <Text style={styles.sucessTitle}>Passport added successfuly</Text>}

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
