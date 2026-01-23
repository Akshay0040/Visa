import React, { useRef, useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Dimensions,
  Image,
  LayoutChangeEvent,
  I18nManager,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { ScaleFont } from '../common/ScaleFonts';
import { Fonts } from '../common/Fonts';
import { useNavigation } from '@react-navigation/native';
import Svg, {
  Text as SvgText,
  Defs,
  Rect,
  LinearGradient as SvgLinearGradient,
  Stop,
  Circle,
  RadialGradient,
} from 'react-native-svg';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigations/AppNavigator';
import FastImage from '@d11/react-native-fast-image';
import { useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import { KeyboardAvoidingView, Platform } from 'react-native';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

const InspireScreen = () => {
  const { t, i18n } = useTranslation();
  const [input, setInput] = useState(t('inspire_me'));
  
  const options = useMemo(
    () => [
      t('visa_based_on_my_interest'),
      t('family_visa_packages'),
      t('most_popular_instagram_destinations'),
      t('cheapest_visa_options'),
      t('based_on_my_mood'),
      t('which_visas_are_easiest'),
      t('help_me_choose'),
    ],
    [t, i18n.language],
  );
  
  const launcherChips = useMemo(
    () => [
      t('family_visa_packages'),
      t('cheapest_visa_options'),
      t('which_visas_are_easiest'),
      t('help_me_choose'),
    ],
    [t, i18n.language],
  );

  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [showOptions, setShowOptions] = useState(true);
  const [chatMessages, setChatMessages] = useState<
    { text: string; sender: 'user' | 'bot' }[]
  >([]);
  const flatListRef = useRef<FlatList>(null);
  const route = useRoute<RouteProp<RootStackParamList, 'InspireScreen'>>();
  const fromLauncher = route.params?.fromLauncher ?? false;
  const [showOlderChats, setShowOlderChats] = useState(false);
  const [showLauncherChips, setShowLauncherChips] = useState(true);
  const [scrollIndicatorVisible, setScrollIndicatorVisible] = useState(false);
  const [scrollIndicatorPosition, setScrollIndicatorPosition] = useState(0);
  const scrollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Stored older chat history
  const olderChatHistory = useMemo(
    () => [
      {
        text: t('what_are_best_family_visa_packages'),
        sender: 'user' as const,
      },
      {
        text: t('family_visa_packages_response'),
        sender: 'bot' as const,
      },
      { text: t('how_much_does_it_cost'), sender: 'user' as const },
      {
        text: t('visa_cost_response'),
        sender: 'bot' as const,
      },
      { text: t('tell_me_about_work_visas'), sender: 'user' as const },
      {
        text: t('work_visas_response'),
        sender: 'bot' as const,
      },
    ],
    [t, i18n.language],
  );

  // Add initial bot message if launched from launcher
  useEffect(() => {
    if (fromLauncher && chatMessages.length === 0) {
      setChatMessages([
        {
          text: t('what_would_you_like_to_know_about_german_visa'),
          sender: 'bot',
        },
      ]);
      setShowOptions(false);
    }
  }, [fromLauncher, i18n.language, chatMessages.length, t]);

  // Auto-scroll to latest message
  useEffect(() => {
    if (flatListRef.current && chatMessages.length > 0) {
      flatListRef.current.scrollToOffset({ offset: 0, animated: true });
    }
  }, [chatMessages]);

  const handleSearch = () => {
    if (input.trim() !== '') {
      const userMessage = input.trim();
      setChatMessages(prev => [...prev, { text: userMessage, sender: 'user' }]);
      setInput('');
      setShowOptions(false);

      // ✅ Hide launcher chips when manually sending message
      if (fromLauncher) {
        setShowLauncherChips(false);
      }

      setTimeout(() => {
        setChatMessages(prev => [
          ...prev,
          {
            text: t('heres_suggestion_for_you_based_on_request'),
            sender: 'bot',
          },
        ]);
      }, 500);
    }
  };
  const [bubbleHeight, setBubbleHeight] = useState(0);
  const minInputHeight = ScaleFont(64);
  const maxInputHeight = ScaleFont(Platform.OS === 'android' ? 90 :  140);
  const [inputHeight, setInputHeight] = useState(minInputHeight);

  const onLayout = (event: LayoutChangeEvent) => {
    const { height } = event.nativeEvent.layout;
    setBubbleHeight(height + ScaleFont(6)); // extra padding for outer border
  };
  const sendMessage = (message: string) => {
    setChatMessages(prev => [...prev, { text: message, sender: 'user' }]);
    setShowOptions(false);
    setInput('');
    setTimeout(() => {
      setChatMessages(prev => [
        ...prev,
        {
          text: t('heres_suggestion_for_you_based_on_request'),
          sender: 'bot',
        },
      ]);
    }, 500);
  };

  const handleScroll = (event: any) => {
    const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;

    // Show scroll indicator
    setScrollIndicatorVisible(true);

    // Calculate scroll indicator position (percentage)
    // Since FlatList is inverted, we need to invert the scroll calculation
    const totalScrollableHeight = contentSize.height - layoutMeasurement.height;
    const scrollPercentage = Math.abs(contentOffset.y) / totalScrollableHeight;
    const maxScrollIndicatorOffset = layoutMeasurement.height - ScaleFont(60); // 60 is indicator height

    // Invert the position since the list is inverted
    const indicatorPosition =
      maxScrollIndicatorOffset - scrollPercentage * maxScrollIndicatorOffset;

    setScrollIndicatorPosition(
      Math.max(0, Math.min(indicatorPosition, maxScrollIndicatorOffset)),
    );

    // Hide indicator after scrolling stops
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }
    scrollTimeoutRef.current = setTimeout(() => {
      setScrollIndicatorVisible(false);
    }, 1000);
  };

  const renderChatItem = ({
    item,
  }: {
    item: { text: string; sender: 'user' | 'bot' };
  }) => {
    if (item.sender === 'user') {
      return (
        <View style={styles.userChatContainer}>
          <Text style={styles.userChatText}>{item.text}</Text>
        </View>
      );
    } else {
      return (
        // <LinearGradient
        //   colors={['#D536F6', '#0AB1BA']}
        //   start={{ x: 0, y: 0 }}
        //   end={{ x: 1, y: 1 }}
        //   style={styles.chatBotrGradientContainer}
        // >
        //   <View style={styles.chatBotContainer}>
        //     <Text style={styles.chatBotText}>{item.text}</Text>
        //   </View>
        // </LinearGradient>
        // <View style={{ marginVertical: ScaleFont(20), marginHorizontal: ScaleFont(10) }}>
        //   {/* SVG Gradient Background */}
        //   <Svg
        //     height={bubbleHeight || ScaleFont(60)}// same as input container height
        //     width="61%"
        //     style={{ borderRadius: ScaleFont(16) }}
        //   >
        //     <Defs>
        //       <SvgLinearGradient id="inputGradient" x1="0" y1="0" x2="1" y2="1">
        //         <Stop offset="0" stopColor="#c28fff" />
        //         <Stop offset="1" stopColor="#91b0ff" />
        //       </SvgLinearGradient>
        //     </Defs>

        //     <Rect
        //       x="0"
        //       y="0"
        //       width="100%"
        //       height={bubbleHeight || ScaleFont(60)}
        //       rx={ScaleFont(16)} // border radius
        //       fill="url(#inputGradient)"
        //     />
        //   </Svg>

        //   <View
        //     style={{
        //       position: 'absolute',
        //       top: ScaleFont(1.5),
        //       left: ScaleFont(1.5),
        //       right: ScaleFont(1.5),
        //       bottom: ScaleFont(1.5),
        //       flexDirection: 'row',
        //       backgroundColor: '#fff',
        //       borderRadius: ScaleFont(14),
        //       alignSelf: 'flex-start',
        //       width:'60%'

        //     }}
        //   >
        //     <View style={styles.chatBotContainer}>
        //       <Text style={styles.chatBotText}>{item.text}</Text>
        //       </View>
        //   </View>

        // </View>

        <View
          style={{
            marginVertical: ScaleFont(10),
            marginHorizontal: ScaleFont(10),
            alignSelf: 'flex-start',
            width: '70%',
          }}
        >
          {/* Use fixed min height or estimate */}
          <Svg
            height={Math.max(60, item.text.length * 0.8)} // crude estimate
            width="100%"
            style={{ borderRadius: ScaleFont(16) }}
          >
            <Defs>
              <SvgLinearGradient
                id={`grad-${item.text}`}
                x1="0"
                y1="0"
                x2="1"
                y2="1"
              >
                <Stop offset="0" stopColor="#c28fff" />
                <Stop offset="1" stopColor="#91b0ff" />
              </SvgLinearGradient>
            </Defs>
            <Rect
              x="0"
              y="0"
              width="100%"
              height={Math.max(60, item.text.length * 0.8)}
              rx={ScaleFont(16)}
              fill={`url(#grad-${item.text})`}
            />
          </Svg>

          <View
            style={{
              position: 'absolute',
              top: ScaleFont(2),
              left: ScaleFont(2),
              right: ScaleFont(2),
              bottom: ScaleFont(2),
              backgroundColor: '#fff',
              borderRadius: ScaleFont(14),
              padding: ScaleFont(10),
            }}
          >
            <Text style={styles.chatBotText}>{item.text}</Text>
          </View>
        </View>
      );
    }
  };

  return (
    <LinearGradient colors={['#F3E8FF', '#D7F0FF']} style={styles.container}>
      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView
          style={styles.container}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.backButton}
            >
              <Image
                source={require('../assets/back_arrow.png')}
                style={[
                  styles.backarrowicon,
                  I18nManager.isRTL && { transform: [{ scaleX: -1 }] },
                ]}
                resizeMode='contain'
              />
            </TouchableOpacity>
            <Image
              source={require('../assets/logo.png')}
              style={styles.logo}
              resizeMode="contain"
            />
            {(!showOptions || fromLauncher) && (
              <Svg
                height="22"
                width={i18n.language === 'ar' ? '35' : "65"}
                style={styles.inspireMeTxt}
              >
                <Defs>
                  <SvgLinearGradient id="grad" x1="0" y1="0" x2="1" y2="0">
                    <Stop offset="0" stopColor="#D536F6" stopOpacity="1" />
                    <Stop offset="1" stopColor="#0AB1BA" stopOpacity="1" />
                  </SvgLinearGradient>
                </Defs>
                <SvgText
                  fill="url(#grad)"
                  fontSize={12}
                  fontWeight="600"
                  x="0"
                  y="50%"
                  alignmentBaseline="middle"
                  fontFamily={Fonts.PoppinsSemiBold}
                >
                  {`${t('inspire_me')}`}
                </SvgText>
              </Svg>
            )}
          </View>

          {/* Circular Icon */}
          {showOptions && !fromLauncher && (
            <View style={styles.iconContainer}>
              <View style={styles.gradientCircle}>
                <Svg
                  height={ScaleFont(60)} // same as input container height
                  width={ScaleFont(60)}
                  style={{
                    ...StyleSheet.absoluteFillObject,
                    zIndex: -1,
                  }}
                >
                  <Defs>
                    <RadialGradient
                      id="circleGradient"
                      cx="100%"
                      cy="80%"
                      r="100%" // 👈 extend to full radius
                      fx="50%"
                      fy="50%"
                    >
                      <Stop offset="80%" stopColor="#D536F6" />
                      <Stop offset="20%" stopColor="#75ECF3" />
                    </RadialGradient>
                  </Defs>
                  <Circle
                    cx={ScaleFont(30)}
                    cy={ScaleFont(30)}
                    r={ScaleFont(30)}
                    fill="url(#circleGradient)"
                  />
                </Svg>

                <View style={styles.innerCircle}>
                  <FastImage
                    style={styles.inspirelogo}
                    source={require('../assets/inspire_me.gif')}
                  />
                </View>
              </View>
              <Svg height="50" width="250">
                <Defs>
                  <SvgLinearGradient id="grad" x1="0" y1="0" x2="1" y2="0">
                    <Stop offset="0" stopColor="#D536F6" stopOpacity="1" />
                    <Stop offset="1" stopColor="#0AB1BA" stopOpacity="1" />
                  </SvgLinearGradient>
                </Defs>
                <SvgText
                  fill="url(#grad)"
                  fontSize="16"
                  x="50%"
                  y="50%"
                  textAnchor="middle"
                  alignmentBaseline="middle"
                  fontWeight={'600'}
                  fontFamily={Fonts.PoppinsSemiBold}
                >
                  {t('inspire_me')}
                </SvgText>
              </Svg>
            </View>
          )}

          {/* Chat / Options */}
          {showOptions ? (
            <FlatList
              contentContainerStyle={
                fromLauncher
                  ? styles.launcherButtonsContainer
                  : styles.buttonsContainer
              }
              data={options}
              keyExtractor={(item, index) => index.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.button}
                  onPress={() => {
                    setInput(item);
                    sendMessage(item);
                    if (fromLauncher) setShowOptions(false);
                  }}
                >
                  <Text style={styles.buttonText}>{item}</Text>
                  <Image
                    source={require('../assets/arrow_top.png')}
                    style={[
                      styles.icon,
                      I18nManager.isRTL && { transform: [{ scaleX: -1 }] },
                    ]}
                  />
                </TouchableOpacity>
              )}
              showsVerticalScrollIndicator={false}
            />
          ) : (
            <View style={{ flex: 1, position: 'relative' }}>
              {/* Chat List */}
              <FlatList
                ref={flatListRef}
                data={
                  fromLauncher
                    ? [
                        ...(showLauncherChips
                          ? [{ type: 'chips', id: 'launcher-chips' }]
                          : []),
                        ...chatMessages.slice().reverse(),
                        ...(showOlderChats
                          ? [{ type: 'viewOlder', id: 'view-older' }]
                          : []),
                        ...(showOlderChats
                          ? olderChatHistory.slice().reverse()
                          : []),
                        ...(!showOlderChats
                          ? [{ type: 'viewOlder', id: 'view-older' }]
                          : []),
                      ]
                    : chatMessages.slice().reverse()
                }
                inverted
                keyExtractor={(item, index) => item.id || `chat-${index}`}
                contentContainerStyle={{
                  paddingHorizontal: 10,
                  paddingVertical: 20,
                }}
                renderItem={({ item }) => {
                  if (item.type === 'viewOlder') {
                    return (
                      <View style={{ alignItems: 'center', marginVertical: 10 }}>
                        <TouchableOpacity
                          onPress={() => setShowOlderChats(prev => !prev)}
                          style={{ alignSelf: 'center' }}
                        >
                          <Text style={styles.viewText}>
                            {showOlderChats
                              ? t('hide_older_chats')
                              : t('view_older_chats')}
                          </Text>
                          <View style={styles.horizontalLine} />
                        </TouchableOpacity>
                      </View>
                    );
                  }
                  if (item.type === 'chips' && fromLauncher) {
                    return (
                      <View style={styles.chipsContainer}>
                        {launcherChips.map((chip, index) => (
                          <TouchableOpacity
                            key={index}
                            style={styles.chipButton}
                            onPress={() => {
                              setInput(chip);
                              sendMessage(chip);
                              setShowLauncherChips(false);
                            }}
                          >
                            <Text style={styles.buttonText}>{chip}</Text>
                            <Image
                              source={require('../assets/arrow_top.png')}
                              style={[styles.icon, I18nManager.isRTL && { transform: [{ scaleX: -1 }] },]}
                            />
                          </TouchableOpacity>
                        ))}
                      </View>
                    );
                  }
                  return renderChatItem({ item });
                }}
                onContentSizeChange={() => {
                  if (flatListRef.current) {
                    flatListRef.current.scrollToOffset({
                      offset: 0,
                      animated: true,
                    });
                  }
                }}
                onScroll={handleScroll}
                scrollEventThrottle={16}
                showsVerticalScrollIndicator={false}
              />
              {/* Custom white scroll indicator */}
              {scrollIndicatorVisible && (
                <View
                  style={[
                    styles.customScrollIndicator,
                    { top: scrollIndicatorPosition },
                  ]}
                  pointerEvents="none"
                />
              )}
            </View>
          )}

          {/* Input Bar */}
          <View
            style={{
              marginBottom: ScaleFont(20),
              marginHorizontal: ScaleFont(10),
              marginTop: ScaleFont(5),
            }}
          >
            {/* SVG Gradient Background */}
            <Svg
              height={inputHeight + ScaleFont(4)} // gradient border padding
              width="100%"
              style={{
                borderRadius: ScaleFont(16),
                shadowColor: "#c28fff",
                shadowOffset: {
                  width: -5,
                  height: -5,
                },
                shadowOpacity: 0.25,
                shadowRadius: 3.84,

                elevation: 5,
              }}
            >
              <Defs>
                <SvgLinearGradient id="inputGradient" x1="0" y1="0" x2="1" y2="1">
                  <Stop offset="0" stopColor="#c28fff" />
                  <Stop offset="1" stopColor="#91b0ff" />
                </SvgLinearGradient>
              </Defs>

              <Rect
                x="0"
                y="0"
                width="100%"
                height={inputHeight + ScaleFont(4)}
                rx={ScaleFont(16)} // border radius
                fill="url(#inputGradient)"
              />
            </Svg>

            {/* Input & Button overlay */}
            <View
              style={{
                zIndex: 1,
                position: 'absolute',
                top: ScaleFont(2),
                left: ScaleFont(2),
                right: ScaleFont(2),
                bottom: ScaleFont(2),
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: '#fff',
                height: inputHeight,
                borderRadius: ScaleFont(14),
                paddingHorizontal: ScaleFont(7),
              }}
            >
              <TextInput
                style={{
                  flex: 1,
                  fontSize: ScaleFont(14),
                  paddingStart: 17,
                  paddingEnd: 24,
                  lineHeight: 22,
                  paddingVertical: ScaleFont(10),
                  textAlign: i18n.language === 'ar' ? 'right' : 'left',
                }}
                value={input}
                onChangeText={setInput}
                cursorColor="#000000"
                multiline
                onContentSizeChange={event => {
                  const nextHeight = Math.min(
                    Math.max(event.nativeEvent.contentSize.height, minInputHeight),
                    maxInputHeight,
                  );
                  if (nextHeight !== inputHeight) {
                    setInputHeight(nextHeight);
                  }
                }}
              />
              {
                chatMessages.length === 0
                  ? (
                      <TouchableOpacity
                        style={{
                          height: ScaleFont(28),
                          width: ScaleFont(28),
                          marginEnd: ScaleFont(16)
                        }}
                        activeOpacity={0.7}
                        onPress={() => {}}
                      >
                        <Image
                          source={require('../assets/mic_image.png')}
                          style={{
                            height: ScaleFont(28),
                            width: ScaleFont(28),
                          }}
                        />
                      </TouchableOpacity>
                    )
                  : null
              }
              <TouchableOpacity
                style={[
                  styles.buttonSearch,
                  {
                    backgroundColor: input.trim() === '' ? '#cccccc' : '#0087FA',
                    borderBottomColor:
                      input.trim() === '' ? '#7a7878' : '#0868cfff',
                  },
                ]}
                activeOpacity={0.7}
                onPress={handleSearch}
                disabled={input.trim() === ''}
              >
                <Image
                  source={require('../assets/inspire_search.png')}
                  style={[styles.searcharrow, I18nManager.isRTL && { transform: [{ scaleX: -1 }] },]}
                />
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // padding: ScaleFont(10),
  },
  gradientCircle: {
    width: ScaleFont(60),
    height: ScaleFont(60),
    borderRadius: ScaleFont(30),
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  inspirelogo: {
    width: ScaleFont(56),
    height: ScaleFont(56),
    borderRadius: ScaleFont(28),
  },
  inspireMeTxt: {
    marginTop: 5,
    marginLeft: -6
  },
  innerCircle: {
    // flex: 1,
    height: ScaleFont(56),
    width: ScaleFont(56),
    backgroundColor: '#fff',
    borderRadius: ScaleFont(28),
    // backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    // top: ScaleFont(2),
    // bottom: ScaleFont(2),
    // left: ScaleFont(2),
    // right: ScaleFont(2),
  },
  gradientBorder: {
    marginVertical: ScaleFont(20),
    borderRadius: ScaleFont(16),
    padding: ScaleFont(2),
    marginHorizontal: ScaleFont(10),
  },
  inputInner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: ScaleFont(14),
    paddingHorizontal: ScaleFont(6),
    paddingVertical: ScaleFont(5),
  },
  userChatContainer: {
    backgroundColor: '#fff',
    alignSelf: 'flex-end',
    borderRadius: ScaleFont(12),
    padding: ScaleFont(10),
    marginVertical: ScaleFont(5),
    maxWidth: '60%',
  },
  userChatText: {
    textAlign: 'left',
    color: '#00366B',
    fontFamily: Fonts.PoppinsRegular,
  },
  chatBotrGradientContainer: {
    borderRadius: ScaleFont(12),
    padding: ScaleFont(1),
    marginVertical: ScaleFont(5),
    alignSelf: 'flex-start',
  },
  // chatBotContainer: {
  //   backgroundColor: '#fff',
  //   borderRadius: ScaleFont(10),
  //   padding: ScaleFont(9),
  //   maxWidth: '70%',
  // },
  // chatBotText: {
  //   textAlign: 'left',
  //   color: '#00366B',
  //   fontFamily: Fonts.PoppinsRegular,
  // },
  wrapper: {
    borderRadius: 16,
    overflow: 'hidden',
    padding: 2, // ensures text doesn’t overlap border
  },
  chatBotContainer: {
    backgroundColor: '#fff', // inner background color
    borderRadius: 14,
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  chatBotText: {
    color: '#000',
    fontSize: 14,
  },
  input: {
    flex: 1,
    fontSize: ScaleFont(14),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    height: ScaleFont(60),
    paddingHorizontal: ScaleFont(30),
    gap: ScaleFont(16),
  },
  backButton: {
  },
  logo: {
    width: ScaleFont(108),
    height: ScaleFont(14),
  },
  iconContainer: {
    marginTop: ScaleFont(40),
    alignItems: 'center',
  },
  buttonsContainer: {
    marginTop: ScaleFont(30),
    paddingHorizontal: ScaleFont(10),
    paddingVertical: ScaleFont(20),
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end'
  },
  launcherButtonsContainer: {
    marginTop: ScaleFont(30),
    paddingHorizontal: ScaleFont(10),
    alignItems: 'flex-start',
  },
  button: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingVertical: ScaleFont(10),
    paddingHorizontal: ScaleFont(15),
    borderRadius: ScaleFont(30),
    margin: ScaleFont(10),
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  buttonSearch: {
    height: ScaleFont(46),
    width: ScaleFont(46),
    backgroundColor: '#0087FA',
    borderRadius: ScaleFont(8),
    borderBottomWidth: ScaleFont(4),
    borderBottomColor: '#0868cfff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: ScaleFont(3),
    },
    shadowOpacity: 0.1,
    shadowRadius: ScaleFont(4),
    elevation: 3,
  },
  buttonText: {
    fontSize: ScaleFont(12),
    color: '#000',
    fontFamily: Fonts.PoppinsRegular,
    flexShrink: 1,
  },
  icon: {
    width: ScaleFont(10),
    height: ScaleFont(10),
    marginLeft: ScaleFont(5),
  },
  backarrowicon: {
    width: ScaleFont(24),
    height: ScaleFont(24),
  },
  searcharrow: {
    width: ScaleFont(24),
    height: ScaleFont(24),
  },
  horizontalLine: {
    borderBottomWidth: ScaleFont(1),
    borderColor: '#9D9FA366',
    width: width - ScaleFont(100),
    alignSelf: 'center',
    marginTop: ScaleFont(5),
    opacity: 0.3,
  },
  viewText: {
    color: '#54595E',
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(10),
    textAlign: 'center',
  },
  newChatBotGradientContainer: {
    borderRadius: ScaleFont(12),
    padding: ScaleFont(1),
    alignSelf: 'flex-start',
    marginLeft: ScaleFont(10),
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginVertical: ScaleFont(10),
    justifyContent: 'flex-start',
  },
  chipButton: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingVertical: ScaleFont(10),
    paddingHorizontal: ScaleFont(15),
    borderRadius: ScaleFont(30),
    margin: ScaleFont(5),
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  customScrollIndicator: {
    position: 'absolute',
    right: ScaleFont(5),
    width: ScaleFont(3),
    height: ScaleFont(50),
    backgroundColor: '#FFFFFF',
    borderRadius: ScaleFont(2),
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: ScaleFont(2),
    },
    shadowOpacity: 0.3,
    shadowRadius: ScaleFont(3),
    elevation: 5,
  },
});

export default InspireScreen;
