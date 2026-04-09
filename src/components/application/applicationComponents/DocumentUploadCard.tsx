import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import * as DocumentPicker from '@react-native-documents/picker';
import { ScaleFont } from '../../../common/ScaleFonts';
import { Fonts } from '../../../common/Fonts';
import { useTranslation } from 'react-i18next';
import { Images } from '../../../assets/images';
import { openDocumentInExternalApp } from '../../../utils/misc';
import { AppColors } from '../../../common/Colors';

interface UploadCardProps {
  title: string;
  subtitle: string;
  icon: any;
  required?: boolean;
  onUploadComplete?: (uri: string, file: any) => void;
  onFileRemoved?: () => void;
  id: string; // <-- make sure you pass this from Personal Details step
  existingFile?: { uri: string; name?: string; type?: string } | null; // ✅ Add existingFile prop
  variant?: 'default' | 'documents';
  uploadLabel?: string;
  supportText?: string;
  maxSizeText?: string;
  requirementLabel?: string;
  requirementColor?: string;
  showRequirementInfo?: boolean;
  compact?: boolean;
  handleTitleClick?: () => void;
  onUploadPress?: (triggerUpload: () => void) => void;
  successMessage?: string;
}

const DocumentUploadCard: React.FC<UploadCardProps> = ({
  title,
  subtitle,
  icon,
  required,
  onUploadComplete, // ✅ added
  onFileRemoved, // ✅ added
  existingFile, // ✅ Add existingFile
  variant = 'default',
  uploadLabel,
  supportText,
  maxSizeText,
  requirementLabel,
  requirementColor,
  showRequirementInfo,
  compact,
  handleTitleClick,
  onUploadPress,
}) => {
  const { t } = useTranslation();
  const [file, setFile] = useState<{ name: string; uri: string; type?: string } | null>(
    existingFile ? {
      uri: existingFile.uri,
      name: existingFile.name || 'file',
      type: existingFile.type,
    } : null
  );

  // ✅ Sync when existingFile changes (for edit mode)
  // Only sync when existingFile is provided and different from current file
  React.useEffect(() => {
    if (existingFile && existingFile.uri) {
      setFile(prevFile => {
        // If we already have this exact file, don't update
        if (prevFile && prevFile.uri === existingFile.uri) {
          return prevFile;
        }
        // Update with existingFile data (for edit mode)
        return {
          uri: existingFile.uri,
          name: existingFile.name || 'file',
          type: existingFile.type || (existingFile.uri.includes('.pdf') ? 'pdf' : 'image'),
        };
      });
    }
    // Don't clear file when existingFile is null - let handleRemove handle that
    // This prevents clearing when file is being uploaded
  }, [existingFile]);

  const handleUpload = async () => {
    // console.log("##Docuemt","akhsdghasd")
    try {
      const result = await DocumentPicker.pick({
        allowMultiSelection: false,
        type: [DocumentPicker.types.images, DocumentPicker.types.pdf],
      });

      if (result && result[0]) {
        const selected = result[0];
        
        // ✅ Ensure we have a valid URI
        if (!selected.uri) {
          Alert.alert(t('error'), t('unable_to_get_file_uri'));
          return;
        }
        
        // ✅ Determine type from file extension or MIME type
        const isPdf = selected.type?.includes('pdf') || 
                      selected.name?.toLowerCase().endsWith('.pdf') ||
                      selected.uri?.toLowerCase().includes('.pdf');
        
        const uploadedFile = {
          name: selected.name ?? 'file',
          uri: selected.uri,
          type: isPdf ? 'pdf' : 'image'
        };

        setFile(uploadedFile);

        // ✅ send exact file info
        onUploadComplete?.(uploadedFile.uri, uploadedFile);

      }
    } catch (err: any) {
      if (err?.message?.includes('cancelled')) {
      } else {
        Alert.alert(t('error'), t('something_went_wrong'));
      }
    }
  };

  const handleUploadPress = () => {
    if (onUploadPress) {
      onUploadPress(handleUpload);
      return;
    }
    handleUpload();
  };

  const handleRemove = () => {
    Alert.alert(t('remove_file'), t('confirm_remove_file'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('remove_file'),
        style: 'destructive',
        onPress: () => {
          setFile(null);

          // ✅ Notify parent that file is removed
          onFileRemoved?.();
        },
      },
    ]);
  };

  const handleViewFile = async () => {
    if (!file?.uri) {
      return;
    }

    try {
      await openDocumentInExternalApp({
        filePath: file.uri,
        mimeType: file.type === 'pdf' ? 'application/pdf' : 'image/*',
        title: title,  
      });
    } catch (error) {
      Alert.alert(t('error'), t('something_went_wrong'));
    }
  };

  const renderDocumentHeader = () => (
    <View style={styles.documentHeader}>
      <View style={styles.documentHeaderLeft}>
        <Image source={icon} style={styles.documentIcon} />
        <Text style={styles.documentTitle}>{title}</Text>
        {required && <Text style={styles.required}>*</Text>}
      </View>
      <View style={styles.documentHeaderRight}>
        {!!requirementLabel && (
          <Text
            style={[
              styles.documentRequirement,
              requirementColor ? { color: requirementColor } : null,
            ]}
          >
            {requirementLabel}
          </Text>
        )}
        {showRequirementInfo && (
          <Image source={Images.infoIcon} style={styles.requirementInfoIcon} />
        )}
      </View>
    </View>
  );

  const renderFilePreview = (isCompact = false) => {
    if (!file) {
      return null;
    }

    return (
      <View style={isCompact ? styles.documentUploadedRowCompact : styles.documentUploadedRow}>
        <View style={styles.fileActionCompactRow}>
          <Text style={styles.fileActionName} numberOfLines={1}>
            {file.name || title || t('default_photo_file_name')}
          </Text>
          <View style={styles.fileActionButtons}>
            <TouchableOpacity
              style={styles.fileActionButton}
              onPress={handleViewFile}
            >
              <Image
                source={Images.icEye}
                style={styles.fileActionIcon}
                resizeMode="contain"
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.fileActionButton}
              onPress={handleUploadPress}
            >
              <Image
                source={Images.pencilIcon}
                style={styles.fileActionIcon}
                resizeMode="contain"
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.fileActionButton}
              onPress={handleRemove}
            >
              <Image
                source={Images.icDelete}
                style={styles.fileActionIcon}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    )
  }

  if (file && variant === 'documents' && compact) {
    return renderFilePreview(compact)
  }

  if (file && variant === 'documents') {
    return (
      <View style={styles.documentCard}>
        {renderDocumentHeader()}
        {renderFilePreview()}
        {(supportText || maxSizeText) && (
          <View style={styles.documentSupportRow}>
            {!!supportText && (
              <Text style={styles.documentSupportText}>{supportText}</Text>
            )}
            {!!maxSizeText && (
              <Text style={styles.documentSupportText}>{maxSizeText}</Text>
            )}
          </View>
        )}
      </View>
    );
  }

  if (variant === 'documents') {
    return (
      <View style={compact ? {} : styles.documentCard}>
        {!compact && renderDocumentHeader()}
        <View
          style={
            compact
              ? styles.documentUploadRowCompact
              : styles.documentUploadRow
            }
          >
            <TouchableOpacity onPress={handleTitleClick} activeOpacity={handleTitleClick ? 0 : 1}>
              <Text style={styles.documentUploadLabel}>
                {uploadLabel || title || t('upload')}
              </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.documentUploadIconWrapper}
            onPress={handleUploadPress}
          >
            <Image
              source={Images.icUploadWhiteOutline}
              style={styles.documentUploadIcon}
            />
          </TouchableOpacity>
        </View>
        {!compact && (supportText || maxSizeText) && (
          <View style={styles.documentSupportRow}>
            {!!supportText && (
              <Text style={styles.documentSupportText}>{supportText}</Text>
            )}
            {!!maxSizeText && (
              <Text style={styles.documentSupportText}>{maxSizeText}</Text>
            )}
          </View>
        )}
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
      <TouchableOpacity style={styles.uploadButton} onPress={handleUploadPress}>
        <Text style={styles.uploadButtonText}>{t("upload")}</Text>
      </TouchableOpacity>
    </View>
  );
};

