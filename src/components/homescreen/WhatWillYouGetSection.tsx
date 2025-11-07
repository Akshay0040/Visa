
import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Image, Dimensions, TouchableOpacity, Modal, ActivityIndicator } from 'react-native';
import { Text } from 'react-native-paper';
import { Fonts } from '../../common/Fonts';
import { ScaleFont } from '../../common/ScaleFonts';
import { useTranslation } from 'react-i18next';
import ImageViewer from 'react-native-image-zoom-viewer';
import ApiService from '../../services/ApiService';

const { width: screenWidth } = Dimensions.get('window');

interface VisaStepsResponse {
  context: {
    statusCode: number;
    trackingId: string;
    message: string;
    tte: null;
    transactionId: string;
  };
  response: Array<{
    visaMode: string;
    visaName: string;
    icon: string;
    steps: Array<{
      order: number;
      title: string;
      description: string;
    }>;
    sampleVisa: {
      fileName: string;
    };
  }>;
  error: null;
}

interface Props {
  code?: string;
}

const WhatWillYouGetSection: React.FC<Props> = ({ code }) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [sampleVisaImageUrl, setSampleVisaImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const { t } = useTranslation();

  // Fetch sample visa image from API
  useEffect(() => {
    let isMounted = true;

    const fetchSampleVisa = async () => {
      if (!code) {
        // Fallback to local image if no code provided
        if (isMounted) {
          setSampleVisaImageUrl(null);
          setLoading(false);
        }
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const response = await ApiService.request<VisaStepsResponse>(
          `meta/visasteps?EntityId=68df7149872198361965b962&IsoCode2=${code}`,
          {},
          'GET'
        );

        console.log('Sample Visa API Response:', JSON.stringify(response, null, 2));

        if (
          response?.context?.statusCode === 200 &&
          Array.isArray(response?.response) &&
          response.response.length > 0
        ) {
          const visaData = response.response[0];
          const fileName = visaData?.sampleVisa?.fileName;

          if (fileName) {
            if (isMounted) {
              setSampleVisaImageUrl(fileName);
              setError(null);
            }
          } else {
            throw new Error('No sample visa image found in API response.');
          }
        } else {
          throw new Error('Invalid API response structure.');
        }
      } catch (e: any) {
        console.error('❌ Sample Visa API Error:', e);
        if (isMounted) {
          setError(e?.message || 'Failed to load sample visa image.');
          setSampleVisaImageUrl(null);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchSampleVisa();

    return () => {
      isMounted = false;
    };
  }, [code]);

  // Helper function to get fallback image source
  const getFallbackImageSource = () => {
    return require('../../assets/sample_visa.jpg');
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

  // Show loading state
  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.widgetContainer}>
          <Text style={styles.heading}>{t('what_you_will_get')}</Text>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#0080FF" />
          </View>
        </View>
      </View>
    );
  }

  // Don't render if there's an error and no fallback
  if (error && !sampleVisaImageUrl) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.widgetContainer}>
        <Text style={styles.heading}>{t('what_you_will_get')}</Text>

        <View style={styles.visaContainer}>
          <TouchableOpacity onPress={openGallery} style={styles.visaImageContainer} disabled={loading}>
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
                source={require('../../assets/sample_stamp.png')}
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
            backgroundColor="rgba(0,0,0,0.9)"
            saveToLocalByLongPress={false}
            renderIndicator={() => null}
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
    borderColor: '#F2F2F8',
    borderRadius: ScaleFont(20),
    paddingVertical: ScaleFont(20),
    paddingHorizontal: ScaleFont(20),
    backgroundColor: '#FFFFFF',
  },
  heading: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(16),
    color: '#00366B',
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
    bottom: ScaleFont(40),
    right: ScaleFont(-38),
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
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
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

