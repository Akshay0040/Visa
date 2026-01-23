// import React, { useEffect, useRef, useState } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   ImageBackground,
//   TouchableOpacity,
//   Platform,
//   Image,
//   Share,
//   I18nManager,
//   Animated,
// } from 'react-native';
// import Icon from 'react-native-vector-icons/MaterialIcons';
// import LinearGradient from 'react-native-linear-gradient';
// import { ScaleFont } from '../../common/ScaleFonts';
// import { Fonts } from '../../common/Fonts';
// import { useNavigation } from '@react-navigation/native';
// import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
// import type { RootStackParamList } from '../../navigations/AppNavigator';
// import { useTranslation } from 'react-i18next'; // 👈 Add this if not already
// import CommonToast from '../../common/CommonToast';

// // Inside component:

// interface SubProps {
//   countryName: string;
//   onBack: () => void;
//   onLike: () => void;
//   onShare: () => void;
// }
// interface Props {
//   countryName: string;
//   backgroundImage: string;
//   subtitle: string;
//   badgeText: string;
//   bannerText: string;
//   showHeaderTitle?: boolean;
//   showSubHeaderTitle?: boolean;
//   hideImageBackground?: boolean;
//   visaProcessed?: number;
//   getVisaDays?: number;
//   appliedBefore?: string;
//   showHeaderBar?: boolean;
// }

// const CountryHeader: React.FC<Props> = ({
//   countryName,
//   backgroundImage,
//   subtitle,
//   badgeText,
//   bannerText,
//   showHeaderTitle,
//   showSubHeaderTitle,
//   hideImageBackground = false,
//   visaProcessed,
//   getVisaDays,
//   appliedBefore,
//   showHeaderBar = true,
// }) => {
//   const [isFavorite, setIsFavorite] = useState(false);
//   const navigation =
//     useNavigation<NativeStackNavigationProp<RootStackParamList>>();
//   const headerFadeAnim = useRef(
//     new Animated.Value(showSubHeaderTitle ? 1 : 0),
//   ).current;
//   const headerTranslateAnim = useRef(
//     new Animated.Value(showSubHeaderTitle ? 0 : -10),
//   ).current;
//   const imageHeaderOpacity = useRef(
//     new Animated.Value(hideImageBackground ? 0 : 1),
//   ).current;
//   const subHeaderOpacity = useRef(
//     new Animated.Value(showSubHeaderTitle ? 1 : 0),
//   ).current;
//   const imageWrapperOpacity = useRef(
//     new Animated.Value(hideImageBackground ? 0 : 1),
//   ).current;
//   const [toastVisible, setToastVisible] = useState(false);
//   const [toastMessage, setToastMessage] = useState('');
//   const [toastType, setToastType] = useState<'success' | 'error' | 'info'>(
//     'success',
//   );

//   const handleToastHide = () => {
//     setToastVisible(false);
//   };

//   useEffect(() => {
//     Animated.parallel([
//       Animated.timing(headerFadeAnim, {
//         toValue: showSubHeaderTitle ? 1 : 0,
//         duration: 200,
//         useNativeDriver: true,
//       }),
//       Animated.timing(headerTranslateAnim, {
//         toValue: showSubHeaderTitle ? 0 : -10,
//         duration: 200,
//         useNativeDriver: true,
//       }),
//     ]).start();
//   }, [showSubHeaderTitle, headerFadeAnim, headerTranslateAnim]);

//   const handleFavoritePress = () => {
//     setIsFavorite(prev => {
//       const newValue = !prev;

//       if (newValue) {
//         // When added to wishlist
//         setToastVisible(true);
//         setToastType('success');
//         setToastMessage(t('added_to_wishlist'));
//       } else {
//         // When removed from wishlist
//         setToastVisible(true);
//         setToastType('error');
//         setToastMessage(t('removed_from_wishlist'));
//       }

//       return newValue;
//     });
//   };

//   const { t, i18n } = useTranslation();
//   const handleSharePress = async () => {
//     try {
//       const shareUrl = `https://example.com/${countryName
//         .replace(/\s+/g, '-')
//         .toLowerCase()}`;
//       const message = `Check out this amazing destination: ${countryName}! 🌍\n${subtitle}\n\nLearn more here:\n${shareUrl}\n\nDownload our app or visit our site to explore more places.`;

