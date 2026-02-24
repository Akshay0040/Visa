import React from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Pressable,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { ScaleFont } from '../../../common/ScaleFonts';
import { Fonts } from '../../../common/Fonts';
import { Images } from '../../../assets/images';
import { Traveler } from '../../../utils/travelers';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { viewDocument } from '@react-native-documents/viewer'
import { ReviewSectionEnum } from '../../../types/enum';
import { AppColors } from '../../../common/Colors';

interface ApplicationDetailsReviewModalProps {
  visible: boolean;
  onClose: () => void;
  traveler?: Traveler | null;
  itinerary?: {
    country?: string;
    visaType?: string;
    dates?: string;
    reason?: string;
  };
  insuranceType?: string;
  onEditSection?: (section: ReviewSectionEnum) => void;
  allowEdit?: boolean;
  onDownloadPDF?: () => void;
}

const getFileName = (value?: string | null, fallback = '-') => {
  if (!value) return fallback;
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  const parts = trimmed.split('/');
  return parts[parts.length - 1] || fallback;
};

const ReviewField: React.FC<{
  label: string;
  value?: string | null;
  leadingIcon?: any;
  trailingIcon?: any;
  showActionIcon?: boolean;
  onViewDocument?: () => void;
}> = ({ label, value, leadingIcon, trailingIcon, showActionIcon, onViewDocument }) => (
  <View style={styles.fieldGroup}>
    {label && <Text style={styles.fieldLabel}>{label}</Text>}
    <View style={styles.fieldBox}>
      <View style={styles.fieldContent}>
        {leadingIcon && (
          <Image source={leadingIcon} style={styles.leadingIcon} />
        )}
        <Text style={styles.fieldValue} numberOfLines={1}>
          {value || '-'}
        </Text>
      </View>
      {trailingIcon && (
        <Image source={trailingIcon} style={styles.trailingIcon} />
      )}
      {showActionIcon && (
        <Pressable
          onPress={onViewDocument}
          style={styles.actionIconBox}
        >
          <Image
            source={Images.icEye}
            style={styles.actionIcon}
            resizeMode='contain'
          />
        </Pressable>
      )}
    </View>
  </View>
);

const SectionHeader: React.FC<{
  title: string;
  editLabel: string;
  onEdit?: () => void;
  allowEdit?: boolean;
}> = ({ title, editLabel, onEdit, allowEdit = true }) => (
  <View style={styles.sectionHeader}>
    <Text style={styles.sectionTitle}>{title}</Text>
   {allowEdit &&  <TouchableOpacity onPress={onEdit} disabled={!onEdit}>
      <Text style={styles.sectionEdit}>{editLabel}</Text>
    </TouchableOpacity>}
  </View>
);

const ApplicationDetailsReviewModal: React.FC<
  ApplicationDetailsReviewModalProps
