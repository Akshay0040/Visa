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
            <Icon name="close" size={ScaleFont(20)} color="#000000" />
          </TouchableOpacity>
        </View>
        <View style={styles.sheet}>
          <Text style={styles.title}>
            {safeName
              ? `Are you sure you want to remove ${safeName} from the application?`
              : 'Are you sure you want to remove this traveler from the application?'}
          </Text>
          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
              <Text style={styles.cancelText}>{t('Cancel')}</Text>
              <View style={styles.cancelInsetShadow} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.deleteButton} onPress={onConfirm}>
              <Text style={styles.deleteText}>{t('Remove')}</Text>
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
    backgroundColor: '#FFFFFF',
    width: ScaleFont(32),
    height: ScaleFont(32),
    borderRadius: ScaleFont(16),
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: ScaleFont(30),
    borderTopRightRadius: ScaleFont(30),
    paddingHorizontal: ScaleFont(30),
    paddingVertical: ScaleFont(30),
    alignItems: 'center',
  },
  title: {
    fontSize: ScaleFont(16),
    fontFamily: Fonts.PoppinsSemiBold,
    color: '#003669',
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
    borderColor: '#BDBFC1',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  cancelText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: '#00366B',
  },
  deleteButton: {
    flex: 1,
    height: ScaleFont(50),
    borderRadius: ScaleFont(10),
    backgroundColor: '#BB0F0C',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  deleteText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: '#FFFFFF',
  },
  cancelInsetShadow: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: ScaleFont(4),
    backgroundColor: '#BDBFC1',
    borderBottomLeftRadius: ScaleFont(10),
    borderBottomRightRadius: ScaleFont(10),
  },
  deleteInsetShadow: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: ScaleFont(4),
    backgroundColor: 'rgba(0,0,0,0.25)',
    borderBottomLeftRadius: ScaleFont(10),
    borderBottomRightRadius: ScaleFont(10),
  },
});
