import React, { useState } from 'react';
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
import { PriceTabType } from './WhatsInThePriceCard';

type Props = {
  visible: boolean;
  onClose: () => void;
  onViewFullList?: () => void;
};

const WhatsInThePriceModal: React.FC<Props> = ({ visible, onClose }) => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<PriceTabType>('included');

  const includedItems = [
    {
      title: 'Document checklist',
      description: 'We review your document for completeness and correctness before submission',
    },
    {
      title: 'Document verification',
      description: 'We review your document for completeness and correctness before submission',
    },
    {
      title: 'Application form filling assistance',
      description: 'We review your document for completeness and correctness before submission',
    },
    {
      title: 'Service charges',
      description: 'We review your document for completeness and correctness before submission',
    },
    {
      title: 'All taxes',
      description: 'We review your document for completeness and correctness before submission',
    },
  ];

  const excludedItems = [
    {
      title: 'Travel insurance',
      description: 'Travel insurance must be purchased separately',
    },
    {
      title: 'Courier charges',
      description: 'Document or passport courier services not included',
    },
    {
      title: 'Application form filling assistance',
      description: 'We review your document for completeness and correctness before submission',
    },
    {
      title: 'Application form filling assistance',
      description: 'We review your document for completeness and correctness before submission',
    },
  ];

  const items = activeTab === 'included' ? includedItems : excludedItems;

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
                    source={Images.whatsInThePriceIcon}
                    style={styles.icon}
                    resizeMode="contain"
                  />
                <View style={styles.titleBlock}>
                  <Text style={styles.title}>
                    {t('whats_in_the_price')}
                  </Text>
                </View>
              </View>

              {excludedItems.length > 0 && <View style={styles.tabMenu}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  style={styles.tab}
                  onPress={() => setActiveTab('included')}
                >
                  <Text
                    style={[
                      styles.tabText,
                      activeTab === 'included' && styles.tabTextActive,
                    ]}
                  >
                    {t('included')}
                  </Text>
                  {activeTab === 'included' && (
                    <View style={styles.tabIndicator} />
                  )}
                </TouchableOpacity>
                <TouchableOpacity
                  activeOpacity={0.8}
                  style={styles.tab}
                  onPress={() => setActiveTab('excluded')}
                >
                  <Text
                    style={[
                      styles.tabText,
                      activeTab === 'excluded' && styles.tabTextActive,
                    ]}
                  >
                    {t('excluded')}
                  </Text>
                  {activeTab === 'excluded' && (
                    <View style={styles.tabIndicator} />
                  )}
                </TouchableOpacity>
              </View>}

              <ScrollView
              style={{flex: 1}}
                contentContainerStyle={styles.cards}
                showsVerticalScrollIndicator={false}
              >
                {items.map((item, idx) => (
                  <View
                    key={`${activeTab}-${idx}-${item.title}`}
                    style={[styles.infoCard, activeTab === 'excluded' && styles.excludedCard]}
                  >
                    <View style={styles.cardHeader}>
                      <Image
                        source={activeTab === 'included' ? Images.insuranceTickIcon : Images.excludedIcon}
                        style={styles.checkIcon}
                        resizeMode="contain"
                      />
                      <Text style={styles.cardTitle}>{item.title}</Text>
                    </View>
                    <Text style={styles.cardDescription}>{item.description}</Text>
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
                <Text style={styles.ctaText}>{t('got_it')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default WhatsInThePriceModal;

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
    borderTopLeftRadius: ScaleFont(26),
    borderTopRightRadius: ScaleFont(26),
    overflow: 'hidden',
  },
  sheetContent: {
    flex: 1,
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
  iconWrap: {
    width: ScaleFont(36),
    height: ScaleFont(36),
    borderRadius: ScaleFont(14),
    padding: ScaleFont(12),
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
  },
  title: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(18),
    color: AppColors.blue_037,
    textAlign: 'left',
  },
  tabMenu: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: AppColors.white_002,
    height: ScaleFont(29),
  },
  tab: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: ScaleFont(6),
  },
  tabText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(14),
    color: AppColors.black_006,
  },
  tabTextActive: {
    color: AppColors.blue_001,
  },
  tabIndicator: {
    position: 'absolute',
    bottom: -1,
    left: '0%',
    right: '0%',
    height: 2,
    backgroundColor: AppColors.blue_001,
    borderRadius: ScaleFont(40),
    top: ScaleFont(23),
  },
  cards: {
    gap: ScaleFont(16),
    paddingBottom: ScaleFont(10),
  },
  infoCard: {
    backgroundColor: AppColors.green_001,
    borderRadius: ScaleFont(14),
    padding: ScaleFont(14),
    gap: ScaleFont(8),
  },
  excludedCard: {
    backgroundColor: AppColors.white_003,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(10),
  },
  checkIcon: {
    width: ScaleFont(14),
    height: ScaleFont(14),
  },
  cardTitle: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: AppColors.blue_003,
  },
  cardDescription: {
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