> = ({ visible, onClose, traveler, itinerary, insuranceType, onEditSection, allowEdit = true, onDownloadPDF }) => {
  const { t } = useTranslation();
  const passport = traveler?.passport ?? {};
  const documents = traveler?.documents ?? {};
  const personal = traveler?.personal ?? {};

  const passportFileName = getFileName(
    passport?.passport?.passportFileUri,
    t('default_passport_file_name'),
  );
  const photoName = getFileName(
    documents?.['passport-photo']?.uri,
    t('default_photo_file_name'),
  );
  const bankName = getFileName(
    documents.bankStatementUri,
    t('default_bank_statement_name'),
  );
  const emiratesIdName = getFileName(
    personal.emiratesIdUri,
    t('default_emirates_id_front_name'),
  );

  const previewUploadedFileHandler = async (url: string, mimeType: string = 'image/*') => {
    try {
      viewDocument({
        uri: url,
        grantPermissions: 'read',
        mimeType: mimeType,
        headerTitle: t('uploaded_document_title'),
        androidApplicationId: 'com.musafir_visa',
        presentationStyle: 'pageSheet'
      });
    } catch (error: unknown) {
      console.log('[previewUploadedFileHandler] Error viewing document: ', error);
    }
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
    >
        <View style={styles.overlay}>
          <View style={styles.closeWrapper}>
            <TouchableOpacity style={styles.closeCircle} onPress={onClose}>
              <Icon name="close" size={ScaleFont(20)} color={AppColors.black} />
            </TouchableOpacity>
          </View>
          <View style={styles.sheet}>
            <ScrollView
              contentContainerStyle={styles.sheetContent}
              showsVerticalScrollIndicator={false}
            >
              <Text style={styles.title}>{t('application_details_review_title')}</Text>

              <View style={styles.section}>
                <SectionHeader
                  title={t('section_passport_details')}
                  editLabel={t('edit')}
                  onEdit={
                    onEditSection ? () => onEditSection(ReviewSectionEnum.PASSPORT) : undefined
                  }
                  allowEdit={allowEdit}
                />
                <View style={styles.sectionCard}>
                  <ReviewField
                    label={t('field_passport_document')}
                    value={passportFileName}
                    showActionIcon
                    onViewDocument={() => {
                      if (passport?.passport?.passportFileUri) {
                        previewUploadedFileHandler(passport?.passport?.passportFileUri)
                      } else {
                        previewUploadedFileHandler(Images.passportIcon)
                      }
                    }}
                  />
                  <ReviewField
                    label={t('field_full_name')}
                    value={passport.fullName || traveler?.name}
                  />
                  <ReviewField
                    label={t('field_nationality')}
                    value={passport.nationality || t('field_default_nationality')}
                    leadingIcon={Images.flagIcon}
                  />
                  <ReviewField
                    label={t('field_passport_number')}
                    value={passport.passportNumber}
                  />
                  <ReviewField
                    label={t('field_passport_expiry')}
                    value={passport.passportExpiry}
                  />
                  <ReviewField
                    label={t('field_date_of_birth')}
                    value={passport.dateOfBirth}
                  />
                </View>
              </View>

              <View style={styles.section}>
                <SectionHeader
                  title={t('section_travel_details')}
                  editLabel={t('edit')}
                  onEdit={
                    onEditSection ? () => onEditSection(ReviewSectionEnum.TRAVEL) : undefined
                  }
                  allowEdit={allowEdit}
                />
                <View style={styles.sectionCard}>
                  <ReviewField
                    label={t('field_travel_date')}
                    value={itinerary?.dates || t('default_travel_date')}
                  />
                  <ReviewField
                    label={t('field_reason_of_travel')}
                    value={itinerary?.reason || t('default_travel_reason')}
                  />
                </View>
              </View>

              <View style={styles.section}>
                <SectionHeader
                  title={t('section_documents_added')}
                  editLabel={t('edit')}
                  onEdit={
                    onEditSection ? () => onEditSection(ReviewSectionEnum.DOCUMENTS) : undefined
                  }
                  allowEdit={allowEdit}
                />
                <View style={styles.sectionCard}>
                  <ReviewField
                    label={t('field_photograph')}
                    value={photoName}
                    showActionIcon
                    onViewDocument={() => {
                      if (documents?.['passport-photo']?.uri) {
                        previewUploadedFileHandler(documents?.['passport-photo']?.uri)
                      }else {
                        previewUploadedFileHandler(Images.passportIcon)
                      }
                    }}
                  />
                  <ReviewField
                    label={t('field_bank_statement')}
                    value={bankName}
                    showActionIcon
                    onViewDocument={() => {
                      if (documents.bankStatementUri) {
                        previewUploadedFileHandler(documents.bankStatementUri, 'application/pdf')
                      }else {
                        previewUploadedFileHandler(Images.passportIcon)
                      }
                    }}
                  />
                  <ReviewField
                    label={t('field_emirates_id')}
                    value={emiratesIdName}
                    showActionIcon
                  />
                  <ReviewField
                    label={t('field_back_side_id')}
                    value={t('default_emirates_id_back_name')}
                    showActionIcon
                  />
                </View>
              </View>

              <View style={styles.section}>
                <SectionHeader
                  title={t('section_insurance_selected')}
                  editLabel={t('edit')}
                  onEdit={
                    onEditSection ? () => onEditSection(ReviewSectionEnum.INSURANCE) : undefined
                  }
                  allowEdit={allowEdit}
                />
                <View style={styles.sectionCard}>
                  <ReviewField
                    label={t('field_insurance_type')}
                    value={insuranceType || t('default_insurance_type')}
                  />
                </View>
              </View>
            </ScrollView>

            {allowEdit ? (<TouchableOpacity style={styles.gotItButton} onPress={onClose}>
              <Text style={styles.gotItButtonText}>{t('got_it')}</Text>
            </TouchableOpacity>) : (<TouchableOpacity style={styles.gotItButton} onPress={onDownloadPDF}>
              <Text style={styles.gotItButtonText}>{t('download_pdf')}</Text>
            </TouchableOpacity>)}
          </View>
        </View>
        <SafeAreaView style={{backgroundColor: AppColors.white}} edges={['bottom']}/>
    </Modal>
  );
};

export default ApplicationDetailsReviewModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  closeWrapper: {
    alignItems: 'center',
    marginBottom: ScaleFont(10),
  },
  closeCircle: {
    backgroundColor: AppColors.white,
    width: ScaleFont(32),
    height: ScaleFont(32),
    borderRadius: ScaleFont(16),
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
  sheet: {
    backgroundColor: AppColors.white,
    borderTopLeftRadius: ScaleFont(30),
    borderTopRightRadius: ScaleFont(30),
    paddingHorizontal: ScaleFont(30),
    paddingTop: ScaleFont(30),
    paddingBottom: ScaleFont(20),
    maxHeight: '87%',
  },
  sheetContent: {
    paddingBottom: ScaleFont(20),
  },
  title: {
    fontSize: ScaleFont(16),
    fontFamily: Fonts.PoppinsSemiBold,
    color: AppColors.blue_003,
    marginBottom: ScaleFont(20),
  },
  section: {
    marginBottom: ScaleFont(20),
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: ScaleFont(12),
  },
  sectionTitle: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.blue_003,
  },
  sectionEdit: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.blue_001,
  },
  sectionCard: {
    backgroundColor: 'rgba(230,242,255,0.32)',
    borderRadius: ScaleFont(10),
    padding: ScaleFont(20),
    gap: ScaleFont(16),
  },
  fieldGroup: {
    gap: ScaleFont(10),
  },
  fieldLabel: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.white_004,
  },
  fieldBox: {
    backgroundColor: 'rgba(0,0,0,0.02)',
    borderWidth: ScaleFont(2),
    borderColor: AppColors.blue_007,
    borderRadius: ScaleFont(14),
    minHeight: ScaleFont(46),
    paddingHorizontal: ScaleFont(12),
    paddingVertical: ScaleFont(10),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fieldContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: ScaleFont(10),
  },
  leadingIcon: {
    width: ScaleFont(20),
    height: ScaleFont(20),
    borderRadius: ScaleFont(10),
  },
  fieldValue: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.blue_003,
    flexShrink: 1,
  },
  trailingIcon: {
    width: ScaleFont(20),
    height: ScaleFont(20),
    tintColor: AppColors.blue_003,
  },
  actionIconBox: {
    width: ScaleFont(26),
    height: ScaleFont(26),
    borderRadius: ScaleFont(6),
    backgroundColor: AppColors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: ScaleFont(10),
  },
  actionIcon: {
    width: ScaleFont(14),
    height: ScaleFont(14),
  },
  gotItButton: {
    backgroundColor: AppColors.blue_001,
    borderRadius: ScaleFont(10),
    height: ScaleFont(50),
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: ScaleFont(6),
    borderBottomColor: AppColors.blue_023,
  },
  gotItButtonText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.white,
  },
});
