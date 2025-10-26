import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  TouchableOpacity,
  Platform,
  Image,
  Share,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigations/AppNavigator';
import { BlurView } from '@react-native-community/blur';


interface Props {
  countryName: string;
  backgroundImage: string;
  subtitle: string;
  badgeText: string;
  bannerText: string;
  showHeaderTitle?: boolean;
}

const CountryHeader: React.FC<Props> = ({
  countryName,
  backgroundImage,
  subtitle,
  badgeText,
  bannerText,
  showHeaderTitle,
}) => {
  const [isFavorite, setIsFavorite] = useState(false);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();


  const handleFavoritePress = () => {
    setIsFavorite(prev => !prev);
  };

  const handleSharePress = async () => {
    try {
      const shareUrl = `https://example.com/${countryName.replace(/\s+/g, '-').toLowerCase()}`;
      const message = `Check out this amazing destination: ${countryName}! 🌍\n${subtitle}\n\nLearn more here:\n${shareUrl}\n\nDownload our app or visit our site to explore more places.`;

      const result = await Share.share({
        title: `Explore ${countryName}`,
        message,
        url: shareUrl, // works on iOS, safe to keep
      });

      if (result.action === Share.sharedAction) {
        if (result.activityType) {
          console.log('Shared with activity type: ', result.activityType);
        } else {
          console.log('Content shared successfully');
        }
      } else if (result.action === Share.dismissedAction) {
        console.log('Share dismissed');
      }
    } catch (error: any) {
      console.error('Error sharing:', error.message);
    }
  };




  return (
    <View style={styles.headerContainer}>
      {/* <StatusBar
        barStyle="light-content"
        translucent
        backgroundColor="transparent"
      /> */}
      <ImageBackground
        source={{ uri: backgroundImage }}
        style={styles.headerImage}
        resizeMode="cover"
        blurRadius={10}
      >
        {/* Gradient overlay for better visibility */}
        <LinearGradient
          colors={['rgba(0,0,0,0.4)', 'rgba(0,0,0,0.1)', 'transparent']}
          style={styles.overlay}
        />

        {/* === Progressive blur at bottom (lighter and lower) === */}
        {/* <View style={styles.blurWrapper}>
          <View style={styles.progressiveBlurContainer}>
            <BlurView
              style={StyleSheet.absoluteFill}
              blurType="light"
              blurAmount={1}
              // reducedTransparencyFallbackColor="black"
            />
            <LinearGradient
              colors={[
                'rgba(255,255,255,0)',  // no effect near middle
                'rgba(255,255,255,0.05)',
                'rgba(255,255,255,0.15)',
                'rgba(255,255,255,0.25)',
                'rgba(255,255,255,0.35)',
              ]}
              start={{ x: 0.5, y: 0.55 }} // 👈 start fade lower (55% of height)
              end={{ x: 0.5, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
          </View>
        </View> */}



        <View style={styles.headerTop}>
          <View style={styles.leftGroup}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Image
                source={require('../../assets/arrow_left_white.png')}
                style={styles.arrowLeftIcon}
                resizeMode="contain"
              />
            </TouchableOpacity>

            {showHeaderTitle && (
              <Text style={styles.headerTitleText}>{countryName}</Text>
            )}
          </View>

          <View style={styles.headerIcons}>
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
                style={styles.shareIcon}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.headerContent}>
          <Text style={styles.countryText}>{countryName}</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badgeText}</Text>
          </View>
          <Text style={styles.subText}>{subtitle}</Text>

          <View style={styles.bannerWrapper}>
            {/* Left Tail Image */}
            <Image
              source={require('../../assets/banner_left_tail.png')}
              style={styles.bannerLeftTail}
            // resizeMode="stretch"
            />

            {/* Center Gradient Box */}
            <LinearGradient
              colors={['#D6E9ED', '#BADEF4', '#CDD2ED', '#E2E1F0']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.bannerCenter}
            >
              <Text style={styles.bannerText}>{bannerText}</Text>
            </LinearGradient>

            {/* Right Tail Image */}
            <Image
              source={require('../../assets/banner_right_tail.png')}
              style={styles.bannerRightTail}
            // resizeMode="contain"
            />
          </View>
        </View>
      </ImageBackground>
    </View>
  );
};

export default CountryHeader;

const styles = StyleSheet.create({
  headerContainer: {
    backgroundColor: '#000', // fallback background while image loads
  },
  headerImage: {
    height: Platform.OS === 'android' ? ScaleFont(359) : ScaleFont(380),
    justifyContent: 'space-between',

  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },
  blurWrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '75%', // 👈 reduced from 75%
    zIndex: 1, // over image, under text
    overflow: 'hidden',
  },
  progressiveBlurContainer: {
    flex: 1,
  },



  bottomFade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: ScaleFont(150), // controls how tall the fade is
    zIndex: 0,
  },
  headerTop: {
    marginTop: Platform.OS === 'android' ? ScaleFont(30) : ScaleFont(40),
    paddingHorizontal: ScaleFont(20),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 5,
  },
  leftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitleText: {
    color: '#fff',
    fontSize: ScaleFont(16),
    marginLeft: ScaleFont(8),
    fontFamily: Fonts.PoppinsMedium,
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
    marginTop: ScaleFont(85),
    // bottom: ScaleFont(50),
    left: ScaleFont(0),
    right: ScaleFont(0),
    alignItems: 'center',
    zIndex: 5,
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
    // width: ScaleFont(116),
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
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: ScaleFont(15),
  },
  bannerLeftTail: {
    marginRight: -ScaleFont(5),
    borderBottomRightRadius: ScaleFont(2),
    marginTop: ScaleFont(13),
    width: ScaleFont(24),
    height: ScaleFont(28),
  },
  bannerRightTail: {
    marginLeft: -ScaleFont(6),
    borderBottomLeftRadius: ScaleFont(3),
    marginTop: ScaleFont(13),
    width: ScaleFont(24),
    height: ScaleFont(28),
    // zIndex:1
  },
  bannerCenter: {

    borderTopLeftRadius: ScaleFont(4),
    borderBottomLeftRadius: ScaleFont(4),
    borderTopRightRadius: ScaleFont(4),
    borderBottomRightRadius: ScaleFont(4),
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: ScaleFont(0.1),
    shadowRadius: ScaleFont(3),
    elevation: ScaleFont(3),
    zIndex: 1,
  },
  bannerText: {
    color: '#00366B',
    fontSize: ScaleFont(12),
    paddingVertical: ScaleFont(6),
    paddingHorizontal: ScaleFont(18),
    textAlign: 'center',
    fontFamily: Fonts.PoppinsRegular,
  },
});
