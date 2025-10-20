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
                source={require('../../assets/inspire_me.gif')}
              />
            </View>
          </LinearGradient>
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
    position: 'absolute',
    width: ScaleFont(70),
    height: ScaleFont(70),
    borderRadius: ScaleFont(45),
    opacity: 0.1, // lighter glow
    ...(Platform.OS === 'ios'
      ? { shadowColor: '#D536F6', shadowRadius: 12 }
      : {}),
  },
  launcherContainer: {
    zIndex: 10,
  },
  gradientBorder: {
    width: ScaleFont(50),
    height: ScaleFont(50),
    borderRadius: ScaleFont(30),
    padding: ScaleFont(1),
    justifyContent: 'center',
    alignItems: 'center',
  },
  innerCircle: {
    width: '100%',
    height: '100%',
    borderRadius: ScaleFont(28),
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  iconImage: {
    width: ScaleFont(30),
    height: ScaleFont(30),
  },
});

export default ChatbotLauncher;
