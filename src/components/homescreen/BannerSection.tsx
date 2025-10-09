import React, { useState } from 'react';
import { StyleSheet, View, Dimensions, TouchableOpacity } from 'react-native';
import Navbar from './Navbar';
import TabSelector from './TabSelector';
import Svg, {
  Defs,
  LinearGradient,
  Stop,
  Rect,
  Text as SvgText,
  Image as SvgImage,
} from 'react-native-svg';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../../navigations/AppNavigator";


const { width } = Dimensions.get('window');

export default function BannerSection() {
  const [contentHeight, setContentHeight] = useState(0);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <View style={styles.container}>
      {/* Dynamic gradient background */}
      <View style={[styles.gradientContainer, { height: contentHeight }]}>
        <Svg height={contentHeight} width={width} >
          <Defs >
            <LinearGradient id="grad" x1="0%" y1="100%" x2="100%" y2="0%" >
              <Stop offset="0%" stopColor="#D536F6" stopOpacity="0.2" />
              <Stop offset="35%" stopColor="#75ECF3" stopOpacity="0.4" />
              <Stop offset="150%" stopColor="#D536F6" stopOpacity="0.2" />
            </LinearGradient>

            <LinearGradient id="borderGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <Stop offset="0%" stopColor="#D536F6" stopOpacity="0.3" />
              <Stop offset="100%" stopColor="#75ECF3" stopOpacity="0.2" />
            </LinearGradient>
          </Defs>

          {/* Background */}
          <Rect
            x={0}
            y={0}
            width={width}
            height={contentHeight}
            rx={30}
            fill="url(#grad)"

          />

          {/* Thin curved border */}
          <Rect
            x={1} // inset slightly
            y={1} // inset slightly
            width={width - 2}
            height={contentHeight - 2}
            rx={29} // slightly smaller to match inset
            fill="none"
            stroke="url(#borderGrad)"
            strokeWidth={1} // thin border
          />
        </Svg>
      </View>

      {/* Content wrapper */}
      <View
        style={styles.contentWrapper}
        onLayout={event => {
          const { height } = event.nativeEvent.layout;
          setContentHeight(height + ScaleFont(20)); // extra padding
        }}
      >
        <Navbar />
        <TabSelector />

        <View style={styles.centerCta}>
          <TouchableOpacity activeOpacity={0.8} onPress={() => navigation.navigate('InspireScreen')}>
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
                    <Stop offset="100%" stopColor="#0AB1BA" />
                  </LinearGradient>
                  <LinearGradient
                    id="inspireTextGrad"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="0%"
                  >
                    <Stop offset="0%" stopColor="#D536F6" />
                    <Stop offset="100%" stopColor="#0AB1BA" />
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

                {/* Icon/Image on the left */}
                <SvgImage
                  x={15}
                  y={10}
                  width={16}
                  height={16}
                  href={require('../../assets/inspireMe.png')} // Replace with your image path
                />

                {/* Gradient text - shifted right to accommodate icon */}
                <SvgText
                  x="55%"
                  y="50%"
                  textAnchor="middle"
                  alignmentBaseline="central"
                  fill="url(#inspireTextGrad)"
                  fontSize={ScaleFont(12)}
                  fontFamily={Fonts.PoppinsMedium}
                >
                  Inspire me
                </SvgText>
              </Svg>
            </View>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: ScaleFont(1),
    paddingTop: ScaleFont(40),
    paddingHorizontal: ScaleFont(12),


  },
  gradientContainer: {
    position: 'absolute',
    top: -ScaleFont(30),
    left: -ScaleFont(2),
    right: ScaleFont(0),
    flex: 1,
    paddingTop: ScaleFont(40),
    paddingHorizontal: ScaleFont(12),

  },
  gradientContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    overflow: 'hidden',
    borderBottomLeftRadius: ScaleFont(26),
    borderBottomRightRadius: ScaleFont(26),
    zIndex: 0,

  },
  contentWrapper: {
    zIndex: 1,
  },
  centerCta: {
    alignItems: 'center',
    marginTop: ScaleFont(16),
  },
  inspireBorderWrapper: {
    height: ScaleFont(40),
    width: ScaleFont(180),
    marginBottom: ScaleFont(30),
    // height: ScaleFont(40),
    // width: ScaleFont(180),
    borderRadius: ScaleFont(24),
  },
});