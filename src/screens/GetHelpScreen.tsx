import React, { useMemo } from 'react';
import {
  Alert,
  I18nManager,
  Image,
  ImageSourcePropType,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { Fonts } from '../common/Fonts';
import { ScaleFont } from '../common/ScaleFonts';
import { RootStackParamList } from '../navigations/AppNavigator';
import { Images } from '../assets/images';
import { AppColors } from '../common/Colors';
import { trackEvent } from '../analytics/tracker';
import { EventConstants } from '../common/EventsConstant';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

type HelpAction =
  | { type: 'url'; value: string }
  | { type: 'phone'; value: string }
  | { type: 'email'; value: string; subject?: string }
  | { type: 'whatsapp'; value: string; message?: string }
  | {
    type: 'screen';
    screen: keyof RootStackParamList;
    params?: RootStackParamList[keyof RootStackParamList];
  };

type HelpCard = {
  id: string;
  title: string;
  subtitle: string;
  meta?: string;
  icon: string;
  iconColor: string;
  backgroundColor: string;
  accentColor: string;
  iconImage?: ImageSourcePropType;
  action?: HelpAction;
};

type HelpSection = {
  id: string;
  title: string;
  cards: HelpCard[];
};

const buildHelpSections = (t: (key: string) => string): HelpSection[] => [
  {
    id: 'quick',
    title: t('get_help.quick_assistance'),
    cards: [
      {
        id: 'whatsapp',
        title: t('get_help.whatsapp_title'),
        subtitle: t('get_help.whatsapp_subtitle'),
        icon: 'logo-whatsapp',
        iconColor: AppColors.green_014,
        backgroundColor: AppColors.green_001,
        accentColor: AppColors.green_006,
        iconImage: Images.whatsappIcon,
        meta: '+971 8000-123-456',
        action: {
          type: 'whatsapp',
          value: '9718000123456',
          message: 'Hello Musafir, I need some help with my visa application.',
        },
      },
      {
        id: 'chat',
        title: t('get_help.live_chat_title'),
        subtitle: t('get_help.live_chat_subtitle'),
        icon: 'chatbubble-ellipses-outline',
        iconColor: AppColors.blue_070,
        backgroundColor: AppColors.blue_043,
        accentColor: AppColors.white_020,
        iconImage: Images.liveChatIcon,
        action: {
          type: 'screen',
          screen: 'InspireScreen',
          params: { fromLauncher: true },
        },
      },
      {
        id: 'call',
        title: t('get_help.call_title'),
        subtitle: t('get_help.call_subtitle'),
        meta: '+91 8000-123-456',
        icon: 'call',
        iconColor: AppColors.blue_071,
        backgroundColor: AppColors.blue_002,
        accentColor: AppColors.blue_044,
        iconImage: Images.phoneIcon,
        action: {
          type: 'phone',
          value: '+918000123456',
        },
      },
    ],
  },
  {
    id: 'other',
    title: t('get_help.other_ways'),
    cards: [
      {
        id: 'contact-form',
        title: t('get_help.contact_form_title'),
        subtitle: t('get_help.contact_form_subtitle'),
        icon: 'document-text-outline',
        iconColor: AppColors.purple_011,
        backgroundColor: AppColors.purple_012,
        accentColor: AppColors.purple_013,
        iconImage: Images.documentIcon,
        action: {
          type: 'screen',
          screen: 'RequestCallbackScreen',
          params: {
            visaAvailable: true,
            headerTitle: t('get_help.contact_form_title'),
          },
        },
      },
      {
        id: 'email',
        title: t('get_help.email_title'),
        subtitle: 'visa@musafir.com',
        meta: t('get_help.email_meta'),
        icon: 'mail-outline',
        iconColor: AppColors.red_018,
        backgroundColor: AppColors.red_019,
        accentColor: AppColors.red_020,
        iconImage: Images.emailIcon,
        action: {
          type: 'email',
          value: 'visa@musafir.com',
          subject: 'Musafir Visa support',
        },
      },
    ],
  },
];

const GetHelpScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { t } = useTranslation();
  const helpSections = useMemo(() => buildHelpSections(t), [t]);
  const quickSection = helpSections.find(section => section.id === 'quick');
  const otherSection = helpSections.find(section => section.id === 'other');

  const openURLWithFallback = async (urls: (string | undefined)[]) => {
    for (const url of urls) {
      if (!url) continue;
      try {
        const supported = await Linking.canOpenURL(url);
        if (supported) {
          await Linking.openURL(url);
          return;
        }
      } catch {
        // try next url in list
      }
    }

    Alert.alert(
      'Unavailable',
      'This action is not supported on your device. Please try a different option.',
    );
  };

  const handleContactPress = (
    iconName: string,
    value: string,
    extraMessage?: string,
  ) => {
    if (iconName.includes('whatsapp')) {
      const phoneNumber = value.replace(/[^\d+]/g, '');
      const baseUrl = `https://wa.me/${phoneNumber}`;
      const url = extraMessage
        ? `${baseUrl}?text=${encodeURIComponent(extraMessage)}`
        : baseUrl;
      Linking.openURL(url);
    } else if (iconName.includes('call') || iconName.includes('phone')) {
      const phoneNumber = value.replace(/[^\d+]/g, '');
      Linking.openURL(`tel:${phoneNumber}`);
    } else if (iconName.includes('mail') || iconName.includes('email') || iconName.includes('gmail')) {
      const mailtoUrl = extraMessage
        ? `mailto:${value}?subject=${encodeURIComponent(extraMessage)}`
        : `mailto:${value}`;
      Linking.openURL(mailtoUrl);
    }
  };

  const handleCardPress = async (action?: HelpAction) => {
    console.log('handleCardPress', action);
    if (!action) {
      return;
    }

    const params = {
      type: action.type === 'screen' ? action.screen === 'InspireScreen' ? 'live_chat' : null : action.type,
      entry_method: 'contact',
    };

    try {
      switch (action.type) {
        case 'url':
          await openURLWithFallback([action.value]);
          break;
        case 'phone':
          await trackEvent(EventConstants.VISA_SUPPORT_CONTACT_CLICK, params);
          handleContactPress('phone', action.value);
          break;
        case 'email': {
          await trackEvent(EventConstants.VISA_SUPPORT_CONTACT_CLICK, params);
          handleContactPress('email', action.value, action.subject);
          break;
        }
        case 'whatsapp': {
          await trackEvent(EventConstants.VISA_SUPPORT_CONTACT_CLICK, params);
          handleContactPress('whatsapp', action.value, action.message);
          break;
        }
        case 'screen':
          action.screen === 'InspireScreen' ? await trackEvent(EventConstants.VISA_SUPPORT_CONTACT_CLICK, params) : null;
          navigation.navigate(action.screen as any, action.params as any);
          return;
        default:
          break;
      }
    } catch (error) {
      Alert.alert('Something went wrong', 'Please try again in a moment.');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* <LinearGradient
        colors={['#F4F8FF', '#FFFFFF']}
        style={StyleSheet.absoluteFill}
      /> */}
       <LinearGradient
              colors={[AppColors.blue_002, AppColors.white_033, AppColors.black_051]}
              style={styles.topShadow}
            />
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() =>
            navigation.goBack()
          }>
            <Image
              source={Images.backArrowIcon}
              style={[
                styles.backIcon,
                I18nManager.isRTL && { transform: [{ scaleX: -1 }] },
              ]}
            />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {t('get_help.title')}
          </Text>
          <View style={styles.headerRightSpacer} />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {quickSection ? (
            <View style={styles.quickWrapper}>
              <Text style={styles.sectionTitle}>
                {quickSection.title}
              </Text>
              <View style={styles.cardList}>
                {quickSection.cards.map(card => (
                  <TouchableOpacity
                    key={card.id}
                    style={[
                      styles.helpCard,
                      { backgroundColor: card.backgroundColor },
                    ]}
                    activeOpacity={0.9}
                    onPress={() => handleCardPress(card.action)}
                  >
                    <View
                      style={[
                        styles.iconWrapper,
                        { backgroundColor: card.accentColor },
                      ]}
                    >
                      {card.iconImage ? (
                        <Image source={card.iconImage} style={styles.iconImage} />
                      ) : null}
                    </View>
                    <View style={styles.cardTextWrapper}>
                      <Text style={styles.cardTitle}>
                        {card.title}
                      </Text>
                      <Text style={styles.cardSubtitle}>
                        {card.subtitle}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ) : null}

          {otherSection ? (
            <View style={styles.otherWrapper}>

              {/* <View style={styles.sectionDivider} /> */}
              <View style={styles.sectionCard}>
                <Text
                  style={[styles.sectionTitle, styles.detachedTitle]}
                >
                  {otherSection.title}
                </Text>
                <View style={styles.cardList}>
                  {otherSection.cards.map(card => (
                    <TouchableOpacity
                      key={card.id}
                      style={[
                        styles.helpCard,
                        { backgroundColor: card.backgroundColor },
                      ]}
                      activeOpacity={0.9}
                      onPress={() => handleCardPress(card.action)}
                    >
                      <View
                        style={[
                          styles.iconWrapper,
                          { backgroundColor: card.accentColor },
                        ]}
                      >
                        {card.iconImage ? (
                          <Image source={card.iconImage} style={styles.iconImage} />
                        ) : null}
                      </View>
                      <View style={styles.cardTextWrapper}>
                        <Text style={styles.cardTitle}>
                          {card.title}
                        </Text>
                        <Text style={styles.cardSubtitle}>
                          {card.subtitle}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>
          ) : null}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: AppColors.white,
  },
  topShadow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: ScaleFont(120),
    zIndex: 2,
  },
  container: {
    flex: 1,
     zIndex: 2,
  },
  backIcon: {
    width: ScaleFont(20),
    height: ScaleFont(20),
    resizeMode: 'contain',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: ScaleFont(20),
    paddingTop: ScaleFont(10),
    paddingBottom: ScaleFont(12),
    marginTop: ScaleFont(25)
  },
  backButton: {
    width: ScaleFont(40),
    height: ScaleFont(40),
    borderRadius: ScaleFont(20),
    alignItems: 'center',
    justifyContent: 'center',
    // backgroundColor: 'rgba(255,255,255,0.9)',
    // shadowColor: '#1A237E',
    // shadowOpacity: 0.12,
    // shadowRadius: 6,
    // shadowOffset: { width: 0, height: 3 },
    // elevation: 3,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(16),
    color: AppColors.blue_072,
  },
  headerRightSpacer: {
    width: ScaleFont(40),
  },
  scrollContent: {
    paddingHorizontal: ScaleFont(20),
    paddingBottom: ScaleFont(40),
    marginTop: ScaleFont(20)
  },
  heroCard: {
    padding: ScaleFont(18),
    backgroundColor: AppColors.blue_072,
    borderRadius: ScaleFont(24),
    marginBottom: ScaleFont(20),
  },
  heroTitle: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(18),
    color: AppColors.white,
    marginBottom: ScaleFont(8),
  },
  heroSubtitle: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(13),
    color: AppColors.white_035,
    lineHeight: ScaleFont(18),
  },
  quickWrapper: {
    backgroundColor: AppColors.white,
    borderRadius: ScaleFont(26),
    paddingVertical: ScaleFont(18),
    paddingHorizontal: ScaleFont(16),
    borderWidth: 2,
    borderColor: AppColors.blue_007,
    marginBottom: ScaleFont(20),
  },
  otherWrapper: {
    marginBottom: ScaleFont(20),
  },
  sectionCard: {
    backgroundColor: AppColors.white,
    borderRadius: ScaleFont(26),
    paddingVertical: ScaleFont(18),
    paddingHorizontal: ScaleFont(16),
    borderColor: AppColors.blue_007,
    borderWidth: 2,
    marginTop: ScaleFont(-20)
    // shadowColor: '#0E1F44',
    // shadowOpacity: 0.06,
    // shadowRadius: 12,
    // shadowOffset: { width: 0, height: 10 },
    // elevation: 3,
  },
  sectionTitle: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(16),
    color: AppColors.blue_072,
    marginBottom: ScaleFont(12),
  },
  detachedTitle: {
    marginBottom: ScaleFont(10),
    paddingHorizontal: ScaleFont(4),
  },
  sectionDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: AppColors.blue_073,
    alignSelf: 'stretch',
    marginBottom: -StyleSheet.hairlineWidth,
  },
  otherSectionCard: {
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    borderTopWidth: 0,
  },
  cardList: {
    gap: ScaleFont(12),
    marginTop: ScaleFont(10),
  },
  helpCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: ScaleFont(10),
    padding: ScaleFont(14),
  },
  iconWrapper: {
    width: ScaleFont(44),
    height: ScaleFont(44),
    borderRadius: ScaleFont(10),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: ScaleFont(12),
  },
  iconImage: {
    width: ScaleFont(22),
    height: ScaleFont(22),
    resizeMode: 'contain',
  },
  cardTextWrapper: {
    flex: 1,
  },
  cardTitle: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(14),
    color: AppColors.blue_072,
  },
  cardSubtitle: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: AppColors.black_046,
    marginTop: ScaleFont(2),
  },
  cardMeta: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: AppColors.blue_072,
    marginTop: ScaleFont(6),
  },
});

export default GetHelpScreen;

