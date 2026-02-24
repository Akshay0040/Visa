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

interface PhotographInstructionsModalProps {
  visible: boolean;
  instructions: string[];
  onClose: () => void;
  onContinue: () => void;
}

const PhotographInstructionsModal: React.FC<PhotographInstructionsModalProps> = ({
  visible,
  instructions,
  onClose,
  onContinue,
}) => {
  const { t } = useTranslation();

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
            <View style={styles.header}>
              <Text style={styles.title}>{t('photo_instructions_title')}</Text>
              <Text style={styles.subtitle}>{t('photo_instructions_subtitle')}</Text>
            </View>

            <View style={styles.list}>
              {instructions.map((instruction, index) => (
                <View key={`${instruction}-${index}`} style={styles.listItem}>
                  <Text style={styles.listBullet}>{'\u2022'}</Text>
                  <Text style={styles.listText}>{instruction}</Text>
                </View>
              ))}
            </View>

            <View style={styles.tip}>
              <View style={styles.tipIconWrapper}>
                <Image
                  source={Images.icHint}
                  style={styles.tipIcon}
                />
              </View>
              <Text style={styles.tipText}>{t('photo_instructions_tip')}</Text>
            </View>

            <TouchableOpacity
              style={styles.ctaButton}
              onPress={onContinue}
              activeOpacity={0.9}
            >
              <Text style={styles.ctaLabel}>{t('photo_instructions_cta')}</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

export default PhotographInstructionsModal;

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
  header: {
    gap: ScaleFont(6),
  },
  title: {
    fontSize: ScaleFont(16),
    fontFamily: Fonts.PoppinsSemiBold,
    color: AppColors.blue_003,
  },
  subtitle: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.black_015,
  },
  list: {
    gap: ScaleFont(12),
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  listBullet: {
    width: ScaleFont(16),
    fontSize: ScaleFont(14),
    lineHeight: ScaleFont(24),
    color: AppColors.blue_004,
  },
  listText: {
    flex: 1,
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.blue_004,
    lineHeight: ScaleFont(24),
  },
  tip: {
    backgroundColor: AppColors.yellow_004,
    borderRadius: ScaleFont(10),
    paddingHorizontal: ScaleFont(8),
    paddingVertical: ScaleFont(4),
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(6),
  },
  tipIconWrapper: {
    width: ScaleFont(16),
    height: ScaleFont(16),
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipIcon: {
    width: ScaleFont(14),
    height: ScaleFont(14),
    resizeMode: 'contain',
    tintColor: AppColors.yellow_002,
  },
  tipText: {
    flex: 1,
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.yellow_002,
    lineHeight: ScaleFont(24),
    textAlign: 'center',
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
