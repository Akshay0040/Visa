import React from 'react';
import {
  Modal,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
  Text,
  ViewStyle,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import { AppColors } from '../../common/Colors';

export interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  showCloseButton?: boolean;
  maxHeight?: number;
  children: React.ReactNode;
  sheetStyle?: ViewStyle;
}

const BottomSheet: React.FC<BottomSheetProps> = ({
  visible,
  onClose,
  title,
  showCloseButton = true,
  maxHeight,
  children,
  sheetStyle,
}) => (
  <Modal
    visible={visible}
    animationType="none"
    transparent
    presentationStyle="overFullScreen"
    onRequestClose={onClose}
  >
    <TouchableWithoutFeedback onPress={onClose}>
      <View style={styles.backdrop}>
        <TouchableWithoutFeedback>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={[styles.sheet, maxHeight ? { maxHeight } : undefined, sheetStyle]}
          >
            {showCloseButton && (
              <View style={styles.closeWrapper}>
                <TouchableOpacity style={styles.closeCircle} onPress={onClose}>
                  <Icon name="close" size={ScaleFont(22)} color={AppColors.black} />
                </TouchableOpacity>
              </View>
            )}

            {title && <Text style={styles.title}>{title}</Text>}

            {children}
          </KeyboardAvoidingView>
        </TouchableWithoutFeedback>
      </View>
    </TouchableWithoutFeedback>
  </Modal>
);

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: AppColors.black_066,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: AppColors.white,
    borderTopLeftRadius: ScaleFont(30),
    borderTopRightRadius: ScaleFont(30),
    paddingTop: ScaleFont(30),
    paddingHorizontal: ScaleFont(20),
    paddingBottom: ScaleFont(20),
  },
  closeWrapper: {
    alignItems: 'center',
    position: 'absolute',
    top: -ScaleFont(40),
    left: 0,
    right: 0,
  },
  closeCircle: {
    backgroundColor: AppColors.white,
    width: ScaleFont(34),
    height: ScaleFont(34),
    borderRadius: ScaleFont(17),
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: AppColors.black,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
  title: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(16),
    color: AppColors.blue_003,
    marginBottom: ScaleFont(16),
  },
});

export default BottomSheet;
