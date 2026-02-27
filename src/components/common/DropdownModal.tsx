import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  Image,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import { AppColors } from '../../common/Colors';
import { Images } from '../../assets/images';

export type Option = { value: string; label?: string; flag?: string };

type Props = {
  visible: boolean;
  onClose: () => void;
  title?: string;
  options: Option[];
  initialSelected?: string;
  onApply: (value: string) => void;
};

const DropdownModal: React.FC<Props> = ({
  visible,
  onClose,
  title,
  options,
  initialSelected,
  onApply,
}) => {
  const [draft, setDraft] = useState<string | null>(initialSelected ?? null);

  useEffect(() => {
    if (visible) setDraft(initialSelected ?? null);
  }, [visible, initialSelected]);

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />

        <View style={styles.stack}>
          <View style={styles.closeCircle}>
            <TouchableOpacity onPress={onClose} activeOpacity={0.85} style={styles.closeBtn}>
              <Image source={Images.closeTravelDetailsIcon} style={styles.closeBtnIcon} />
            </TouchableOpacity>
          </View>

          <View style={styles.sheet}>
            <View style={styles.sheetInner}>
              <View style={styles.headerRow}>
                <Text style={styles.title}>{title}</Text>
              </View>

              <View style={styles.list}>
                {options.map(opt => (
                  <TouchableOpacity
                    key={opt.value}
                    style={styles.row}
                    activeOpacity={0.85}
                    onPress={() => setDraft(opt.value)}
                  >
                    <Text style={styles.label}>{opt.label ?? opt.value}</Text>
                    <View style={[styles.checkbox, draft === opt.value ? styles.checkboxOn : styles.checkboxOff]}>
                      {draft === opt.value ? <MaterialIcons name="check" size={ScaleFont(12)} color={AppColors.white} /> : null}
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.footer}>
              <TouchableOpacity
                style={styles.continue}
                activeOpacity={0.9}
                onPress={() => {
                  onApply(draft ?? '');
                }}
              >
                <Text style={styles.continueText}>Continue</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default DropdownModal;

const styles = StyleSheet.create({
  overlay: { flex: 1 },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  stack: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'flex-end' },
  closeCircle: { backgroundColor: AppColors.white, borderRadius: ScaleFont(100), padding: ScaleFont(10), marginBottom: ScaleFont(10) },
  closeBtn: { width: ScaleFont(18), height: ScaleFont(18), alignItems: 'center', justifyContent: 'center' },
  sheet: { width: '100%', backgroundColor: AppColors.white, borderTopLeftRadius: ScaleFont(30), borderTopRightRadius: ScaleFont(30), overflow: 'hidden' },
  sheetInner: { paddingTop: ScaleFont(30), paddingHorizontal: ScaleFont(30), paddingBottom: ScaleFont(20), gap: ScaleFont(20) },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontFamily: Fonts.PoppinsSemiBold, fontSize: ScaleFont(16), color: AppColors.blue_003 },
  list: { gap: ScaleFont(24) },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { fontFamily: Fonts.PoppinsRegular, fontSize: ScaleFont(14), color: AppColors.blue_003 },
  closeBtnIcon: { width: ScaleFont(8), height: ScaleFont(8), resizeMode: 'contain' },
  checkbox: { width: ScaleFont(16), height: ScaleFont(16), borderRadius: ScaleFont(4), alignItems: 'center', justifyContent: 'center' },
  checkboxOn: { backgroundColor: AppColors.blue_001 },
  checkboxOff: { backgroundColor: AppColors.blue_012 },
  footer: { borderTopWidth: 1, borderTopColor: AppColors.blue_002, paddingTop: ScaleFont(10), paddingBottom: ScaleFont(20), paddingHorizontal: ScaleFont(30), backgroundColor: AppColors.white },
  continue: { height: ScaleFont(50), borderRadius: ScaleFont(10), backgroundColor: AppColors.blue_001, alignItems: 'center', justifyContent: 'center', borderBottomWidth: ScaleFont(4), borderBottomColor: 'rgba(0,0,0,0.25)' },
  continueText: { fontFamily: Fonts.PoppinsMedium, fontSize: ScaleFont(14), color: AppColors.white },
});
