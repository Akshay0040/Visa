import React, { useState } from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import { Images } from '../../assets/images';
import { AppColors } from '../../common/Colors';
import WhatsInThePriceModal from './WhatsInThePriceModal';

export type PriceTabType = 'included' | 'excluded';

export type PriceListItem = {
  title: string;
  description: string;
};

type Props = {
  inclusions?: unknown[];
  exclusions?: unknown[];
  onPressViewFullList?: () => void;
};

const DEFAULT_INCLUDED_ITEMS: PriceListItem[] = [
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
];

const DEFAULT_EXCLUDED_ITEMS: PriceListItem[] = [
  {
    title: 'Travel insurance',
    description: 'Travel insurance must be purchased separately',
  },
  {
    title: 'Courier charges',
    description: 'Document or passport courier services not included',
  },
];

const getTextValue = (
  value: unknown,
  keys: string[],
): string | undefined => {
  if (!value || typeof value !== 'object') return undefined;

  const record = value as Record<string, unknown>;
  for (const key of keys) {
    const fieldValue = record[key];
    if (typeof fieldValue === 'string' && fieldValue.trim()) {
      return fieldValue.trim();
    }
  }

  return undefined;
};

const toPriceItem = (
  value: unknown,
  fallbackDescription: string,
): PriceListItem | null => {
  if (typeof value === 'string') {
    const title = value.trim();
    return title ? { title, description: fallbackDescription } : null;
  }

  if (typeof value === 'number' || typeof value === 'boolean') {
    return {
      title: String(value),
      description: fallbackDescription,
    };
  }

  const title = getTextValue(value, [
    'title',
    'Title',
    'name',
    'Name',
    'label',
    'Label',
    'text',
    'Text',
    'value',
    'Value',
  ]);
  if (!title) return null;

  return {
    title,
    description:
      getTextValue(value, ['description', 'Description', 'subtitle', 'Subtitle']) ||
      fallbackDescription,
  };
};

const toPriceItems = (
  values: unknown[] | undefined,
  fallbackDescription: string,
) =>
  values
    ?.map(value => toPriceItem(value, fallbackDescription))
    .filter((item): item is PriceListItem => item !== null) || [];

const WhatsInThePriceCard: React.FC<Props> = ({
  inclusions,
  exclusions,
  onPressViewFullList,
}) => {
  const { t } = useTranslation();
  const [modalVisible, setModalVisible] = useState(false);
  const [activeTab, setActiveTab] = useState<PriceTabType>('included');

  const pdpIncludedItems = toPriceItems(
    inclusions,
    'Included in this visa service package.',
  );
  const pdpExcludedItems = toPriceItems(
    exclusions,
    'Not included in this visa service package.',
  );
  const includedItems =
    pdpIncludedItems.length > 0 ? pdpIncludedItems : DEFAULT_INCLUDED_ITEMS;
  const excludedItems =
    pdpExcludedItems.length > 0 ? pdpExcludedItems : DEFAULT_EXCLUDED_ITEMS;

  const items = activeTab === 'included' ? includedItems : excludedItems;
  const visibleItems = items.slice(0, 2);
  const showViewFullList = items.length > 2;

  return (
    <View style={styles.section}>
      <View style={styles.card}>
        <View style={styles.cardInner}>
          <View style={styles.header}>
            <Image
              source={Images.whatsInThePriceIcon}
              style={styles.icon}
              resizeMode="contain"
            />
            <Text style={styles.title}>
              {t('whats_in_the_price')}
            </Text>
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
              {activeTab === 'included' && <View style={styles.tabIndicator} />}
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
              {activeTab === 'excluded' && <View style={styles.tabIndicator} />}
            </TouchableOpacity>
          </View>}

          <View style={styles.cards}>
            {visibleItems.map((item, idx) => (
              <View key={`${activeTab}-${idx}-${item.title}`} style={[styles.infoCard, activeTab === 'excluded' && styles.excludedCard]}>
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
          </View>
        </View>

        {showViewFullList && (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => {
              setModalVisible(true);
              onPressViewFullList?.();
            }}
            style={styles.footer}
          >
            <View style={styles.footerDivider} />
            <Text style={styles.footerText}>
              {t('view_full_list')}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <WhatsInThePriceModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        includedItems={includedItems}
        excludedItems={excludedItems}
        onViewFullList={() => {
          setModalVisible(false);
          onPressViewFullList?.();
        }}
      />
    </View>
  );
};

export default WhatsInThePriceCard;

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
    gap: ScaleFont(10),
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
  title: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(16),
    color: AppColors.blue_003,
    textAlign: 'center',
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
    backgroundColor: AppColors.black_053,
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