//       const result = await Share.share({
//         title: `Explore ${countryName}`,
//         message,
//         url: shareUrl, // works on iOS, safe to keep
//       });

//       if (result.action === Share.sharedAction) {
//         if (result.activityType) {
//         } else {
//         }
//       } else if (result.action === Share.dismissedAction) {
//       }
//     } catch (error: any) { }
//   };


//   const CountryHeaderBar: React.FC<SubProps> = ({
//     countryName,
//     onBack,
//     onLike,
//     onShare,
//   }) => {
//     return (
//       <View style={styles.container}>
//         {/* Left: Back Button */}
//         <View style={styles.leftContainer}>
//           <TouchableOpacity onPress={onBack} style={styles.iconButton}>
//             <Image
//               source={require('../../assets/back_arrow_black.png')}
//               style={[
//                 styles.icon,
//                 I18nManager.isRTL && { transform: [{ scaleX: -1 }] },
//               ]}
//             />
//           </TouchableOpacity>
//         </View>

//         {/* Center Title */}
//         <Text style={styles.title} numberOfLines={1}>
//           {countryName}
//         </Text>

//         {/* Right: Like + Share */}
//         <View style={styles.rightContainer}>
//           <TouchableOpacity onPress={onLike} style={styles.iconButton}>
//             <Icon
//               name={isFavorite ? 'favorite' : 'favorite-border'}
//               size={26}
//               color={isFavorite ? '#FF4B4B' : '#000'}
//               style={{ marginRight: 10 }}
//             />
//           </TouchableOpacity>

//           <TouchableOpacity onPress={onShare} style={styles.iconButton}>
//             <Icon
//               name="share"
//               size={26}
//               color="#000"
//               style={I18nManager.isRTL && { transform: [{ scaleX: -1 }] }}
//             />
//           </TouchableOpacity>
//         </View>
//       </View>
//     );
//   };

//   return (
//     <View style={styles.headerContainer}>
//       <Animated.View
//         pointerEvents={showSubHeaderTitle ? 'auto' : 'none'}
//         style={[
//           {
//             opacity: headerFadeAnim,
//             transform: [{ translateY: headerTranslateAnim }],
//           },
//         ]}
//       >
//         <View>
//        // In CountryHeader.tsx, make sure the bar only renders when conditions are right:
//           {showSubHeaderTitle && showHeaderBar (
//             <CountryHeaderBar
//               countryName={countryName}
//               onBack={() => navigation.goBack()}
//               onLike={handleFavoritePress}
//               onShare={handleSharePress}
//             />
//           )}
//         </View>
//       </Animated.View>

//       {/* Image and overlay views container - Hide when hideImageBackground is true */}
//       {/* {!hideImageBackground && ( */}
//       <Animated.View
//         style={[
//           styles.imageWrapper,
//           {
//             opacity: Animated.multiply(
//               imageHeaderOpacity,
//               imageWrapperOpacity,
//             ),
//             // Hide from layout when fully faded out
//             ...(showSubHeaderTitle && { position: 'absolute', zIndex: -1 }),
//           },
//         ]}
//         pointerEvents={showSubHeaderTitle ? 'none' : 'auto'}
//       >
//         <View style={styles.imageContainer}>
//           <ImageBackground
//             source={{ uri: backgroundImage }}
//             style={styles.headerImage}
//             resizeMode="cover"
//             blurRadius={3}
//           >
//             <LinearGradient
//               colors={['rgba(0,0,0,0.4)', 'rgba(0,0,0,0.1)', 'transparent']}
//               style={styles.overlay}
//             />
//           </ImageBackground>
//         </View>

//         {/* Header Top */}
//         <View style={styles.headerTop}>
//           <View style={styles.leftGroup}>
//             <TouchableOpacity onPress={() => navigation.goBack()}>
//               <Image
//                 source={require('../../assets/arrow_left_white.png')}
//                 style={[
//                   styles.arrowLeftIcon,
//                   I18nManager.isRTL && { transform: [{ scaleX: -1 }] },
//                 ]}
//                 resizeMode="contain"
//               />
//             </TouchableOpacity>

