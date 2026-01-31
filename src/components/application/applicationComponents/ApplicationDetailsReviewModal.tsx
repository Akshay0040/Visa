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
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { ScaleFont } from '../../../common/ScaleFonts';
import { Fonts } from '../../../common/Fonts';
import { Images } from '../../../assets/images';
import { Traveler } from '../../../utils/travelers';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { viewDocument } from '@react-native-documents/viewer'

type ReviewSection = 'passport' | 'travel' | 'documents' | 'insurance';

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
  onEditSection?: (section: ReviewSection) => void;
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
  onEdit?: () => void;
}> = ({ title, onEdit }) => (
  <View style={styles.sectionHeader}>
    <Text style={styles.sectionTitle}>{title}</Text>
    <TouchableOpacity onPress={onEdit} disabled={!onEdit}>
      <Text style={styles.sectionEdit}>Edit</Text>
    </TouchableOpacity>
  </View>
);

const ApplicationDetailsReviewModal: React.FC<
  ApplicationDetailsReviewModalProps
> = ({ visible, onClose, traveler, itinerary, insuranceType, onEditSection }) => {
  const { t } = useTranslation();
  const passport = traveler?.passport ?? {};
  const documents = traveler?.documents ?? {};
  const personal = traveler?.personal ?? {};

  const passportFileName = getFileName(
    passport?.passport?.passportFileUri,
    'Mypassport.png',
  );
  const photoName = getFileName(documents?.['passport-photo']?.uri, 'Photo.png');
  const bankName = getFileName(
    documents.bankStatementUri,
    'Last 3 months bank... .pdf',
  );
  const emiratesIdName = getFileName(personal.emiratesIdUri, 'Front side ID.png');

  const previewUploadedFileHandler = async (url: string, mimeType: string = 'image/*') => {
    try {
      viewDocument({
        uri: url,
        grantPermissions: 'read',
        mimeType: mimeType,
        headerTitle: 'Uploaded document',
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
      animationType="fade"
      statusBarTranslucent
    >
      <SafeAreaView style={styles.overlay}>
        <View style={styles.closeWrapper}>
          <TouchableOpacity style={styles.closeCircle} onPress={onClose}>
            <Icon name="close" size={ScaleFont(20)} color="#000000" />
          </TouchableOpacity>
        </View>
        <View style={styles.sheet}>
          <ScrollView
            contentContainerStyle={styles.sheetContent}
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.title}>Application details review</Text>

            <View style={styles.section}>
              <SectionHeader
                title="Passport details"
                onEdit={
                  onEditSection ? () => onEditSection('passport') : undefined
                }
              />
              <View style={styles.sectionCard}>
                <ReviewField
                  label="Passport document"
                  value={passportFileName}
                  showActionIcon
                  onViewDocument={() => {
                    if (passport?.passport?.passportFileUri) {
                      previewUploadedFileHandler(passport?.passport?.passportFileUri)
                    }
                  }}
                />
                <ReviewField
                  label="Full name"
                  value={passport.fullName || traveler?.name}
                />
                <ReviewField
                  label="Nationality"
                  value={passport.nationality || 'Emirati'}
                  leadingIcon={Images.flagIcon}
                />
                <ReviewField
                  label="Passport number"
                  value={passport.passportNumber}
                />
                <ReviewField
                  label="Passport expiry"
                  value={passport.passportExpiry}
                  // trailingIcon={Images.calendarIcon}
                />
                <ReviewField
                  label="Date of birth:"
                  value={passport.dateOfBirth}
                  // trailingIcon={Images.calendarIcon}
                />
              </View>
            </View>

            <View style={styles.section}>
              <SectionHeader
                title="Travel details"
                onEdit={
                  onEditSection ? () => onEditSection('travel') : undefined
                }
              />
              <View style={styles.sectionCard}>
                <ReviewField
                  label="Travel date"
                  value={itinerary?.dates || '09 Sep 2026'}
                  // trailingIcon={Images.calendarIcon}
                />
                <ReviewField
                  label="Reason of travel"
                  value={itinerary?.reason || 'Business'}
                />
              </View>
            </View>

            <View style={styles.section}>
              <SectionHeader
                title="Documents added"
                onEdit={
                  onEditSection ? () => onEditSection('documents') : undefined
                }
              />
              <View style={styles.sectionCard}>
                <ReviewField
                  label="Photograph"
                  value={photoName}
                  showActionIcon
                  onViewDocument={() => {
                    if (documents?.['passport-photo']?.uri) {
                      previewUploadedFileHandler(documents?.['passport-photo']?.uri)
                    }
                  }}
                />
                <ReviewField
                  label="Bank statement"
                  value={bankName}
                  showActionIcon
                  onViewDocument={() => {
                    if (documents.bankStatementUri) {
                      previewUploadedFileHandler(documents.bankStatementUri, 'application/pdf')
                    }
                  }}
                />
                <ReviewField
                  label="Emirates ID"
                  value={emiratesIdName}
                  showActionIcon
                />
                <ReviewField
                  label=""
                  value="Back side ID.png"
                  showActionIcon
                />
              </View>
            </View>

            <View style={styles.section}>
              <SectionHeader
                title="Insurance Selected"
                onEdit={
                  onEditSection ? () => onEditSection('insurance') : undefined
                }
              />
              <View style={styles.sectionCard}>
                <ReviewField
                  label="Insurance type"
                  value={insuranceType || 'Medical Insurance'}
                />
              </View>
            </View>
          </ScrollView>

          <TouchableOpacity style={styles.gotItButton} onPress={onClose}>
            <Text style={styles.gotItButtonText}>{t('Got it')}</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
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
    backgroundColor: '#FFFFFF',
    width: ScaleFont(32),
    height: ScaleFont(32),
    borderRadius: ScaleFont(16),
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
  sheet: {
    backgroundColor: '#FFFFFF',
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
    color: '#00366B',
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
    color: '#00366B',
  },
  sectionEdit: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: '#0087FA',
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
    color: '#707478',
  },
  fieldBox: {
    backgroundColor: 'rgba(0,0,0,0.02)',
    borderWidth: ScaleFont(2),
    borderColor: '#F2F2F8',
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
    color: '#00366B',
    flexShrink: 1,
  },
  trailingIcon: {
    width: ScaleFont(20),
    height: ScaleFont(20),
    tintColor: '#00366B',
  },
  actionIconBox: {
    width: ScaleFont(26),
    height: ScaleFont(26),
    borderRadius: ScaleFont(6),
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: ScaleFont(10),
  },
  actionIcon: {
    width: ScaleFont(14),
    height: ScaleFont(14),
  },
  gotItButton: {
    backgroundColor: '#0087FA',
    borderRadius: ScaleFont(10),
    height: ScaleFont(50),
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: ScaleFont(6),
    borderBottomColor: '#0868cf',
  },
  gotItButtonText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: '#FFFFFF',
  },
});
