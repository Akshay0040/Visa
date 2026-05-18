
import React, { useState } from 'react';
import { StyleSheet, View, Image, Dimensions, TouchableOpacity, Modal } from 'react-native';
import { Text } from 'react-native-paper';
import { Fonts } from '../../common/Fonts';
import { ScaleFont } from '../../common/ScaleFonts';
import { useTranslation } from 'react-i18next';
import ImageViewer from 'react-native-image-zoom-viewer';
import { Images } from '../../assets/images';
import { AppColors } from '../../common/Colors';
import type { PdpSteps } from '../../services/b2cTypes';

const { width: screenWidth } = Dimensions.get('window');

interface Props {
  code?: string;
  stepsData?: PdpSteps;
}

const WhatWillYouGetSection: React.FC<Props> = ({ stepsData }) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const sampleVisaImageUrl: string | null = null;
  const { t } = useTranslation();

  // Helper function to get fallback image source
  const getFallbackImageSource = () => {
    return Images.sampleVisaIcon;
  };

  const openGallery = () => {
    setIsModalVisible(true);
  };

  const closeGallery = () => {
    setIsModalVisible(false);
  };

  // Prepare images for ImageViewer
  const images = sampleVisaImageUrl
    ? [
        {
          url: sampleVisaImageUrl,
        },
      ]
    : [
        {
          url: '',
          props: {
            source: getFallbackImageSource(),
          },
        },
      ];

  if (!stepsData) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.widgetContainer}>
        <Text style={styles.heading}>{t('what_you_will_get')}</Text>

        <View style={styles.visaContainer}>
          <TouchableOpacity onPress={openGallery} style={styles.visaImageContainer}>
            {sampleVisaImageUrl ? (
              <Image
                source={{ uri: sampleVisaImageUrl }}
                style={styles.visaImage}
                resizeMode="contain"
              />
            ) : (
              <Image
                source={getFallbackImageSource()}
                style={styles.visaImage}
                resizeMode="contain"
              />
            )}

            {/* Stamp overlay positioned exactly as in the image */}
            <View style={styles.stampContainer}>
              <Image
                source={Images.sampleStampIcon}
                style={styles.stampImage}
                resizeMode="contain"
              />
            </View>
          </TouchableOpacity>
        </View>

        {/* Gallery Modal */}
        <Modal
          visible={isModalVisible}
          transparent={true}
          onRequestClose={closeGallery}
          presentationStyle="fullScreen" // Important for iOS
        >
          <ImageViewer
            imageUrls={images}
            enableSwipeDown={true}
            onSwipeDown={closeGallery}
            onClick={closeGallery}
            backgroundColor={AppColors.black_060}
            saveToLocalByLongPress={false}
            renderIndicator={() => <View />}
            enablePreload={true}
            flipThreshold={50}
            doubleClickInterval={300}
            // Additional iOS-specific props
            useNativeDriver={true}
            maxOverflow={100}
          />
        </Modal>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: ScaleFont(28),
    paddingVertical: ScaleFont(10),
    marginVertical: ScaleFont(10),
  },
  widgetContainer: {
    borderWidth: ScaleFont(2),
    borderColor: AppColors.blue_007,
    borderRadius: ScaleFont(20),
    paddingVertical: ScaleFont(20),
    paddingHorizontal: ScaleFont(20),
    backgroundColor: AppColors.white,
  },
  heading: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(16),
    color: AppColors.blue_003,
    marginBottom: ScaleFont(10),
  },
  visaContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  visaImageContainer: {
    position: 'relative',
  },
  visaImage: {
    width: screenWidth * 1,
    height: screenWidth * 1,
    borderRadius: ScaleFont(15),
  },
  stampContainer: {
    position: 'absolute',
    bottom: ScaleFont(80),
    right: ScaleFont(-45),
    zIndex: 1,
  },
  stampImage: {
    width: ScaleFont(160),
    height: ScaleFont(160),
    opacity: 0.5,
    transform: [{ rotate: '-25deg' }],
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: AppColors.black_065,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    height: '80%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullScreenImage: {
    width: '100%',
    height: '100%',
    borderRadius: ScaleFont(10),
  },
  loadingContainer: {
    height: screenWidth * 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default WhatWillYouGetSection;


// import React, { useState } from 'react';
// import { StyleSheet, View, Image, Dimensions, TouchableOpacity, Modal } from 'react-native';
// import { Text } from 'react-native-paper';
// import { Fonts } from '../../common/Fonts';
// import { ScaleFont } from '../../common/ScaleFonts';
// import visaInfo from '../../data/visaInfo.json';
// import { useTranslation } from 'react-i18next';
// import ImageViewer from 'react-native-image-zoom-viewer';


// const { width: screenWidth } = Dimensions.get('window');

// const WhatWillYouGetSection: React.FC = () => {
//   const [isModalVisible, setIsModalVisible] = useState(false);
//   const sampleVisa = visaInfo.sampleVisa;
//   const { t } = useTranslation();

//   // Helper function to get image source based on path
//   const getImageSource = (imagePath: string) => {
//     const imageMap: { [key: string]: any } = {
//       '../assets/sample_visa.jpg': require('../../assets/sample_visa.jpg'),
//       '../assets/sample_stamp.png': require('../../assets/sample_stamp.png'),
//     };
//     return imageMap[imagePath] || require('../../assets/sample_visa.jpg');
//   };

//   const openGallery = () => {
//     setIsModalVisible(true);
//   };

//   const closeGallery = () => {
//     setIsModalVisible(false);
//   };

//   return (
//     <View style={styles.container}>
//       <View style={styles.widgetContainer}>
//         <Text style={styles.heading}>{t('what_you_will_get')}</Text>

//         <View style={styles.visaContainer}>
//           <TouchableOpacity onPress={openGallery} style={styles.visaImageContainer}>
//             <Image
//               source={getImageSource(sampleVisa.visaImage)}
//               style={styles.visaImage}
//               resizeMode="contain"
//             />

//             {/* Stamp overlay positioned exactly as in the image */}
//             <View style={styles.stampContainer}>
//               <Image
//                 source={getImageSource(sampleVisa.stampImage)}
//                 style={styles.stampImage}
//                 resizeMode="contain"
//               />
//             </View>
//           </TouchableOpacity>
//         </View>

//         {/* Gallery Modal */}
//         <Modal
//           visible={isModalVisible}
//           transparent={true}
//           onRequestClose={closeGallery}
//         >
//           {/* <ImageViewer
//             imageUrls={[{ props: { source: getImageSource(sampleVisa.visaImage) } }]}
//             enableSwipeDown={true}
//             onSwipeDown={closeGallery}
//             onClick={closeGallery} // Tap to close
//             backgroundColor="rgba(0,0,0,0.9)"
//             saveToLocalByLongPress={false} // Disable long press save option
//             renderIndicator={() => null} // Remove image count dots
//           /> */}

//           <ImageViewer
//             imageUrls={[{ props: { source: getImageSource(sampleVisa.visaImage) } }]}
//             enableSwipeDown={true}
//             onSwipeDown={closeGallery}
//             onClick={closeGallery}
//             backgroundColor="rgba(0,0,0,0.9)"
//             saveToLocalByLongPress={false}
//             renderIndicator={() => null}
//             enablePreload={true}        // 👈 Add this
//             flipThreshold={50}          // 👈 Helps with gesture detection
//             doubleClickInterval={300}   // Optional: improves double-tap zoom
//           />
//         </Modal>

//       </View>
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     paddingHorizontal: ScaleFont(28),
//     paddingVertical: ScaleFont(10),
//     marginVertical: ScaleFont(10),
//   },
//   widgetContainer: {
//     borderWidth: ScaleFont(2),
//     borderColor: '#F2F2F8',
//     borderRadius: ScaleFont(20),
//     paddingVertical: ScaleFont(20),
//     paddingHorizontal: ScaleFont(20),
//     backgroundColor: '#FFFFFF',
//   },
//   heading: {
//     fontFamily: Fonts.PoppinsMedium,
//     fontSize: ScaleFont(16),
//     color: '#00366B',
//     marginBottom: ScaleFont(10),
//   },
//   visaContainer: {
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   visaImageContainer: {
//     position: 'relative',
//   },
//   visaImage: {
//     width: screenWidth * 1,
//     height: screenWidth * 1,
//     borderRadius: ScaleFont(15),
//   },
//   stampContainer: {
//     position: 'absolute',
//     bottom: ScaleFont(40),
//     right: ScaleFont(-38),
//     zIndex: 1,
//   },
//   stampImage: {
//     width: ScaleFont(160),
//     height: ScaleFont(160),
//     opacity: 0.5,
//     transform: [{ rotate: '-25deg' }],
//   },
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: 'rgba(0, 0, 0, 0.9)',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   modalContent: {
//     width: '90%',
//     height: '80%',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   fullScreenImage: {
//     width: '100%',
//     height: '100%',
//     borderRadius: ScaleFont(10),
//   },
// });

// export default WhatWillYouGetSection;
