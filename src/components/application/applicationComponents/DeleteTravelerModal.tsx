import React from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

import { ScaleFont } from '../../../common/ScaleFonts';
import { Fonts } from '../../../common/Fonts';
import { useTranslation } from 'react-i18next';
import { AppColors } from '../../../common/Colors';

interface DeleteTravelerModalProps {
  visible: boolean;
  travelerName?: string;
  onCancel: () => void;
  onConfirm: () => void;
}

const DeleteTravelerModal: React.FC<DeleteTravelerModalProps> = ({
  visible,
  travelerName,
  onCancel,
  onConfirm,
}) => {
  const { t } = useTranslation();
  const safeName = travelerName?.trim();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <View style={styles.closeWrapper}>
          <TouchableOpacity style={styles.closeCircle} onPress={onCancel}>
            <Icon name="close" size={ScaleFont(20)} color={AppColors.black} />
          </TouchableOpacity>
        </View>
        <View style={styles.sheet}>
          <Text style={styles.title}>
            {safeName
              ? t('delete_traveler_confirm_with_name', { name: safeName })
              : t('delete_traveler_confirm_generic')}
          </Text>
          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
              <Text style={styles.cancelText}>{t('cancel')}</Text>
              <View style={styles.cancelInsetShadow} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.deleteButton} onPress={onConfirm}>
              <Text style={styles.deleteText}>{t('remove')}</Text>
              <View style={styles.deleteInsetShadow} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default DeleteTravelerModal;

const styles = StyleSheet.create({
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
  overlay: {
    flex: 1,
    backgroundColor: AppColors.black_050,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: AppColors.white,
    borderTopLeftRadius: ScaleFont(30),
    borderTopRightRadius: ScaleFont(30),
    paddingHorizontal: ScaleFont(30),
    paddingVertical: ScaleFont(30),
    alignItems: 'center',
  },
  title: {
    fontSize: ScaleFont(16),
    fontFamily: Fonts.PoppinsSemiBold,
    color: AppColors.blue_004,
    textAlign: 'center',
    width: '100%',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: ScaleFont(14),
    marginTop: ScaleFont(20),
    width: '100%',
  },
  cancelButton: {
    flex: 1,
    height: ScaleFont(50),
    borderRadius: ScaleFont(10),
    borderWidth: 1,
    borderColor: AppColors.blue_012,
    backgroundColor: AppColors.white,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  cancelText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.blue_003,
  },
  deleteButton: {
    flex: 1,
    height: ScaleFont(50),
    borderRadius: ScaleFont(10),
    backgroundColor: AppColors.red_002,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  deleteText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.white,
  },
  cancelInsetShadow: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: ScaleFont(4),
    backgroundColor: AppColors.blue_012,
    borderBottomLeftRadius: ScaleFont(10),
    borderBottomRightRadius: ScaleFont(10),
  },
  deleteInsetShadow: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: ScaleFont(4),
    backgroundColor: AppColors.black_055,
    borderBottomLeftRadius: ScaleFont(10),
    borderBottomRightRadius: ScaleFont(10),
  },
});
