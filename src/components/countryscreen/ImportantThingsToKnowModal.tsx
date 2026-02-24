import React from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useTranslation } from 'react-i18next';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import { Images } from '../../assets/images';
import { AppColors } from '../../common/Colors';

type Props = {
  visible: boolean;
  onClose: () => void;
  onViewAllTerms?: () => void;
};

const ImportantThingsToKnowModal: React.FC<Props> = ({
  visible,
  onClose,
  onViewAllTerms,
}) => {
  const { t } = useTranslation();

  const cards = [
    t('important_things_card_1', {
      defaultValue:
        'Decisions are made by the embassy. We assist but cannot influence the final outcome.',
    }),
    t('important_things_card_2', {
      defaultValue:
        'Fees are strictly non-refundable once the application is submitted to authorities.',
    }),
    t('important_things_card_3', {
      defaultValue:
        'Processing timelines are indicative and may vary due to embassy workload, public holidays, or additional document requests.',
    }),
  ];

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={styles.modalRoot}>
        <Pressable style={styles.backdrop} onPress={onClose} />

        <View style={styles.stack}>
          <View style={styles.closeCircle}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={onClose}
              style={styles.closeButton}
            >
              <Icon name="close" size={ScaleFont(16)} color={AppColors.blue_003} />
            </TouchableOpacity>
          </View>

          <View style={styles.sheet}>
            <View style={styles.sheetContent}>
              <View style={styles.headerRow}>
                <Image
                  source={Images.importantThingsToKnowIcon}
                  style={styles.icon}
                  resizeMode="contain"
                />
                <View style={styles.titleBlock}>
                  <Text style={styles.title}>
                    {t('important_things_to_know', {
                      defaultValue: 'Important things to know',
                    })}
                  </Text>
                  <Text style={styles.subtitle}>
                    {t('important_things_subtitle', {
                      defaultValue: 'A few things to know before you continue',
                    })}
                  </Text>
                </View>
              </View>

              <ScrollView contentContainerStyle={styles.cards} showsVerticalScrollIndicator={false}>
                {cards.map((text, idx) => (
                  <View key={`${idx}-${text}`} style={styles.infoCard}>
                    <View style={styles.leftAccent} />
                    <Text style={styles.infoText}>{text}</Text>
                  </View>
                ))}
              </ScrollView>
            </View>

            <View style={styles.footer}>
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={onClose}
                style={styles.cta}
              >
                <Text style={styles.ctaText}>
                  {t('got_it', { defaultValue: 'Got it' })}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default ImportantThingsToKnowModal;

const styles = StyleSheet.create({
  modalRoot: { flex: 1 },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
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
    borderTopLeftRadius: ScaleFont(26),
    borderTopRightRadius: ScaleFont(26),
    overflow: 'hidden',
    maxHeight: '85%',
  },
  sheetContent: {
    paddingTop: ScaleFont(24),
    paddingHorizontal: ScaleFont(20),
    paddingBottom: ScaleFont(20),
    gap: ScaleFont(20),
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(12),
  },
  iconContainer: {
    width: ScaleFont(44),
    height: ScaleFont(44),
    borderRadius: ScaleFont(12),
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    width: ScaleFont(36),
    height: ScaleFont(36),
  },
  titleBlock: {
    flex: 1,
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: ScaleFont(2),
  },
  title: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(18),
    color: AppColors.blue_037,
    textAlign: 'left',
  },
  subtitle: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    lineHeight: ScaleFont(16),
    color: AppColors.black_025,
    textAlign: 'left',
  },
  cards: { gap: ScaleFont(14) },
  infoCard: {
    backgroundColor: AppColors.blue_036,
    borderRadius: ScaleFont(14),
    padding: ScaleFont(14),
    overflow: 'hidden',
    position: 'relative',
  },
  leftAccent: {
    position: 'absolute',
    left: 0,
    top: ScaleFont(15),
    width: ScaleFont(4),
    height: ScaleFont(16),
    backgroundColor: AppColors.blue_001,
    borderTopRightRadius: ScaleFont(100),
    borderBottomRightRadius: ScaleFont(100),
  },
  infoText: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    lineHeight: ScaleFont(16),
    color: AppColors.black_011,
  },
  footer: {
    paddingTop: 0,
    paddingBottom: ScaleFont(24),
    paddingHorizontal: ScaleFont(20),
    gap: ScaleFont(12),
  },
  footerDivider: {
    height: 1,
    backgroundColor: AppColors.black_003,
    width: '100%',
    marginBottom: ScaleFont(4),
  },
  footerLinkWrap: {
    alignSelf: 'center',
    paddingVertical: ScaleFont(4),
  },
  footerLinkText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: AppColors.blue_001,
    textAlign: 'center',
  },
  cta: {
    height: ScaleFont(50),
    borderRadius: ScaleFont(10),
    backgroundColor: AppColors.blue_001,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: ScaleFont(4),
    borderBottomColor: 'rgba(0,0,0,0.25)',
    marginBottom: ScaleFont(40)
  },
  ctaText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(14),
    color: AppColors.white,
  },
});
