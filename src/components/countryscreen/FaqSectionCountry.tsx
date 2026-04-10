import {
  Animated,
  Easing,
  Image,
  LayoutChangeEvent,
  Platform,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { Text } from 'react-native-paper';
import { Fonts } from '../../common/Fonts';
import { ScaleFont } from '../../common/ScaleFonts';
import type { FaqItem } from '../../services/visaInfoService';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import ApiService from '../../services/ApiService';
import LinearGradient from 'react-native-linear-gradient';
import FastImage from '@d11/react-native-fast-image';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigations/AppNavigator';
import { Text as RNText } from 'react-native';
import Svg, {
  Defs,
  LinearGradient as SvgLinearGradient,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { Images } from '../../assets/images';
import { AppColors } from '../../common/Colors';
import { trackEvent } from '../../analytics/tracker';
import { EventConstants } from '../../common/EventsConstant';

type Props = {
  items: {
    code?: string;
  };
};

const DURATION = 600;

type NavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'InspireScreen'
>;

const FaqSectionCountry: React.FC<Props> = ({ items }) => {
  const { t } = useTranslation();
  const BORDER_RADIUS = ScaleFont(22);
  const BORDER_STROKE = ScaleFont(1);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const toggleItem = async (item: FaqItem, index: number) => {
    const params = {
      faq_id: item?.order,
      destination: 'Test',
    };
    await trackEvent(EventConstants.VISA_FAQ_OPEN, params);
    setExpandedIndex(expandedIndex === index ? null : index);
  };
  const [faqItems, setFaqItems] = useState<FaqItem[]>([]);

  const navigation = useNavigation<NavigationProp>();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const [textWidth, setTextWidth] = useState(0);
  const [buttonLayout, setButtonLayout] = useState({ width: 0, height: 0 });
  const gradientText = t('ask_anything_about_german_visa');
  const handleButtonLayout = useCallback(
    ({ nativeEvent }: LayoutChangeEvent) => {
      const { width, height } = nativeEvent.layout;
      setButtonLayout(prev =>
        prev.width === width && prev.height === height
          ? prev
          : { width, height },
      );
    },
    [],
  );


  useEffect(() => {
    async function fetchFaqs() {
      try {
        // Replace with your actual props/params
        const res: any = await ApiService.request(
          'v1/visa/countries/faqs?skuid=690a0f99c3599f253833c8eb&countryCode=' +
            (items.code || ''),
          '',
          'GET',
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

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.9,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 3,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  const handlePress = () => {
    navigation.navigate('InspireScreen', { fromLauncher: true });
  };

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

      <View style={{ alignSelf: 'center', marginTop: ScaleFont(20) }}>
        <TouchableOpacity
          onPress={handlePress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          activeOpacity={0.9}
        >
          <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <View style={styles.buttonContainer}>
              {/* Soft glow shadow - single layer with blur effect */}
              <LinearGradient
                colors={[AppColors.purple_014, AppColors.cyan_003]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.glowShadow}
              />

              {/* Gradient Border Button */}
              <View
                style={[styles.gradientBorderRow, { borderRadius: BORDER_RADIUS }]}
                onLayout={handleButtonLayout}
              >
                {buttonLayout.width > 0 && buttonLayout.height > 0 && (
                  <Svg
                    pointerEvents="none"
                    style={styles.svgBorder}
                    width={buttonLayout.width}
                    height={buttonLayout.height}
                  >
                    <Defs>
                      <SvgLinearGradient
                        id="buttonBorderGradient"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="1"
                      >
                        <Stop offset="0" stopColor={AppColors.purple_001} stopOpacity="1" />
                        <Stop offset="1" stopColor={AppColors.cyan_001} stopOpacity="1" />
                      </SvgLinearGradient>
                    </Defs>
                      <Rect
                        x={BORDER_STROKE / 2}
                        y={BORDER_STROKE / 2}
                        width={buttonLayout.width - BORDER_STROKE}
                        height={buttonLayout.height - BORDER_STROKE}
                        rx={BORDER_RADIUS}
                        ry={BORDER_RADIUS}
                        stroke="url(#buttonBorderGradient)"
                        strokeWidth={BORDER_STROKE}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        fill="transparent"
                      />
                  </Svg>
                )}
                <View
                  style={[
                    styles.innerRow,
                    {
                      borderRadius: BORDER_RADIUS - ScaleFont(2),
                      margin: BORDER_STROKE,
                    },
                  ]}
                >
                  <FastImage
                    style={styles.rowIcon}
                    source={Images.inspireMeIcon}
                  />
                  {/* <Text style={styles.rowText}>
                    {t('ask_anything_about_german_visa')}
                  </Text> */}
                  <View style={styles.textWrapper}>
                    {/* Hidden text to measure width */}
                    <RNText
                      style={[
                        styles.hiddenText,
                        {
                          fontSize: ScaleFont(12),
                          fontFamily: Fonts.PoppinsMedium,
                        },
                      ]}
                      onLayout={e => setTextWidth(e.nativeEvent.layout.width)}
                    >
                      {gradientText}
                    </RNText>

                    {textWidth > 0 && (
                      <Svg
                        height={ScaleFont(20)}
                        width={textWidth + ScaleFont(4)}
                      >
                        <Defs>
                          <SvgLinearGradient
                            id="grad"
                            x1="0"
                            y1="0"
                            x2="1"
                            y2="0"
                          >
                            <Stop
                              offset="0"
                              stopColor={AppColors.purple_001}
                              stopOpacity="1"
                            />
                            <Stop
                              offset="1"
                              stopColor={AppColors.blue_034}
                              stopOpacity="1"
                            />
                          </SvgLinearGradient>
                        </Defs>
                        <SvgText
                          fill="url(#grad)"
                          fontSize={ScaleFont(12)}
                          fontWeight="700"
                          x="0"
                          y={ScaleFont(13)}
                          fontFamily={Fonts.PoppinsMedium}
                        >
                          {gradientText}
                        </SvgText>
                      </Svg>
                    )}
                  </View>
                </View>
              </View>
            </View>
          </Animated.View>
        </TouchableOpacity>
      </View>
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
    marginBottom: Platform.OS === 'ios' ? ScaleFont(80) : ScaleFont(100),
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
  buttonContainer: {
    position: 'relative',
    marginBottom: ScaleFont(30),
  },
  gradientShadow: {
    position: 'absolute',
    top: ScaleFont(-4), // Extend above the button
    left: ScaleFont(-6), // Extend to the left
    right: ScaleFont(-6), // Extend to the right
    bottom: ScaleFont(-8), // Extend more at the bottom for depth
    borderRadius: ScaleFont(32),
    opacity: 0.5,
    zIndex: -1,
  },
  // Soft glow shadow
  glowShadow: {
    position: 'absolute',
    top: ScaleFont(-2.5),
    left: ScaleFont(-2.5),
    right: ScaleFont(-2.5),
    bottom: ScaleFont(-2.5),
    borderRadius: ScaleFont(31),
    zIndex: -1,
    opacity: 0.4, // 👈 much lighter glow
  },
  gradientBorderRow: {
    borderRadius: ScaleFont(30),
    padding: ScaleFont(1),
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowColor: AppColors.purple_001,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 2,
      },
      android: {
        elevation: 0,
      },
    }),
  },
  svgBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: -1,
  },
  innerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.white, // white background
    borderRadius: ScaleFont(30),
    paddingVertical: ScaleFont(2),
    paddingHorizontal: ScaleFont(10),
  },

  rowIcon: {
    width: ScaleFont(35),
    height: ScaleFont(35),
    resizeMode: 'contain',
  },
  rowText: {
    fontSize: ScaleFont(13),
    fontFamily: Fonts.PoppinsSemiBold,
    color: AppColors.blue_004,
  },
  textWrapper: {
    flexShrink: 1, // prevent overflow
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: ScaleFont(2),
  },
  hiddenText: {
    position: 'absolute',
    opacity: 0,
  },
});

export default FaqSectionCountry;
