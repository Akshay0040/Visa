import {
  Image,
  StyleSheet,
  View,
  TouchableOpacity,
  Animated,
  Easing,
  Platform,
} from 'react-native';
import { Text } from 'react-native-paper';
import { Fonts } from '../../common/Fonts';
import { ScaleFont } from '../../common/ScaleFonts';
import type { FaqItem } from '../../services/visaInfoService';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import ApiService from '../../services/ApiService';


type Props = { items: any[] };

const DURATION = 600;

const FaqSectionCountry: React.FC<Props> = ({ items }) => {
  const { t } = useTranslation();
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const toggleItem = (index: number) => {
    setExpandedIndex(expandedIndex === index ? null : index);
  };
    const [faqItems, setFaqItems] = useState<FaqItem[]>([]);



  useEffect(() => {
    async function fetchFaqs() {
      try {
        // Replace with your actual props/params
        const res: any = await ApiService.request(
          "countries/FAQs?SKUId=690a0f99c3599f253833c8eb&CountryCode="+items.code,
          "",
          "GET"
        );
        // Flatten the response to a single list if only one category,
        // Or adjust if you want categories shown
        const allItems = res?.response?.flatMap((cat: any) => cat.items) || [];
        setFaqItems(allItems);
      } catch (e) {
        // setError("Failed to fetch FAQs");
      } finally {
        // setLoading(false);
      }
    }
    fetchFaqs();
  }, []);
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>{t("faqs")}</Text>
      {faqItems.map((item, idx) => (
        <FaqItem
          key={idx}
          item={item}
          isOpen={expandedIndex === idx}
          onToggle={() => toggleItem(idx)}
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
      <TouchableOpacity style={styles.header} onPress={onToggle} activeOpacity={0.7}>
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
            source={require('../../assets/faqDropdown.png')}
            style={styles.downArrowIcon}
          />
        </Animated.View>
      </TouchableOpacity>

      {/* Fade Animated container */}
      {/* <Animated.View
        style={[
          styles.animatedContainer,
          {
            opacity: opacityAnim,
            transform: [
              {
                translateY: opacityAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-5, 0], // small slide with fade
                }),
              },
            ],
          },
        ]}
      > */}
      {isOpen && <Text style={styles.answer}>{item.answer}</Text>}
      {/* </Animated.View> */}

      <View style={styles.bottomBorder} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: ScaleFont(28),
    paddingVertical: ScaleFont(10),
    marginVertical: ScaleFont(10),
    marginBottom: Platform.OS==="ios"?ScaleFont(80):ScaleFont(30)
  },
  heading: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(16),
    color: '#003669',
    marginBottom: ScaleFont(8),
  },
  accordionItem: {
    backgroundColor: '#fff',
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
    color: '#003669',
    paddingRight: ScaleFont(8),
  },
  arrowContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  downArrowIcon: {
    width: ScaleFont(15),
    height: ScaleFont(15),
    resizeMode: 'contain',
  },
  animatedContainer: {
    paddingVertical: ScaleFont(8),
  },
  answer: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: '#003669',
    lineHeight: ScaleFont(18),
  },
  bottomBorder: {
    height: ScaleFont(1),
    backgroundColor: '#F2F2F2',
  },
});

export default FaqSectionCountry;