import React, { useMemo, useState } from 'react';
import {
  StyleSheet,
  View,
  Image,
  Dimensions,
  TouchableOpacity,
  Modal,
} from 'react-native';
import { Text } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import ImageViewer from 'react-native-image-zoom-viewer';

import { Fonts } from '../../../common/Fonts';
import { ScaleFont } from '../../../common/ScaleFonts';
import { Images } from '../../../assets/images';

const { width: screenWidth } = Dimensions.get('window');

const WhatWillYouGetReviewSection: React.FC = () => {
  const { t } = useTranslation();
  const [isModalVisible, setIsModalVisible] = useState(false);

  const images = useMemo(
    () => [
      {
        url: '',
        props: { source: Images.sampleVisaIcon },
      },
    ],
    [],
  );

  return (
    <View style={styles.container}>
      <View style={styles.widgetContainer}>
        <Text style={styles.heading}>{t('what_you_will_get')}</Text>

        <View style={styles.visaContainer}>
          <TouchableOpacity
            onPress={() => setIsModalVisible(true)}
            style={styles.visaImageContainer}
            activeOpacity={0.85}
          >
            <Image
              source={Images.sampleVisaIcon}
              style={styles.visaImage}
              resizeMode="contain"
            />
          </TouchableOpacity>

          <Text style={styles.sampleVisaText}>{t('sample_visa')}</Text>
        </View>

        <Modal
          visible={isModalVisible}
          transparent
          onRequestClose={() => setIsModalVisible(false)}
          presentationStyle="fullScreen"
        >
          <ImageViewer
            imageUrls={images}
            enableSwipeDown
            onSwipeDown={() => setIsModalVisible(false)}
            onClick={() => setIsModalVisible(false)}
            backgroundColor="rgba(0,0,0,0.9)"
            saveToLocalByLongPress={false}
            renderIndicator={() => null}
            enablePreload
            flipThreshold={50}
            doubleClickInterval={300}
            useNativeDriver
            maxOverflow={100}
          />
        </Modal>
      </View>
    </View>
  );
};

export default WhatWillYouGetReviewSection;

const styles = StyleSheet.create({
  container: {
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
    width: '100%',
    borderRadius: ScaleFont(15),
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    borderWidth: ScaleFont(1),
    borderColor: '#EAEAEB',
  },
  visaImage: {
    width: '100%',
    height: screenWidth * 1,
  },
  sampleVisaText: {
    marginTop: ScaleFont(10),
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: '#BDBFC1',
    fontStyle: 'italic',
    alignSelf: 'flex-start',
  },
});