//             {/* {showHeaderTitle && (
//                 <Text style={styles.headerTitleText}>{countryName}</Text>
//               )} */}
//           </View>

//           <View
//             style={[
//               styles.headerIcons,
//               I18nManager.isRTL && { transform: [{ scaleX: -1 }] },
//             ]}
//           >
//             <TouchableOpacity onPress={handleFavoritePress}>
//               <Icon
//                 name={isFavorite ? 'favorite' : 'favorite-border'}
//                 size={26}
//                 color={isFavorite ? '#FF4B4B' : '#fff'}
//                 style={{ marginRight: ScaleFont(15) }}
//               />
//             </TouchableOpacity>
//             <TouchableOpacity onPress={handleSharePress}>
//               <Image
//                 source={require('../../assets/share_icon.png')}
//                 style={[
//                   styles.shareIcon,
//                   I18nManager.isRTL && { transform: [{ scaleX: -1 }] },
//                 ]}
//                 resizeMode="contain"
//               />
//             </TouchableOpacity>
//           </View>
//         </View>

//         {/* Header Content */}
//         <View style={styles.headerContent}>
//           <Text style={styles.countryText}>{countryName}</Text>
//           <View style={styles.badge}>
//             <Text style={styles.badgeText}>{badgeText}</Text>
//           </View>
//           {appliedBefore &&
//             (() => {
//               const date = new Date(appliedBefore);

//               const formattedDate = date.toLocaleDateString(
//                 i18n.language === 'ar' ? 'ar-EG' : 'en-GB',
//                 { day: 'numeric', month: 'short', year: '2-digit' },
//               );

//               const formattedTime = date.toLocaleTimeString(
//                 i18n.language === 'ar' ? 'ar-EG' : 'en-GB',
//                 {
//                   hour: '2-digit',
//                   minute: '2-digit',
//                   hour12: true,
//                   timeZone: 'Asia/Dubai',
//                 },
//               );

//               const appliedBeforeText = t('visa_applied_before', {
//                 date: formattedDate,
//                 time: formattedTime,
//               });

//               return <Text style={styles.subText}>{appliedBeforeText}</Text>;
//             })()}
//           <View style={styles.bannerWrapper}>
//             <View style={styles.visaBadgeContainer}>
//               <View style={styles.visaBadge}>
//                 <Image
//                   source={require('../../assets/trophy.png')}
//                   style={[
//                     styles.bannerLeftTail,
//                     I18nManager.isRTL && { transform: [{ scaleX: -1 }] },
//                   ]}
//                 />
//                 <Text style={styles.bannerText}>{bannerText}</Text>
//               </View>
//             </View>
//           </View>
//         </View>
//       </Animated.View>
//       {/* )} */}

//       <CommonToast
//         visible={toastVisible}
//         type={toastType}
//         message={toastMessage}
//         onHide={handleToastHide}
//       />
//     </View>
//   );
// };

// export default CountryHeader;

// const styles = StyleSheet.create({
//   headerContainer: {
//     backgroundColor: '#000', // fallback background while image loads
//     position: 'relative',

