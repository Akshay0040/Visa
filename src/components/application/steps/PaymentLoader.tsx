import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Easing } from 'react-native';
import { AppColors } from '../../../common/Colors';
import { ScaleFont } from '../../../common/ScaleFonts';

const DotLoader = ({ size = ScaleFont(80), color = AppColors.blue_003 }) => {
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    rotateAnim.setValue(0);
  
    const animation = Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 4000, // 4 seconds for one rotation
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
  
    animation.start();
  
    return () => animation.stop();
  }, []);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const dots = 8;

  // dot sizes (big → small)
  const dotSizes = [16, 14, 12, 10, 8, 6, 5, 4];

  return (
    <Animated.View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          transform: [{ rotate: spin }],
        },
      ]}
    >
      {Array.from({ length: dots }).map((_, i) => {
        const angle = (360 / dots) * i;
        const radius = size / 2;

        const x = radius * Math.cos((angle * Math.PI) / 180);
        const y = radius * Math.sin((angle * Math.PI) / 180);

        const dotSize = dotSizes[i];

        return (
          <View
            key={i}
            style={[
              styles.dot,
              {
                width: dotSize,
                height: dotSize,
                borderRadius: dotSize / 2,
                backgroundColor: color,
                left: size / 2 + x - dotSize / 2,
                top: size / 2 + y - dotSize / 2,
              },
            ]}
          />
        );
      })}
    </Animated.View>
  );
};
export default React.memo(DotLoader);

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  dot: {
    position: 'absolute',
  },
});
