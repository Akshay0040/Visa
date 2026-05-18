import React, { useState } from 'react';
import { StyleSheet, View, Dimensions, TouchableOpacity, Image } from 'react-native';
import Navbar from './Navbar';
import SearchVisaGoHero from './SearchVisaGoHero';
import Svg, {
  Defs,
  LinearGradient,
  Stop,
  Path, // ✅ Use Path instead of Rect
  Text as SvgText,
  Image as SvgImage,
  Rect,
} from 'react-native-svg';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../../navigations/AppNavigator";
import FastImage from '@d11/react-native-fast-image';
import BannerSkeleton from '../skeletons/BannerSkeleton';
import { useTranslation } from 'react-i18next'; // ✅
import { Images } from '../../assets/images';
import { AppColors } from '../../common/Colors';


const { width } = Dimensions.get('window');
const CORNER_RADIUS = 30; // Match your desired bottom radius

export default function BannerSection({ loading = false }) {
  if (loading) {
    return <BannerSkeleton />;
  }
  const [contentHeight, setContentHeight] = useState(0);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { t } = useTranslation();
  // Generate SVG path for rectangle with only bottom corners rounded
  const getBottomRoundedPath = (w: number, h: number, r: number) => {
    return `
      M0,0 
      H${w}
      V${h - r}
      Q${w},${h} ${w - r},${h}
      H${r}
      Q0,${h} 0,${h - r}
      Z
    `;
  };



  return (
    <View style={styles.container}>
      {/* Dynamic gradient background with custom shape */}
      <View style={[styles.gradientContainer, { height: contentHeight }]}>
        <Svg height={contentHeight} width={width} >
          <Defs>
            <LinearGradient id="grad" x1="0%" y1="100%" x2="100%" y2="0%">
              <Stop offset="0%" stopColor={AppColors.purple_003} stopOpacity="0.2" />
              <Stop offset="35%" stopColor={AppColors.cyan_001} stopOpacity="0.4" />
              <Stop offset="150%" stopColor={AppColors.purple_001} stopOpacity="0.2" />
            </LinearGradient>

            <LinearGradient id="borderGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <Stop offset="0%" stopColor={AppColors.purple_001} stopOpacity="0.3" />
              <Stop offset="100%" stopColor={AppColors.cyan_001} stopOpacity="0.2" />
            </LinearGradient>
            <LinearGradient id="inspireBorderGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <Stop offset="0%" stopColor={AppColors.purple_001} />
              <Stop offset="100%" stopColor={AppColors.blue_034} />
            </LinearGradient>
          </Defs>

          {/* Background fill with only bottom rounded corners */}
          <Path
            d={getBottomRoundedPath(width, contentHeight, CORNER_RADIUS)}
            fill="url(#grad)"
          />

          {/* Bottom border as filled 1.5px strip - creates consistent visual width */}
          {/* Outer edge follows rounded corners, inner edge is 1.5px up with smaller corner radius */}
          <Path
            d={`M0,${contentHeight - CORNER_RADIUS}
                Q0,${contentHeight} ${CORNER_RADIUS},${contentHeight}
                L${width - CORNER_RADIUS},${contentHeight}
                Q${width},${contentHeight} ${width},${contentHeight - CORNER_RADIUS}
                L${width},${contentHeight - CORNER_RADIUS - 1.5}
                Q${width},${contentHeight - 1.5} ${width - (CORNER_RADIUS - 0.75)},${contentHeight - 1.5}
                L${CORNER_RADIUS - 0.75},${contentHeight - 1.5}
                Q0,${contentHeight - 1.5} 0,${contentHeight - CORNER_RADIUS - 1.5}
                Z`}
            fill="url(#inspireBorderGrad)"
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
        <SearchVisaGoHero />

        <View style={styles.centerCta}>
          <TouchableOpacity activeOpacity={0.8} onPress={() => navigation.navigate('InspireScreen', { fromLauncher: false })}>
            <View style={[styles.inspireBorderWrapper, { width: 150, height: 40 }]}>
              <Svg height={36} width={140}>
                <Defs>
                  <LinearGradient
                    id="inspireBorderGrad"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="0%"
                  >
                    <Stop offset="0%" stopColor={AppColors.purple_001} />
                    <Stop offset="100%" stopColor={AppColors.blue_034} />
                  </LinearGradient>
                  <LinearGradient
                    id="inspireTextGrad"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="0%"
                  >
                    <Stop offset="0%" stopColor={AppColors.purple_001} />
                    <Stop offset="100%" stopColor={AppColors.blue_034} />
                  </LinearGradient>
                </Defs>

                {/* White background */}
                <Rect
                  x={1}
                  y={1}
                  width={138}
                  height={34}
                  rx={18}
                  fill={AppColors.white}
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
                {/* <SvgImage
                  x={15}
                  y={10}
                  width={16}
                  height={16}
                  href={require('../../assets/inspireMe.png')}
                /> */}
                {/* <Image
                  source={require('../../assets/inspire_me.gif')} // path to your GIF
                  style={styles.gif}
                /> */}
                <FastImage
                  style={styles.gif}
                  source={Images.inspireMeIcon}
                  resizeMode={FastImage.resizeMode.contain}
                />

                {/* Gradient text */}
                <SvgText
                  x="55%"
                  y="50%"
                  textAnchor="middle"
                  alignmentBaseline="central"
                  fill="url(#inspireTextGrad)"
                  fontSize={ScaleFont(12)}
                  fontFamily={Fonts.PoppinsMedium}
                >
                  {t('inspire_me')}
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
    flex: 1,
    paddingTop: ScaleFont(40),
    paddingHorizontal: ScaleFont(12),
  },
  gif: {
    width: ScaleFont(40),   // adjust size as needed
    height: ScaleFont(30),
    margin: ScaleFont(3),
    marginLeft: 8,
    borderRadius: 50,
  },
  gradientContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    overflow: 'hidden',
    // ❌ Remove borderRadius here — SVG now controls shape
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
    borderRadius: ScaleFont(24),
  },
});