//   },
//   imageWrapper: {
//     position: 'relative',
//   },
//   imageContainer: {
//     position: 'relative',
//     height: Platform.OS === 'android' ? ScaleFont(280) : ScaleFont(280),
//     width: '100%',
//     borderBottomWidth: 1,
//     borderBottomColor: '#E5E5E5',
//   },
//   visaBadgeContainer: {
//     position: 'absolute',
//     zIndex: 1,
//     marginTop: ScaleFont(45),
//   },
//   visaBadge: {
//     flexDirection: 'row',
//     paddingHorizontal: 10,
//     paddingVertical: 2,
//     backgroundColor: 'rgba(0, 0, 0, 0.6)',
//     borderTopLeftRadius: 10,
//     borderTopRightRadius: 10,
//   },
//   headerImage: {
//     height: '100%',
//     width: '100%',
//   },
//   overlay: {
//     ...StyleSheet.absoluteFillObject,
//   },
//   container: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     paddingHorizontal: ScaleFont(20),
//     paddingVertical: ScaleFont(10),
//     marginTop: Platform.OS === 'ios' ? 40 : 0,
//     backgroundColor: '#ffffff',
//   },
//   leftContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   rightContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   iconButton: {
//     padding: ScaleFont(6),
//   },
//   icon: {
//     width: ScaleFont(20),
//     height: ScaleFont(20),
//     resizeMode: 'contain',
//   },
//   title: {
//     fontFamily: Fonts.PoppinsMedium,
//     fontSize: ScaleFont(16),
//     color: '#000',
//     marginLeft: ScaleFont(8),
//   },
//   blurWrapper: {
//     position: 'absolute',
//     bottom: 0,
//     left: 0,
//     right: 0,
//     height: '75%', // 👈 reduced from 75%
//     zIndex: 1, // over image, under text
//     overflow: 'hidden',
//   },
//   progressiveBlurContainer: {
//     flex: 1,
//   },

