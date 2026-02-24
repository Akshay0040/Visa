import React, { useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import UploadCard from '../applicationComponents/DocumentUploadCard';
import PhotographInstructionsModal from '../applicationComponents/PhotographInstructionsModal';
import { ScaleFont } from '../../../common/ScaleFonts';
import { useTranslation } from 'react-i18next';
import { Images } from '../../../assets/images';
import { AppColors } from '../../../common/Colors';

interface AddDocumentsStepProps {
  fields: any[];
  screenIcon?: any;
  description?: string;
  initialValues?: any; // ✅ new
  onFileUploaded: (file: any) => void;
  onProgressUpdate: (count: number) => void;
  onShowToast?: (message: string, type: 'success' | 'error' | 'info') => void;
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
  onUploadComplete,
}) => {
  const { t } = useTranslation();
  const [uploaded, setUploaded] = useState<Record<string, any>>({});
  const [isPhotoInstructionsVisible, setIsPhotoInstructionsVisible] =
    useState(false);

  const [fieldInstructions, setFieldInstructions] = useState<string[]>([]);

  const documentMetaById: Record<
    string,
    {
      requirementLabel?: string;
      requirementColor?: string;
      showRequirementInfo?: boolean;
      uploadLabel?: string;
      supportText?: string;
      maxSizeText?: string;
    }
  > = {
    'passport-photo': {
      requirementLabel: 'Required now',
      requirementColor: AppColors.red_002,
      uploadLabel: 'Add a photo',
      supportText: 'File supported .png, .jpg & jpeg',
      maxSizeText: 'Max size: 1 MB',
    },
    'bank-statement': {
      requirementLabel: 'Required later',
      requirementColor: AppColors.blue_003,
      showRequirementInfo: true,
      uploadLabel: 'Add a bank statement',
      supportText: 'File supported .pdf',
      maxSizeText: 'Max size: 2 MB',
    },
    'emirates-id-front': {
      requirementLabel: 'Optional',
      requirementColor: AppColors.blue_003,
      uploadLabel: 'Add front side of ID',
      supportText: 'File supported .png, .jpg & jpeg',
      maxSizeText: 'Max size: 1 MB each',
    },
    'emirates-id-back': {
      requirementLabel: 'Optional',
      requirementColor: AppColors.blue_003,
      uploadLabel: 'Add back side of ID',
      supportText: 'File supported .png, .jpg & jpeg',
      maxSizeText: 'Max size: 1 MB each',
    },
  };

  const getDocumentMeta = (field: any) => {
    const defaultMeta = {
      requirementLabel: field?.required ? 'Required now' : 'Optional',
      requirementColor: field?.required ? AppColors.red_002 : AppColors.blue_003,
      uploadLabel: field?.label || t('upload'),
      supportText: 'File supported .png, .jpg & jpeg',
      maxSizeText: 'Max size: 1 MB',
      showRequirementInfo: false,
    };

    return {
      ...defaultMeta,
      ...(documentMetaById[field?.id] || {}),
      ...(field?.requirementLabel ? { requirementLabel: field.requirementLabel } : {}),
      ...(field?.requirementColor ? { requirementColor: field.requirementColor } : {}),
      ...(field?.showRequirementInfo !== undefined
        ? { showRequirementInfo: field.showRequirementInfo }
        : {}),
      ...(field?.uploadLabel ? { uploadLabel: field.uploadLabel } : {}),
      ...(field?.supportText ? { supportText: field.supportText } : {}),
      ...(field?.maxSizeText ? { maxSizeText: field.maxSizeText } : {}),
    };
  };

  const getGroupMeta = (field: any) => ({
    groupTitle: field?.groupTitle || 'Emirates ID',
    groupIcon: field?.groupIcon || Images.documentTextIcon,
    groupRequirementLabel: field?.groupRequirementLabel || 'Optional',
    groupRequirementColor: field?.groupRequirementColor || AppColors.blue_003,
    groupSupportText:
      field?.groupSupportText || 'File supported .png, .jpg & jpeg',
    groupMaxSizeText: field?.groupMaxSizeText || 'Max size: 1 MB each',
  });

  const handleUploadComplete = async (id: any, uri: string, file?: any) => {
    // ✅ DocumentUploadCard passes (uri, file) - so we need to handle both
    // If file is provided, use it; otherwise create file object from uri
    const fileObj = file || {
      uri: uri,
      name: id,
      type: uri.includes('.pdf') ? 'pdf' : 'image',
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
    await onFieldChange?.('documents', updated);

    // Progress will be calculated from formData automatically, so we don't need onProgressUpdate
    onShowToast?.(t('document_uploaded'), 'success');
    onUploadComplete?.();
  };

  useEffect(() => {
    const docs = initialValues?.documents || {};
    const validDocs: any = {};

    // ✅ Check both uri and direct file object structure
    Object.keys(docs).forEach(key => {
      const doc = docs[key];
      if (doc) {
        // Handle file object format: { uri, name, type }
        if (typeof doc === 'object' && doc.uri) {
          validDocs[key] = {
            uri: doc.uri,
            name: doc.name || key,
            type: doc.type || (doc.uri.includes('.pdf') ? 'pdf' : 'image'),
          };
        } else if (typeof doc === 'string' && doc.trim()) {
          // If it's just a URI string
          validDocs[key] = {
            uri: doc,
            name: key,
            type: doc.includes('.pdf') ? 'pdf' : 'image',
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
    await onFieldChange?.('documents', updated);

    // Progress will be calculated from formData automatically
    onShowToast?.(t('document_removed'), 'info');
  };

  const handleClosePhotoInstructions = () => {
    setIsPhotoInstructionsVisible(false);
    setFieldInstructions([])
  };

  const titleClickHandler = (selectedFieldInstructions: string[]) => {
    setFieldInstructions(selectedFieldInstructions)
    setIsPhotoInstructionsVisible(true);
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.infoBanner}>
        <Image source={Images.securityIcon} style={styles.infoIcon} />
        <Text style={styles.infoText}>
          {description ||
            'Your documents are protected with secure AES-256 encryption.'}
        </Text>
      </View>

      {fields?.map(field => {
        if (field?.groupId) {
          const groupFields = fields.filter(f => f.groupId === field.groupId);
          const isFirstInGroup = groupFields[0]?.id === field.id;
          if (!isFirstInGroup) {
            return null;
          }

          const groupMeta = getGroupMeta(field);
          return (
            <View key={field.groupId} style={styles.groupCard}>
              <View style={styles.groupHeader}>
                <View style={styles.groupHeaderLeft}>
                  <Image source={groupMeta.groupIcon} style={styles.groupIcon} />
                  <Text style={styles.groupTitle}>{groupMeta.groupTitle}</Text>
                </View>
                <Text style={[styles.groupRequirement, { color: groupMeta.groupRequirementColor }]}>
                  {groupMeta.groupRequirementLabel}
                </Text>
              </View>
              <View style={styles.groupUploads}>
                {groupFields.map(groupField => {
                  const instructions = groupField?.instructions && groupField.instructions;
                  const meta = getDocumentMeta(groupField);
                  return (
                    <UploadCard
                      key={groupField.id}
                      id={groupField.id}
                      title={groupField.label}
                      subtitle={groupField.subtitle}
                      required={groupField.required}
                      icon={groupField.icon || Images.documentIcon}
                      successMessage={groupField.successMessage}
                      variant="documents"
                      compact
                      requirementLabel={meta.requirementLabel}
                      requirementColor={meta.requirementColor}
                      showRequirementInfo={meta.showRequirementInfo}
                      uploadLabel={meta.uploadLabel}
                      supportText={meta.supportText}
                      maxSizeText={meta.maxSizeText}
                      existingFile={uploaded[groupField.id]}
                      onUploadComplete={(uri, file) =>
                        handleUploadComplete(groupField.id, uri, file)
                      }
                      onFileRemoved={() => handleFileRemoved(groupField.id)}
                      handleTitleClick={instructions?.length > 0 ? titleClickHandler.bind(null, instructions) : undefined}
                    />
                  );
                })}
              </View>
              <View style={styles.groupSupportRow}>
                <Text style={styles.groupSupportText}>
                  {groupMeta.groupSupportText}
                </Text>
                <Text style={styles.groupSupportText}>
                  {groupMeta.groupMaxSizeText}
                </Text>
              </View>
            </View>
          );
        }

        const instructions = field?.instructions && field.instructions;

        const meta = getDocumentMeta(field);
        return (
          <UploadCard
            key={field.id}
            id={field.id}
            title={field.label}
            subtitle={field.subtitle}
            required={field.required}
            icon={field.icon || Images.documentIcon}
            successMessage={field.successMessage}
            variant="documents"
            requirementLabel={meta.requirementLabel}
            requirementColor={meta.requirementColor}
            showRequirementInfo={meta.showRequirementInfo}
            uploadLabel={meta.uploadLabel}
            supportText={meta.supportText}
            maxSizeText={meta.maxSizeText}
            // ✅ pass stored file when editing
            existingFile={uploaded[field.id]}
            onUploadComplete={(uri, file) =>
              handleUploadComplete(field.id, uri, file)
            }
            onFileRemoved={() => handleFileRemoved(field.id)}
            handleTitleClick={instructions?.length > 0 ? titleClickHandler.bind(null, instructions) : undefined}
          />
        );
      })}
      <PhotographInstructionsModal
        instructions={fieldInstructions}
        visible={isPhotoInstructionsVisible}
        onClose={handleClosePhotoInstructions}
        onContinue={handleClosePhotoInstructions}
      />
    </ScrollView>
  );
};

export default AddDocumentsStep;

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: ScaleFont(30),
    backgroundColor: AppColors.white,
  },
  infoBanner: {
    backgroundColor: AppColors.blue_002,
    borderRadius: ScaleFont(12),
    paddingHorizontal: ScaleFont(14),
    paddingVertical: ScaleFont(10),
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: ScaleFont(20),
  },
  infoIcon: {
    width: ScaleFont(22),
    height: ScaleFont(22),
    resizeMode: 'contain',
    marginRight: ScaleFont(8),
    marginTop: ScaleFont(1),
  },
  infoText: {
    flex: 1,
    fontSize: ScaleFont(12),
    color: AppColors.black_012,
    fontFamily: 'Poppins-Regular',
  },
  groupCard: {
    backgroundColor: AppColors.white,
    borderWidth: ScaleFont(1),
    borderColor: AppColors.blue_007,
    borderRadius: ScaleFont(20),
    padding: ScaleFont(14),
    marginBottom: ScaleFont(20),
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: ScaleFont(12),
  },
  groupHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  groupIcon: {
    width: ScaleFont(20),
    height: ScaleFont(18),
    resizeMode: 'contain',
    marginRight: ScaleFont(8),
  },
  groupTitle: {
    fontSize: ScaleFont(14),
    color: AppColors.blue_003,
    fontFamily: 'Poppins-Medium',
  },
  groupRequirement: {
    fontSize: ScaleFont(10),
    fontFamily: 'Poppins-Regular',
    fontStyle: 'italic',
  },
  groupUploads: {
    marginBottom: ScaleFont(2),
  },
  groupSupportRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  groupSupportText: {
    fontSize: ScaleFont(10),
    fontFamily: 'Poppins-Regular',
    color: AppColors.blue_012,
  },
});
