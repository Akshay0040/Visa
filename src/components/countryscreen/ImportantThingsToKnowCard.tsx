import React, { useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import { Images } from '../../assets/images';
import ImportantThingsToKnowModal from './ImportantThingsToKnowModal';
import { AppColors } from '../../common/Colors';

type Props = {
  onPressViewAllTerms?: () => void;
};

const ImportantThingsToKnowCard: React.FC<Props> = ({ onPressViewAllTerms }) => {
  const { t } = useTranslation();
  const [modalVisible, setModalVisible] = useState(false);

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
    <View style={styles.section}>
      <View style={styles.card}>
        <View style={styles.cardInner}>
          <View style={styles.header}>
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

          <View style={styles.cards}>
            {cards.map((text, idx) => (
              <View key={`${idx}-${text}`} style={styles.infoCard}>
                <View style={styles.leftAccent} />
                <Text style={styles.infoText}>{text}</Text>
              </View>
            ))}
          </View>
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => {
            setModalVisible(true);
            onPressViewAllTerms?.();
          }}
          style={styles.footer}
        >
          <View style={styles.footerDivider} />
          <Text style={styles.footerText}>
            {t('view_all_terms', { defaultValue: 'View all terms' })}
          </Text>
        </TouchableOpacity>
      </View>

      <ImportantThingsToKnowModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onViewAllTerms={() => {
          setModalVisible(false);
          onPressViewAllTerms?.();
        }}
      />
    </View>
  );
};

export default ImportantThingsToKnowCard;

const styles = StyleSheet.create({
  section: {
    paddingHorizontal: ScaleFont(28),
    paddingVertical: ScaleFont(10),
    marginVertical: ScaleFont(10),
  },
  card: {
    backgroundColor: AppColors.white,
    borderRadius: ScaleFont(26),
    borderWidth: 2,
    borderColor: AppColors.blue_007,
    overflow: 'hidden',
  },
  cardInner: {
    paddingTop: ScaleFont(20),
    paddingHorizontal: ScaleFont(20),
    paddingBottom: ScaleFont(20),
    gap: ScaleFont(20),
  },
  header: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: ScaleFont(14),
  },
  iconWrap: {
    width: ScaleFont(36),
    height: ScaleFont(36),
    borderRadius: ScaleFont(14),
    padding: ScaleFont(7),
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { width: ScaleFont(36), height: ScaleFont(36) },
  titleBlock: { alignItems: 'center', justifyContent: 'center', gap: ScaleFont(4) },
  title: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(16),
    color: AppColors.blue_003,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    lineHeight: ScaleFont(16),
    color: AppColors.black_015,
    textAlign: 'center',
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
    backgroundColor: 'rgba(230,242,255,0.3)',
    paddingBottom: ScaleFont(12),
    paddingTop: ScaleFont(12),
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomLeftRadius: ScaleFont(20),
    borderBottomRightRadius: ScaleFont(20),
  },
  footerDivider: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: -1,
    height: 1,
    backgroundColor: AppColors.black_003,
  },
  footerText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: AppColors.blue_001,
    textAlign: 'center',
  },
});

