import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Image,
  ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScaleFont } from '../../../common/ScaleFonts';
import { Fonts } from '../../../common/Fonts';
import { Images } from '../../../assets/images';
import { useTranslation } from 'react-i18next';
import { AppColors } from '../../../common/Colors';

type PendingDocument = {
  id: string;
  title: string;
  subtitle: string;
  icon?: any;
};

interface PendingDocumentsModalProps {
  visible: boolean;
  onClose: () => void;
  travelerName?: string;
  documents?: PendingDocument[];
  infoText?: string;
  ctaLabel?: string;
  onCtaPress?: () => void;
}

const defaultDocuments: PendingDocument[] = [
  {
    id: 'passport',
    title: 'Passport',
    subtitle: 'Auto scanned and auto filled',
    icon: Images.passportAutofillIcon,
  },
  {
    id: 'id-2',
    title: 'ID 2',
    subtitle: 'Auto scanned and auto filled',
    icon: Images.passportAutofillIcon,
  },
  {
    id: 'id-3',
    title: 'ID 3',
    subtitle: 'Auto scanned and auto filled',
    icon: Images.passportAutofillIcon,
  },
];

const PendingDocumentsModal: React.FC<PendingDocumentsModalProps> = ({
  visible,
  onClose,
  travelerName,
  documents = defaultDocuments,
  infoText,
  ctaLabel,
  onCtaPress,
}) => {

  const { t } = useTranslation();

  const handleCtaPress = onCtaPress ?? onClose;

  return (
    <Modal transparent visible={visible} animationType="none" statusBarTranslucent>
      <SafeAreaView style={styles.overlay}>
        <View style={styles.closeWrapper}>
          <TouchableOpacity style={styles.closeCircle} onPress={onClose}>
            <Icon name="close" size={ScaleFont(18)} color={AppColors.black} />
          </TouchableOpacity>
        </View>
        <View style={styles.sheet}>
          <ScrollView
            contentContainerStyle={styles.sheetContent}
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.title}>
              {t('pending_documents', { travelerName })}
            </Text>

            <View style={styles.documentList}>
              {documents.map((document) => (
                <View key={document.id} style={styles.documentRow}>
                  <View style={styles.documentIcon}>
                    <Image source={Images.documentModalIcon} style={styles.documentIconImage} />
                  </View>
                  <View style={styles.documentText}>
                    <Text style={styles.documentTitle}>{document.title}</Text>
                    <Text style={styles.documentSubtitle}>{document.subtitle}</Text>
                  </View>
                </View>
              ))}
            </View>

            <View style={styles.infoBanner}>
              <View style={styles.docIconWrapper}>
                <Image source={Images.documentIcon} style={styles.docIcon} />
              </View>
              <Text style={styles.infoText}>{t('pending_documents_info_text', { days: 3 })}</Text>
            </View>

            <TouchableOpacity style={styles.ctaButton} onPress={handleCtaPress}>
              <Text style={styles.ctaLabel}>{t('got_it')}</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

export default PendingDocumentsModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: AppColors.black_050,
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
  },
  sheet: {
    backgroundColor: AppColors.white,
    borderTopLeftRadius: ScaleFont(30),
    borderTopRightRadius: ScaleFont(30),
    paddingHorizontal: ScaleFont(30),
    paddingTop: ScaleFont(30),
    paddingBottom: ScaleFont(20),
  },
  sheetContent: {
    gap: ScaleFont(20),
    paddingBottom: ScaleFont(4),
  },
  title: {
    fontSize: ScaleFont(16),
    fontFamily: Fonts.PoppinsSemiBold,
    color: AppColors.blue_003,
  },
  documentList: {
    gap: ScaleFont(20),
  },
  documentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(20),
  },
  documentIcon: {
    width: ScaleFont(40),
    height: ScaleFont(40),
    borderRadius: ScaleFont(20),
    borderWidth: ScaleFont(2),
    borderColor: AppColors.blue_007,
    backgroundColor: AppColors.white_007,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  documentIconImage: {
    width: ScaleFont(40),
    height: ScaleFont(40),
    resizeMode: 'contain',
  },
  documentIconGlow: {
    position: 'absolute',
    width: ScaleFont(40),
    height: ScaleFont(40),
    borderRadius: ScaleFont(20),
    opacity: 0.6,
  },
  documentText: {
    gap: ScaleFont(2),
  },
  documentTitle: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.blue_003,
  },
  documentSubtitle: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.black_011,
  },
  infoBanner: {
    backgroundColor: AppColors.blue_002,
    borderRadius: ScaleFont(12),
    paddingHorizontal: ScaleFont(14),
    paddingVertical: ScaleFont(10),
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: ScaleFont(14),
  },
  docIconWrapper: {
    width: ScaleFont(22),
    height: ScaleFont(22),
    borderRadius: ScaleFont(11),
    borderWidth: ScaleFont(2),
    borderColor: AppColors.blue_019,
    backgroundColor: AppColors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  docIcon: {
    width: ScaleFont(12),
    height: ScaleFont(12),
    resizeMode: 'contain',
  },
  infoText: {
    flex: 1,
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.black_012,
    lineHeight: ScaleFont(16),
  },
  ctaButton: {
    backgroundColor: AppColors.blue_001,
    borderRadius: ScaleFont(10),
    height: ScaleFont(50),
    alignItems: 'center',
    justifyContent: 'center',
    borderStartEndRadius: ScaleFont(10),
    borderEndEndRadius: ScaleFont(10),
    borderBottomWidth: ScaleFont(6),
    borderBottomColor: AppColors.blue_010,
  },
  ctaLabel: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.white,
  },
});
