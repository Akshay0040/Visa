import React from 'react';
import { StyleSheet, View, Dimensions, TouchableOpacity } from 'react-native';
import Navbar from './Navbar';
import TabSelector from './TabSelector';
import Svg, {
  Defs,
  LinearGradient,
  Stop,
  Rect,
  Text as SvgText,
} from 'react-native-svg';

const { width, height } = Dimensions.get('window');

export default function BannerSection() {
  return (
    <View style={styles.container}>
      {/* Radial gradient background with proper radius */}
      <View style={styles.gradientContainer}>
        <Svg height={height * 0.42} width={width}>
          <Defs>
            {/* Diagonal gradient: bottom-left → top-right */}
            <LinearGradient id="grad" x1="0%" y1="100%" x2="100%" y2="0%">
              <Stop offset="0%" stopColor="#D536F6" stopOpacity="0.3" />
              <Stop offset="35%" stopColor="#75ECF3" stopOpacity="0.4" />
              <Stop offset="150%" stopColor="#D536F6" stopOpacity="0.2" />
            </LinearGradient>
          </Defs>

          <Rect
            x="0"
            y="0"
            width={width}
            height={height * 0.45}
            fill="url(#grad)"
            rx={30}
          />
        </Svg>
      </View>

      <Navbar />
      <TabSelector />

      <View style={styles.centerCta}>
        <TouchableOpacity activeOpacity={0.8} onPress={() => {}}>
          <View
            style={[styles.inspireBorderWrapper, { width: 150, height: 40 }]}
          >
            <Svg height={36} width={140}>
              <Defs>
                <LinearGradient
                  id="inspireBorderGrad"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="0%"
                >
                  <Stop offset="0%" stopColor="#D536F6" />
                  <Stop offset="100%" stopColor="#75ECF3" />
                </LinearGradient>
                <LinearGradient
                  id="inspireTextGrad"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="0%"
                >
                  <Stop offset="0%" stopColor="#D536F6" />
                  <Stop offset="100%" stopColor="#75ECF3" />
                </LinearGradient>
              </Defs>

              {/* White background */}
              <Rect
                x={1}
                y={1}
                width={138}
                height={34}
                rx={18}
                fill="#FFFFFF"
              />

              {/* Gradient border */}
              <Rect
                x={0.5}
                y={0.5}
                width={139}
                height={35}
                rx={18}
                strokeWidth={1.5}
                stroke="url(#inspireBorderGrad)"
                fill="none"
              />

              {/* Gradient text */}
              <SvgText
                x="50%"
                y="50%"
                textAnchor="middle"
                alignmentBaseline="central"
                fill="url(#inspireTextGrad)"
                fontSize="10"
                fontWeight="500"
              >
                Inspire me
              </SvgText>
            </Svg>
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 40,
    paddingBottom: 10,
    paddingHorizontal: 15,
  },
  gradientContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    overflow: 'hidden',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  centerCta: {
    alignItems: 'center',
    marginTop: 20,
  },
  inspireBorderWrapper: {
    height: 40,
    width: 180,
    borderRadius: 24,
  },
});
