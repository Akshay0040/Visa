// @refresh reset
import {
  Animated,
  Easing,
  Image,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { Text } from 'react-native-paper';
import { Fonts } from '../../common/Fonts';
import { ScaleFont } from '../../common/ScaleFonts';
import type { FaqItem } from '../../services/visaInfoService';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Images } from '../../assets/images';
import { AppColors } from '../../common/Colors';
import { trackEvent } from '../../analytics/tracker';
import { EventConstants } from '../../common/EventsConstant';

type Props = {
  items: {
    code?: string;
    name?: string;
    faqs?: FaqItem[];
  };
};

const DURATION = 600;

const FaqSectionCountry: React.FC<Props> = ({ items }) => {
  const { t } = useTranslation();
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const toggleItem = async (item: FaqItem, index: number) => {
    const params = {
      faq_id: item?.order,
      destination: 'Test',
    };
    await trackEvent(EventConstants.VISA_FAQ_OPEN, params);
    setExpandedIndex(expandedIndex === index ? null : index);
  };
  const faqItems = items.faqs || [];

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>{t('faqs')}</Text>
      {faqItems.map((item, idx) => (
        <FaqItem
          key={idx}
          item={item}
          isOpen={expandedIndex === idx}
          onToggle={() => toggleItem(item, idx)}
        />
      ))}
    </View>
  );
};

// --- FaqItem with fade animation ---
const FaqItem: React.FC<{
  item: FaqItem;
  isOpen: boolean;
  onToggle: () => void;
}> = ({ item, isOpen, onToggle }) => {
  const opacityAnim = useRef(new Animated.Value(isOpen ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(opacityAnim, {
      toValue: isOpen ? 1 : 0,
      duration: DURATION,
      easing: isOpen ? Easing.out(Easing.ease) : Easing.in(Easing.ease),
      useNativeDriver: true, // smooth native animation
    }).start();
  }, [isOpen]);

  return (
    <View style={styles.accordionItem}>
      <TouchableOpacity
        style={styles.header}
        onPress={onToggle}
        activeOpacity={0.7}
      >
        <Text style={styles.question}>{item.question}</Text>
        <Animated.View
          style={[
            styles.arrowContainer,
            {
              transform: [
                {
                  rotate: isOpen ? '180deg' : '0deg',
                },
                { translateY: ScaleFont(-2) },
              ],
            },
          ]}
        >
          <Image
            source={Images.faqDropdownIcon}
            style={styles.downArrowIcon}
          />
        </Animated.View>
      </TouchableOpacity>

      {isOpen && <Text style={styles.answer}>{item.answer}</Text>}

      <View style={styles.bottomBorder} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: ScaleFont(28),
    paddingVertical: ScaleFont(10),
    marginVertical: ScaleFont(10),
  },
  heading: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(16),
    color: AppColors.blue_004,
    marginBottom: ScaleFont(8),
  },
  accordionItem: {
    backgroundColor: AppColors.white,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: ScaleFont(12),
    paddingRight: ScaleFont(4),
  },
  question: {
    flex: 1,
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: AppColors.blue_004,
    paddingRight: ScaleFont(8),
  },
  arrowContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  downArrowIcon: {
    width: ScaleFont(12),
    height: ScaleFont(12),
    resizeMode: 'contain',
  },
  animatedContainer: {
    paddingVertical: ScaleFont(8),
  },
  answer: {
    fontFamily: Fonts.PoppinsRegular,
    fontWeight: '500',
    fontSize: ScaleFont(12),
    color: AppColors.blue_004,
    lineHeight: ScaleFont(18),
  },
  bottomBorder: {
    height: ScaleFont(1),
    backgroundColor: AppColors.white_009,
  },
});

export default FaqSectionCountry;
