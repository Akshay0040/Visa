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
import FastImage from '@d11/react-native-fast-image';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '../../navigations/AppNavigator';
import { Images } from '../../assets/images';
import { AppColors } from '../../common/Colors';

type NavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'InspireScreen'
>;

interface ChatbotLauncherProps {
  fromLauncher?: boolean;
}

const ChatbotLauncher: React.FC<ChatbotLauncherProps> = ({
  fromLauncher = true,
}) => {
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
    navigation.navigate('InspireScreen', { fromLauncher });
  };

  return (
    <View style={styles.wrapper}>
      {/* Lighter Gradient Glow */}
      <LinearGradient
        colors={[AppColors.purple_001, AppColors.cyan_001]}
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
            colors={[AppColors.purple_001, AppColors.cyan_001]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.gradientBorder}
          >
            <View style={styles.innerCircle}>
              <FastImage
                style={styles.iconImage}
                source={Images.inspireMeIcon}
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
    width: ScaleFont(65),
    height: ScaleFont(65),
    borderRadius: ScaleFont(35),
    opacity: Platform.OS === 'ios' ? 0.3 : 0.2,
    ...(Platform.OS === 'ios'
      ? { shadowColor: AppColors.purple_001, shadowRadius: 20 }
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
    backgroundColor: AppColors.white,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  iconImage: {
    width: ScaleFont(50),
    height: ScaleFont(50),
  },
});

export default ChatbotLauncher;