export default DocumentUploadCard;

const styles = StyleSheet.create({
  uploadCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderWidth: ScaleFont(1),
    borderColor: AppColors.blue_012,
    borderStyle: 'dashed',
    borderRadius: ScaleFont(10),
    paddingVertical: ScaleFont(15),
    paddingHorizontal: ScaleFont(15),
    marginBottom: ScaleFont(15),
    backgroundColor: AppColors.white,
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
  },
  icon: {
    width: ScaleFont(24),
    height: ScaleFont(24),
    resizeMode: 'contain',
    marginRight: ScaleFont(10),
    // marginTop: 3,
  },
  textContainer: { flex: 1 },
  cardTitle: {
    fontSize: ScaleFont(14),
    color: AppColors.blue_003,
    fontFamily: Fonts.PoppinsMedium,
  },
  cardSubtitle: {
    fontSize: ScaleFont(12),
    color: AppColors.white_004,
    fontFamily: Fonts.PoppinsRegular,
    marginTop: ScaleFont(2),
  },
  required: { color: AppColors.red_002 },
  uploadButton: {
    backgroundColor: AppColors.blue_027,
    borderRadius: ScaleFont(8),
    paddingVertical: ScaleFont(8),
    paddingHorizontal: ScaleFont(18),
    alignSelf: 'flex-end',
    borderBottomWidth: ScaleFont(5),
    borderColor: AppColors.blue_023,
  },
  uploadButtonText: {
    color: AppColors.white,
    marginBottom: -ScaleFont(4),
    fontSize: ScaleFont(10),
    fontFamily: Fonts.PoppinsMedium,
  },

  // Uploaded State Styles
  uploadedCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: ScaleFont(1),
    borderColor: AppColors.white_011,
    borderStyle: 'dashed',
    borderRadius: ScaleFont(10),
    paddingVertical: ScaleFont(15),
    paddingHorizontal: ScaleFont(15),
    marginBottom: ScaleFont(15),
    backgroundColor: AppColors.white,
  },
  leftSection: { flexDirection: 'row', alignItems: 'flex-start', flex: 1 },
  uploadIcon: {
    width: ScaleFont(20),
    height: ScaleFont(20),
    tintColor: AppColors.blue_028,
    marginRight: ScaleFont(8),
  },
  successText: {
    color: AppColors.green_002,
    fontSize: ScaleFont(14),
    marginBottom: ScaleFont(6),
    fontFamily: Fonts.PoppinsMedium,
  },
  previewContainer: { flexDirection: 'row', alignItems: 'center' },
  previewImage: {
    width: ScaleFont(45),
    height: ScaleFont(45),
    borderRadius: ScaleFont(6),
    backgroundColor: AppColors.white_005,
  },
  previewPlaceholder: {
    width: ScaleFont(45),
    height: ScaleFont(45),
    borderRadius: ScaleFont(6),
    backgroundColor: AppColors.white_010,
  },
  removeText: {
    color: AppColors.red_002,
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
  },
  fileActionRow: {
    backgroundColor: AppColors.green_001,
    borderWidth: ScaleFont(1),
    borderColor: AppColors.green_005,
    borderRadius: ScaleFont(10),
    paddingHorizontal: ScaleFont(14),
    paddingVertical: ScaleFont(12),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: ScaleFont(15),
  },
  fileActionCompactRow: {
    backgroundColor: AppColors.green_001,
    borderWidth: ScaleFont(1),
    borderColor: AppColors.green_005,
    borderRadius: ScaleFont(10),
    paddingHorizontal: ScaleFont(14),
    paddingVertical: ScaleFont(12),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fileActionName: {
    flex: 1,
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.blue_003,
    marginRight: ScaleFont(8),
  },
  fileActionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(8),
  },
  fileActionButton: {
    width: ScaleFont(26),
    height: ScaleFont(26),
    borderRadius: ScaleFont(6),
    backgroundColor: AppColors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fileActionIcon: {
    width: ScaleFont(14),
    height: ScaleFont(14),
  },
  pdfPreview: {
    width: ScaleFont(45),
    height: ScaleFont(45),
    backgroundColor: AppColors.white_012,
    borderRadius: ScaleFont(6),
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: ScaleFont(1),
    borderColor: AppColors.white_001,
    borderStyle: 'dashed',
  },
  pdfIcon: {
    fontSize: ScaleFont(20),
    marginBottom: ScaleFont(2),
  },
  pdfFileName: {
    fontSize: ScaleFont(8),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.black_019,
    textAlign: 'center',
    maxWidth: ScaleFont(40),
  },
  documentCard: {
    backgroundColor: AppColors.white,
    borderWidth: ScaleFont(1),
    borderColor: AppColors.blue_007,
    borderRadius: ScaleFont(20),
    padding: ScaleFont(14),
    marginBottom: ScaleFont(20),
  },
  documentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: ScaleFont(12),
  },
  documentHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  documentIcon: {
    width: ScaleFont(20),
    height: ScaleFont(18),
    resizeMode: 'contain',
    marginRight: ScaleFont(8),
  },
  documentTitle: {
    fontSize: ScaleFont(14),
    color: AppColors.blue_003,
    fontFamily: Fonts.PoppinsMedium,
  },
  documentHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  documentRequirement: {
    fontSize: ScaleFont(10),
    fontFamily: Fonts.PoppinsRegular,
    fontStyle: 'italic',
    color: AppColors.blue_003,
  },
  requirementInfoIcon: {
    width: ScaleFont(14),
    height: ScaleFont(14),
    marginLeft: ScaleFont(4),
    resizeMode: 'contain',
  },
  documentUploadRow: {
    backgroundColor: AppColors.black_052,
    borderWidth: ScaleFont(1),
    borderColor: AppColors.blue_012,
    borderStyle: 'dashed',
    borderRadius: ScaleFont(10),
    paddingVertical: ScaleFont(12),
    paddingHorizontal: ScaleFont(14),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: ScaleFont(8),
  },
  documentUploadLabel: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.blue_001,
  },
  documentUploadIconWrapper: {
    width: ScaleFont(26),
    height: ScaleFont(26),
    borderRadius: ScaleFont(8),
    backgroundColor: AppColors.blue_001,
    alignItems: 'center',
    justifyContent: 'center',
  },
  documentUploadIcon: {
    width: ScaleFont(14),
    height: ScaleFont(14),
    resizeMode: 'contain',
  },
  documentSupportRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  documentSupportText: {
    fontSize: ScaleFont(10),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.blue_012,
  },
  documentUploadedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: AppColors.black_052,
    borderWidth: ScaleFont(1),
    borderColor: AppColors.blue_012,
    borderStyle: 'dashed',
    borderRadius: ScaleFont(10),
    paddingVertical: ScaleFont(12),
    paddingHorizontal: ScaleFont(14),
    marginBottom: ScaleFont(8),
  },
  documentUploadedRowCompact: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: AppColors.black_052,
    borderWidth: ScaleFont(1),
    borderColor: AppColors.blue_012,
    borderStyle: 'dashed',
    borderRadius: ScaleFont(10),
    paddingVertical: ScaleFont(12),
    paddingHorizontal: ScaleFont(14),
    marginBottom: ScaleFont(10),
  },
  documentUploadedLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  documentUploadedText: {
    marginLeft: ScaleFont(10),
    flex: 1,
  },
  documentUploadedLabel: {
    fontSize: ScaleFont(12),
    color: AppColors.blue_003,
    fontFamily: Fonts.PoppinsMedium,
    marginBottom: ScaleFont(2),
  },
  documentUploadedName: {
    fontSize: ScaleFont(10),
    color: AppColors.white_004,
    fontFamily: Fonts.PoppinsRegular,
  },
  documentUploadRowCompact: {
    backgroundColor: AppColors.black_052,
    borderWidth: ScaleFont(1),
    borderColor: AppColors.blue_012,
    borderStyle: 'dashed',
    borderRadius: ScaleFont(10),
    paddingVertical: ScaleFont(12),
    paddingHorizontal: ScaleFont(14),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: ScaleFont(10),
  },
  documentRemoveText: {
    fontSize: ScaleFont(10),
    color: AppColors.red_002,
    fontFamily: Fonts.PoppinsMedium,
  },
});
