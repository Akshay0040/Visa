import React, { useRef } from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Platform,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { ScaleFont } from '../../common/ScaleFonts';
import FastImage from 'react-native-fast-image';
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '../../navigations/AppNavigator';
import Svg, {
  Defs,
  LinearGradient as SvgLinearGradient,
  Stop,
  Path, // ✅ Use Path instead of Rect
  Text as SvgText,
  Image as SvgImage,
  Rect,
  Circle,
  RadialGradient,
} from 'react-native-svg';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "InspireScreen">;

const ChatbotLauncher = () => {
  const navigation = useNavigation<NavigationProp>();
  const scaleAnim = useRef(new Animated.Value(1)).current;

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
    navigation.navigate("InspireScreen", { fromLauncher: true } as never);
    console.log('Navigate to chatbot');
  };

  return (
    <View style={styles.wrapper}>
      {/* Lighter Gradient Glow */}
      <LinearGradient
        colors={['#D536F6', '#75ECF3']}
        style={styles.glowCircle}
      />

      <Animated.View
        style={[
          styles.launcherContainer,
          { transform: [{ scale: scaleAnim }] },
        ]}
      >
        <TouchableOpacity
          onPress={handlePress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          activeOpacity={1}
        >
          <LinearGradient
            colors={['#D536F6', '#75ECF3']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.gradientBorder}
          >
            <View style={styles.innerCircle}>
              <FastImage
                style={styles.iconImage}
                source={require('../../assets/inspireme.gif')}
              />
            </View>
          </LinearGradient>
          {/* <View style={styles.wrapper}>
            <Svg
              width={ScaleFont(50)}
              height={ScaleFont(50)}
              style={styles.gradientBorder}
            >
              <Defs>
                <RadialGradient
                  id="circleGradient"
                  cx="50%"
                  cy="50%"
                  r="50%"
                  fx="50%"
                  fy="50%"
                >
                  <Stop offset="50%" stopColor="#D536F6" />
                  <Stop offset="50%" stopColor="#0AB1BA" />
                </RadialGradient>
              </Defs>

              <Circle
                cx={ScaleFont(25)}
                cy={ScaleFont(25)}
                r={ScaleFont(25)}
                fill="url(#grad)"
              />

            </Svg>
            <View style={styles.innerCircle}>
              <FastImage
                style={styles.iconImage}
                source={require('../../assets/inspireme.gif')}
              />
            </View>

          </View> */}

        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    width: ScaleFont(80),
    height: ScaleFont(80),
    justifyContent: 'center',
    alignItems: 'center',
  },
  glowCircle: {
    // position: 'absolute',
    // width: ScaleFont(70),
    // height: ScaleFont(70),
    // borderRadius: ScaleFont(45),
    // opacity: 0.1, // lighter glow
    // ...(Platform.OS === 'ios'
    //   ? { shadowColor: '#D536F6', shadowRadius: 12 }
    //   : {}),
    position: 'absolute',
    width: ScaleFont(65),
    height: ScaleFont(65),
    borderRadius: ScaleFont(35),
    // backgroundColor: '#D536F6',
    opacity: Platform.OS === 'ios' ? 0.3 : 0.2,
    ...(Platform.OS === 'ios'
      ? { shadowColor: '#D536F6', shadowRadius: 20 }
      : {}),
    shadowOpacity: 0.5,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 12,
  },
  launcherContainer: {
    zIndex: 10,
  },
  gradientBorder: {
    width: ScaleFont(50),
    height: ScaleFont(50),
    borderRadius: ScaleFont(30),
    padding: Platform.OS === 'ios' ? 0 : ScaleFont(1),
    justifyContent: 'center',
    alignItems: 'center',
  },
  innerCircle: {
    width: '99%',
    height: '99%',
    borderRadius: ScaleFont(28),
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',

    // width: ScaleFont(45), // simulate padding: 1-2 units smaller
    // height: ScaleFont(45),
    // borderRadius: ScaleFont(24),
    // backgroundColor: '#fff',
    // justifyContent: 'center',
    // alignItems: 'center',
    // overflow: 'hidden',
  },
  iconImage: {
    width: ScaleFont(50),
    height: ScaleFont(50),
  },
});

export default ChatbotLauncher;