//   bottomFade: {
//     position: 'absolute',
//     left: 0,
//     right: 0,
//     bottom: 0,
//     height: ScaleFont(150), // controls how tall the fade is
//     zIndex: 0,
//   },
//   headerTop: {
//     position: 'absolute',
//     top: Platform.OS === 'android' ? ScaleFont(30) : ScaleFont(40),
//     left: 0,
//     right: 0,
//     paddingHorizontal: ScaleFont(20),
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     zIndex: 10,
//     pointerEvents: 'box-none', // Allow touches to pass through empty areas
//   },
//   leftGroup: {
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   headerTitleText: {
//     color: '#fff',
//     fontSize: ScaleFont(16),
//     marginLeft: ScaleFont(8),
//     fontFamily: Fonts.PoppinsMedium,
//   },
//   headerIcons: {
//     flexDirection: 'row',
//     marginRight: ScaleFont(10),
//   },
//   arrowLeftIcon: {
//     width: ScaleFont(24),
//     height: ScaleFont(24),
//     marginLeft: ScaleFont(10),
//   },
//   shareIcon: {
//     width: ScaleFont(28),
//     height: ScaleFont(28),
//   },
//   headerContent: {
//     position: 'absolute',
//     top: ScaleFont(85),
//     left: 0,
//     right: 0,
//     alignItems: 'center',
//     zIndex: 10,
//     pointerEvents: 'box-none', // Allow touches to pass through empty areas
//   },
//   countryText: {
//     color: '#ffffff',
//     fontSize: ScaleFont(26),
//     fontFamily: Fonts.PoppinsMedium,
//   },
//   badge: {
//     backgroundColor: 'rgba(255,255,255,0.40)',
//     height: ScaleFont(31),
//     paddingHorizontal: ScaleFont(10),
//     // width: ScaleFont(116),
//     borderRadius: ScaleFont(20),
//     alignItems: 'center',
//     justifyContent: 'center',
//     marginTop: ScaleFont(4),
//   },
//   badgeText: {
//     color: '#fff',
//     fontSize: ScaleFont(10),
//     marginTop: ScaleFont(2),
//     fontFamily: Fonts.PoppinsRegular,
//   },
//   subText: {
//     color: '#fff',
//     marginTop: ScaleFont(8),
//     fontSize: ScaleFont(12),
//     fontFamily: Fonts.PoppinsRegular,
//   },
//   bannerWrapper: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     // marginTop: ScaleFont(17),
//     marginTop: Platform.OS === "ios" ? ScaleFont(30) : ScaleFont(17),
//   },
//   bannerLeftTail: {
//     width: ScaleFont(20),
//     height: ScaleFont(20),
//     margin: 5,
//   },
//   bannerRightTail: {
//     marginLeft: -ScaleFont(6),
//     borderBottomLeftRadius: ScaleFont(3),
//     marginTop: ScaleFont(13),
//     width: ScaleFont(24),
//     height: ScaleFont(28),
//     // zIndex:1
//   },
//   bannerCenter: {
//     borderTopLeftRadius: ScaleFont(4),
//     borderBottomLeftRadius: ScaleFont(4),
//     borderTopRightRadius: ScaleFont(4),
//     borderBottomRightRadius: ScaleFont(4),
//     alignItems: 'center',
//     justifyContent: 'center',
//     shadowColor: '#000',
//     shadowOpacity: ScaleFont(0.1),
//     shadowRadius: ScaleFont(3),
//     elevation: ScaleFont(3),
//     zIndex: 1,
//   },
//   bannerText: {
//     color: '#FFD754',
//     fontSize: ScaleFont(12),
//     paddingVertical: ScaleFont(6),
//     paddingHorizontal: ScaleFont(2),
//     textAlign: 'center',
//     fontFamily: Fonts.PoppinsMedium,
//   },
// });
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  TouchableOpacity,
  Platform,
  Image,
  Share,
  I18nManager,
  Animated,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigations/AppNavigator';
import { useTranslation } from 'react-i18next';
import CommonToast from '../../common/CommonToast';

interface SubHeaderBarProps {
  countryName: string;
  isFavorite: boolean;
  onBack: () => void;
  onLike: () => void;
  onShare: () => void;
}

interface CountryHeaderProps {
  countryName: string;
  backgroundImage: string;
  subtitle: string;
  badgeText: string;
  bannerText: string;
  showHeaderTitle?: boolean;
  showSubHeaderTitle?: boolean;
  hideImageBackground?: boolean;
  visaProcessed?: number;
  getVisaDays?: number;
  appliedBefore?: string;
  showHeaderBar?: boolean;
}

const CountryHeaderBar: React.FC<SubHeaderBarProps> = ({
  countryName,
  isFavorite,
  onBack,
  onLike,
  onShare,
}) => {
  return (
    <View style={styles.subHeaderContainer}>
      {/* Left: Back Button */}
      <View style={styles.leftContainer}>
        <TouchableOpacity onPress={onBack} style={styles.iconButton}>
          <Image
            source={require('../../assets/back_arrow_black.png')}
            style={[
              styles.backIcon,
              I18nManager.isRTL && { transform: [{ scaleX: -1 }] },
            ]}
          />
        </TouchableOpacity>
      </View>

      {/* Center Title */}
      <Text style={styles.subHeaderTitle} numberOfLines={1}>
        {countryName}
      </Text>

      {/* Right: Like + Share */}
      <View style={styles.rightContainer}>
        <TouchableOpacity onPress={onLike} style={styles.iconButton}>
          <Icon
            name={isFavorite ? 'favorite' : 'favorite-border'}
            size={26}
            color={isFavorite ? '#FF4B4B' : '#000'}
            style={{ marginRight: 10 }}
          />
        </TouchableOpacity>

        <TouchableOpacity onPress={onShare} style={styles.iconButton}>
          <Icon
            name="share"
            size={26}
            color="#000"
            style={I18nManager.isRTL && { transform: [{ scaleX: -1 }] }}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const CountryHeader: React.FC<CountryHeaderProps> = ({
  countryName,
  backgroundImage,
  subtitle,
  badgeText,
  bannerText,
  showHeaderTitle,
  showSubHeaderTitle,
  hideImageBackground = false,
  visaProcessed,
  getVisaDays,
  appliedBefore,
  showHeaderBar = true,
}) => {
  const [isFavorite, setIsFavorite] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>('success');
  const { t, i18n } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const headerFadeAnim = useRef(new Animated.Value(showSubHeaderTitle ? 1 : 0)).current;
  const headerTranslateAnim = useRef(new Animated.Value(showSubHeaderTitle ? 0 : -10)).current;
    console.log("####headerTranslateAnim", headerTranslateAnim)

  const handleToastHide = () => {
    setToastVisible(false);
  };

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerFadeAnim, {
        toValue: showSubHeaderTitle ? 1 : 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(headerTranslateAnim, {
        toValue: showSubHeaderTitle ? 0 : -10,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  }, [showSubHeaderTitle, headerFadeAnim, headerTranslateAnim]);

  const handleFavoritePress = () => {
    setIsFavorite(prev => {
      const newValue = !prev;

      if (newValue) {
        setToastVisible(true);
        setToastType('success');
        setToastMessage(t('added_to_wishlist'));
      } else {
        setToastVisible(true);
        setToastType('error');
        setToastMessage(t('removed_from_wishlist'));
      }

      return newValue;
    });
  };

  const handleSharePress = async () => {
    try {
      const shareUrl = `https://example.com/${countryName
        .replace(/\s+/g, '-')
        .toLowerCase()}`;
      const message = `Check out this amazing destination: ${countryName}! 🌍\n${subtitle}\n\nLearn more here:\n${shareUrl}\n\nDownload our app or visit our site to explore more places.`;

      const result = await Share.share({
        title: `Explore ${countryName}`,
        message,
        url: shareUrl,
      });

      if (result.action === Share.sharedAction) {
        // Handle successful share
      }
    } catch (error: any) {
      console.error('Share error:', error);
    }
  };

  const handleBackPress = () => {
    navigation.goBack();
  };

  return (
    <View style={styles.headerContainer}>
      {/* Animated Sub-Header Bar */}
      {/* {showSubHeaderTitle && showHeaderBar && (
        <Animated.View
          pointerEvents="auto"
          style={[
            styles.subHeaderWrapper,
            {
              opacity: headerFadeAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0, 1],
                extrapolate: 'clamp',
              }),
              transform: [{ translateY: headerTranslateAnim }],
            },
          ]}
        >
          <CountryHeaderBar
            countryName={countryName}
            isFavorite={isFavorite}
            onBack={handleBackPress}
            onLike={handleFavoritePress}
            onShare={handleSharePress}
          />
        </Animated.View>
      )} */}

      {/* Main Header Image Section - Only show when sub-header is NOT visible */}
      {!showSubHeaderTitle && (
        <View style={styles.imageWrapper}>
          <View style={styles.imageContainer}>
            <ImageBackground
              source={{ uri: backgroundImage }}
              style={styles.headerImage}
              resizeMode="cover"
              blurRadius={3}
            >
              <LinearGradient
                colors={['rgba(0,0,0,0.4)', 'rgba(0,0,0,0.1)', 'transparent']}
                style={styles.overlay}
              />
            </ImageBackground>
          </View>

          {/* Header Top - Back, Like, Share Buttons */}
          <View style={styles.headerTop}>
            <View style={styles.leftGroup}>
              <TouchableOpacity onPress={handleBackPress}>
                <Image
                  source={require('../../assets/arrow_left_white.png')}
                  style={[
                    styles.arrowLeftIcon,
                    I18nManager.isRTL && { transform: [{ scaleX: -1 }] },
                  ]}
                  resizeMode="contain"
                />
              </TouchableOpacity>
            </View>

            <View
              style={[
                styles.headerIcons,
                I18nManager.isRTL && { transform: [{ scaleX: -1 }] },
              ]}
            >
              <TouchableOpacity onPress={handleFavoritePress}>
                <Icon
                  name={isFavorite ? 'favorite' : 'favorite-border'}
                  size={26}
                  color={isFavorite ? '#FF4B4B' : '#fff'}
                  style={{ marginRight: ScaleFont(15) }}
                />
              </TouchableOpacity>
              <TouchableOpacity onPress={handleSharePress}>
                <Image
                  source={require('../../assets/share_icon.png')}
                  style={[
                    styles.shareIcon,
                    I18nManager.isRTL && { transform: [{ scaleX: -1 }] },
                  ]}
                  resizeMode="contain"
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Header Content - Country Name, Badge, Banner */}
          <View style={styles.headerContent}>
            <Text style={styles.countryText}>{countryName}</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{badgeText}</Text>
            </View>

            {appliedBefore && (() => {
              const date = new Date(appliedBefore);
              const formattedDate = date.toLocaleDateString(
                i18n.language === 'ar' ? 'ar-EG' : 'en-GB',
                { day: 'numeric', month: 'short', year: '2-digit' },
              );
              const formattedTime = date.toLocaleTimeString(
                i18n.language === 'ar' ? 'ar-EG' : 'en-GB',
                {
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: true,
                  timeZone: 'Asia/Dubai',
                },
              );
              const appliedBeforeText = t('visa_applied_before', {
                date: formattedDate,
                time: formattedTime,
              });

              return <Text style={styles.subText}>{appliedBeforeText}</Text>;
            })()}

            <View style={styles.bannerWrapper}>
              <View style={styles.visaBadgeContainer}>
                <View style={styles.visaBadge}>
                  <Image
                    source={require('../../assets/trophy.png')}
                    style={[
                      styles.bannerLeftTail,
                      I18nManager.isRTL && { transform: [{ scaleX: -1 }] },
                    ]}
                  />
                  <Text style={styles.bannerText}>{bannerText}</Text>
                </View>
              </View>
            </View>
          </View>
        </View>
      )}

      {/* Toast Notification */}
      <CommonToast
        visible={toastVisible}
        type={toastType}
        message={toastMessage}
        onHide={handleToastHide}
      />
    </View>
  );
};

export { CountryHeaderBar };
export default CountryHeader;

const styles = StyleSheet.create({
  headerContainer: {
    backgroundColor: '#000',
    position: 'relative',
  },
  subHeaderWrapper: {
    position: 'relative',
    width: '100%',
    zIndex: 1000,
    backgroundColor: '#ffffff',
    elevation: Platform.OS === 'android' ? 4 : 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  subHeaderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: ScaleFont(20),
    paddingVertical: ScaleFont(10),
    // marginTop: Platform.OS === 'ios' ? 40 : 0,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  leftContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rightContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    padding: ScaleFont(6),
  },
  backIcon: {
    width: ScaleFont(20),
    height: ScaleFont(20),
    resizeMode: 'contain',
  },
  subHeaderTitle: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(16),
    color: '#000',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: ScaleFont(10),
  },
  imageWrapper: {
    position: 'relative',
  },
  imageContainer: {
    position: 'relative',
    height: Platform.OS === 'android' ? ScaleFont(280) : ScaleFont(280),
    width: '100%',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  headerImage: {
    height: '100%',
    width: '100%',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },
  headerTop: {
    position: 'absolute',
    top: Platform.OS === 'android' ? ScaleFont(15) : ScaleFont(15),
    left: 0,
    right: 0,
    paddingHorizontal: ScaleFont(20),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 10,
    pointerEvents: 'box-none',
  },
  leftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIcons: {
    flexDirection: 'row',
    marginRight: ScaleFont(10),
  },
  arrowLeftIcon: {
    width: ScaleFont(24),
    height: ScaleFont(24),
    marginLeft: ScaleFont(10),
  },
  shareIcon: {
    width: ScaleFont(28),
    height: ScaleFont(28),
  },
  headerContent: {
    position: 'absolute',
    top: ScaleFont(85),
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 10,
    pointerEvents: 'box-none',
  },
  countryText: {
    color: '#ffffff',
    fontSize: ScaleFont(26),
    fontFamily: Fonts.PoppinsMedium,
  },
  badge: {
    backgroundColor: 'rgba(255,255,255,0.40)',
    height: ScaleFont(31),
    paddingHorizontal: ScaleFont(10),
    borderRadius: ScaleFont(20),
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: ScaleFont(4),
  },
  badgeText: {
    color: '#fff',
    fontSize: ScaleFont(10),
    marginTop: ScaleFont(2),
    fontFamily: Fonts.PoppinsRegular,
  },
  subText: {
    color: '#fff',
    marginTop: ScaleFont(8),
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
  },
  bannerWrapper: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    marginTop: Platform.OS === 'ios' ? ScaleFont(-10) : ScaleFont(-20),
  },
  visaBadgeContainer: {
    position: 'absolute',
    zIndex: 1,
    marginTop: ScaleFont(45),
  },
  visaBadge: {
    flexDirection: 'row',
    paddingHorizontal: 10,
    paddingVertical: 2,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  bannerLeftTail: {
    width: ScaleFont(20),
    height: ScaleFont(20),
    margin: 5,
  },
  bannerText: {
    color: '#FFD754',
    fontSize: ScaleFont(12),
    paddingVertical: ScaleFont(6),
    paddingHorizontal: ScaleFont(2),
    textAlign: 'center',
    fontFamily: Fonts.PoppinsMedium,
  },
});
