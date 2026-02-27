import React from 'react';
import { Image, Modal, Platform, Pressable, ScrollView, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { t } from 'i18next';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import ReactNativeBlobUtil from 'react-native-blob-util';
import CommonToast from '../../common/CommonToast';
import { Images } from '../../assets/images';
import { AppColors } from '../../common/Colors';

type Props = {
  visible: boolean;
  onClose: () => void;
  title?: string;
  items?: string[];
  onPolicyWordingPress?: () => void;
  ctaLabel?: string;
};

export function InsuranceInfoModal({
  visible,
  onClose,
  title,
  items,
  onPolicyWordingPress,
  ctaLabel,
}: Props) {
  const [toastVisible, setToastVisible] = React.useState(false);
  const [toastMessage, setToastMessage] = React.useState('');
  const [toastType, setToastType] = React.useState<'success' | 'error' | 'info'>('info');

  const handleShowToast = React.useCallback(
    (message: string, type: 'success' | 'error' | 'info') => {
      setToastMessage(message);
      setToastType(type);
      setToastVisible(true);
    },
    [],
  );

  const bulletItems =
    items ?? [
      'Emergency medical treatment',
      'Hospitalization and surgery expenses',
      'Doctor consultations and prescribed medicines',
      'Emergency medical evacuation',
      'Repatriation to home country (if medically required)',
      'Coverage for accidents and sudden illness',
      '24×7 medical assistance support',
    ];

  const handleDownloadPolicyWording = React.useCallback(() => {
    const fileUrl =
      'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf';

    const { config, fs } = ReactNativeBlobUtil;

    const uniqueId = `${Date.now()}_${Math.random()
      .toString(36)
      .substring(2, 10)}`;

    const fileName = `policy_wording_${uniqueId}.pdf`;

    const path =
      Platform.OS === 'ios'
        ? `${fs.dirs.DocumentDir}/${fileName}`
        : undefined;

    config({
      fileCache: true,
      path,
    })
      .fetch('GET', fileUrl)
      .then(async res => {
        const filePath = res.path();
        const cleanPath = filePath.replace(/^file:\/\//, '');

        if (Platform.OS === 'android') {
          if (ReactNativeBlobUtil.MediaCollection?.copyToMediaStore) {
            try {
              await ReactNativeBlobUtil.MediaCollection.copyToMediaStore(
                {
                  name: fileName,
                  parentFolder: '',
                  mimeType: 'application/pdf',
                },
                'Download',
                cleanPath,
              );

              handleShowToast(
                t('policy_wording_saved_to_downloads'),
                'info',
              );
            } catch (e) {
              console.warn('copyToMediaStore', e);
              handleShowToast(
                t('download_failed_please_try_again'),
                'error',
              );
            }
          }
        } else {
          // iOS – Open Share Sheet
          await Share.share({
            url: `file://${filePath}`,
            title: 'Policy Wording',
          });

          // handleShowToast(
          //   t('policy_wording_saved_to_device'),
          //   'info',
          // );
        }
      })
      .catch(error => {
        console.log(error);
        handleShowToast(
          t('download_failed_please_try_again'),
          'error',
        );
      });
  }, [handleShowToast]);

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onClose}>
      <View style={styles.modalRoot}>
        <CommonToast
          visible={toastVisible}
          type={toastType}
          message={toastMessage}
          onHide={() => setToastVisible(false)}
        />
        <Pressable style={styles.backdrop} onPress={onClose} />

        <View style={styles.stack}>
          <View style={styles.closeCircle}>
            <TouchableOpacity activeOpacity={0.8} onPress={onClose} style={styles.closeButton}>
              <Icon name="close" size={ScaleFont(16)} color={AppColors.blue_003} />
            </TouchableOpacity>
          </View>

          <View style={styles.sheet}>
            <ScrollView contentContainerStyle={styles.sheetContent} showsVerticalScrollIndicator={false}>
              <Text style={styles.title}>
                {title ?? t('medical_insurance')}
              </Text>

              <View style={styles.bullets}>
                {bulletItems.map(line => (
                  <View key={line} style={styles.bulletRow}>
                    <Image
                      source={Images.insuranceTickIcon}
                      style={styles.bulletTickIcon}
                      resizeMode="contain"
                    />
                    <Text style={styles.bulletText}>{line}</Text>
                  </View>
                ))}
              </View>

              <TouchableOpacity
                activeOpacity={0.9}
                style={styles.policyRow}
                onPress={onPolicyWordingPress ?? handleDownloadPolicyWording}
              >
                <Text style={styles.policyText}>
                  {t('policy_wording')}
                </Text>
                <View style={styles.downloadButton}>
                  <Icon name="file-download" size={ScaleFont(18)} color={AppColors.white} />
                </View>
              </TouchableOpacity>
            </ScrollView>

            <View style={styles.footer}>
              <TouchableOpacity activeOpacity={0.9} onPress={onClose} style={styles.cta}>
                <Text style={styles.ctaText}>
                  {ctaLabel ?? t('got_it')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalRoot: { flex: 1 },
  backdrop: { flex: 1, backgroundColor: AppColors.black_050 },
  stack: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  closeCircle: {
    backgroundColor: AppColors.white,
    borderRadius: ScaleFont(100),
    padding: ScaleFont(10),
    marginBottom: ScaleFont(10),
  },
  closeButton: {
    width: ScaleFont(16),
    height: ScaleFont(16),
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheet: {
    width: '100%',
    backgroundColor: AppColors.white,
    borderTopLeftRadius: ScaleFont(30),
    borderTopRightRadius: ScaleFont(30),
    overflow: 'hidden',
    maxHeight: '85%',
  },
  sheetContent: {
    paddingTop: ScaleFont(30),
    paddingHorizontal: ScaleFont(30),
    paddingBottom: ScaleFont(16),
    gap: ScaleFont(14),
  },
  title: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(16),
    color: AppColors.blue_003,
  },
  bullets: { gap: ScaleFont(16) },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(12),
  },
  bulletTickIcon: {
    width: ScaleFont(16),
    height: ScaleFont(16),
  },
  bulletText: {
    flex: 1,
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(14),
    color: AppColors.blue_003,
  },
  policyRow: {
    marginTop: ScaleFont(6),
    backgroundColor: AppColors.black_052,
    borderRadius: ScaleFont(10),
    paddingHorizontal: ScaleFont(12),
    paddingVertical: ScaleFont(10),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  policyText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(14),
    color: AppColors.blue_003,
  },
  downloadButton: {
    width: ScaleFont(30),
    height: ScaleFont(30),
    borderRadius: ScaleFont(6),
    backgroundColor: AppColors.blue_001,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: AppColors.blue_002,
    paddingHorizontal: ScaleFont(30),
    paddingTop: ScaleFont(10),
    paddingBottom: ScaleFont(20),
    backgroundColor: AppColors.white,
  },
  cta: {
    height: ScaleFont(50),
    borderRadius: ScaleFont(10),
    backgroundColor: AppColors.blue_001,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: ScaleFont(4),
    borderBottomColor: AppColors.black_055,
  },
  ctaText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(14),
    color: AppColors.white,
  },
});

