import React, { useCallback, useEffect, useRef } from "react";
import { View, Text, StyleSheet, Platform, Animated, Image, PanResponder } from "react-native";
import { ScaleFont } from "../common/ScaleFonts";
import { Fonts } from "../common/Fonts";
import LinearGradient from "react-native-linear-gradient";
import { Images } from "../assets/images";
import { AppColors } from "./Colors";

type ToastType = "success" | "error" | "info";

type Props = {
  visible: boolean;
  type?: ToastType;
  message: string;
  duration?: number;
  onHide?: () => void;
  icon?: any;
};

const CustomToast: React.FC<Props> = ({
  visible,
  type,
  message,
  duration,
  onHide,
  icon,
}) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;


  const getToastStyle = (toastType: ToastType) => {
    switch (toastType) {
      case "success":
        return {
          backgroundColor: AppColors.green_001,
          textColor: AppColors.green_003,
          defaultIcon: Images.successToastIcon,
        };
      case "error":
        return {
          backgroundColor: AppColors.red_001,
          textColor: AppColors.red_003,
          defaultIcon: Images.errorToastIcon,
        };
      default:
        return {
          backgroundColor: AppColors.blue_002,
          textColor: AppColors.blue_003,
          defaultIcon: Images.infoToastIcon,
        };
    }
  };

  const { backgroundColor, textColor, defaultIcon } = getToastStyle(type!);
  const autoDuration = duration ?? Math.min(1500 + message.length * 50, 5000);

  // --- PanResponder for swipe up only ---
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (e, gesture) => {
        if (gesture.dy < 0) {
          translateY.setValue(gesture.dy);
        }
      },
      onPanResponderRelease: (e, gesture) => {
        if (gesture.dy < -20) {
          hideToast();
        } else {
          Animated.spring(translateY, { toValue: 0, useNativeDriver: true }).start();
        }
      },
    })
  ).current;

  const hideToast = useCallback(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      translateY.setValue(0);
      onHide?.();
    });
  }, [backdropOpacity, onHide, opacity, translateY]);


  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();

      const timer = setTimeout(hideToast, autoDuration);
      return () => clearTimeout(timer);
    }
  }, [autoDuration, backdropOpacity, hideToast, opacity, visible]);


  if (!visible) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {/* Gradient Backdrop */}
      <Animated.View
        style={[
          styles.gradientWrapper,
          { opacity: backdropOpacity },
        ]}
      >
        <LinearGradient
          colors={[AppColors.black, AppColors.black_049]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      {/* Toast */}
      <Animated.View
        style={[
          styles.toast,
          { backgroundColor, opacity, transform: [{ translateY }] },
        ]}
        {...panResponder.panHandlers}
      >
        <View style={styles.content}>
          <Image source={icon || defaultIcon} style={styles.icon} />
          <Text style={[styles.toastText, { color: textColor }]}>
            {message}
          </Text>
        </View>
      </Animated.View>
    </View>

  );
};

const styles = StyleSheet.create({
  toast: {
    position: "absolute",
    top: Platform.OS === "ios" ? 60 : 40,
    left: 20,
    right: 20,
    borderRadius: ScaleFont(12),
    paddingVertical: ScaleFont(12),
    paddingHorizontal: ScaleFont(15),
    zIndex: 9999,
    shadowColor: AppColors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 5,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
  },
  icon: {
    width: ScaleFont(20),
    height: ScaleFont(20),
    marginRight: ScaleFont(8),
  },
  toastText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(10),
    flexShrink: 1,
  },
  gradientWrapper: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 9998,
    height: '40%',
  },

});

export default CustomToast;
