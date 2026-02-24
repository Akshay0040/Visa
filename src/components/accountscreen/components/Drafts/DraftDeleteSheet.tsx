import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
  Image,
} from 'react-native';
import { ScaleFont } from '../../../../common/ScaleFonts';
import { Fonts } from '../../../../common/Fonts';
import { Images } from '../../../../assets/images';
import { t } from 'i18next';
import { AppColors } from '../../../../common/Colors';

type Props = {
  visible: boolean;
  onClose: () => void;
  onConfirmRemove: () => void;
};

const DraftDeleteSheet: React.FC<Props> = ({
  visible,
  onClose,
  onConfirmRemove,
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={styles.modalRoot}>
        <Pressable style={styles.backdrop} onPress={onClose} />

        <View style={styles.sheetArea}>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={onClose}
            style={styles.closeFloating}
          >
            <Image source={Images.cancelIcon} style={styles.closeIcon} />
          </TouchableOpacity>

          <View style={styles.sheet}>
            <Text style={styles.title}>
              {t('this_action_cannot_be_undone')}
            </Text>

            <View style={styles.ctaRow}>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={onClose}
                style={styles.cancelBtn}
              >
                <Text style={styles.cancelText}>{t('cancel')}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.9}
                onPress={onConfirmRemove}
                style={styles.removeBtn}
              >
                <Text style={styles.removeText}>{t('remove')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default DraftDeleteSheet;

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: AppColors.black_050,
  },
  sheetArea: {
    alignItems: 'center',
  },
  closeFloating: {
    backgroundColor: AppColors.white,
    borderRadius: ScaleFont(100),
    padding: ScaleFont(10),
    marginBottom: ScaleFont(10),
  },
  closeIcon: {
    width: ScaleFont(12),
    height: ScaleFont(12),
    resizeMode: 'contain',
    tintColor: AppColors.black,
  },
  sheet: {
    width: '100%',
    backgroundColor: AppColors.white,
    padding: ScaleFont(30),
    borderTopLeftRadius: ScaleFont(30),
    borderTopRightRadius: ScaleFont(30),
  },
  title: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(16),
    color: AppColors.blue_003,
    lineHeight: ScaleFont(22),
    textAlign: 'left',
  },
  ctaRow: {
    flexDirection: 'row',
    gap: ScaleFont(14),
    marginTop: ScaleFont(20),
  },
  cancelBtn: {
    flex: 1,
    height: ScaleFont(50),
    borderRadius: ScaleFont(10),
    backgroundColor: AppColors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderStartEndRadius: ScaleFont(10),
    borderEndEndRadius: ScaleFont(10),
    borderBottomWidth: ScaleFont(6),
    borderColor: AppColors.black_001
  },
  cancelText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(14),
    color: AppColors.blue_003,
  },
  removeBtn: {
    flex: 1,
    height: ScaleFont(50),
    borderRadius: ScaleFont(10),
    backgroundColor: AppColors.red_002,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderStartEndRadius: ScaleFont(10),
    borderEndEndRadius: ScaleFont(10),
    borderBottomWidth: ScaleFont(6),
    borderColor: AppColors.black_054,
  },
  removeText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(14),
    color: AppColors.white,
  },
});

