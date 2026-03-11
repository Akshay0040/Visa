import React, { useState, useCallback, useEffect } from 'react';
import { Platform, Share, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppColors } from '../common/Colors';
import { ScaleFont } from '../common/ScaleFonts';
import PaymentStep from '../components/application/steps/PaymentStep';
import PaymentSuccessStep from '../components/application/steps/PaymentSuccessStep';
import type { PaymentSuccessData } from '../components/application/steps/PaymentSuccessStep';
import type { RootStackParamList } from '../navigations/AppNavigator';
import PaymentProcessingStep from '../components/application/steps/PaymentProcessingStep';
import ReactNativeBlobUtil from 'react-native-blob-util';
import CommonToast from '../common/CommonToast';
import PaymentFailedStep from '../components/application/steps/PaymentFailedStep';

export type PaymentStatus = 'pending' | 'success' | 'processing' | 'failed';

type PaymentScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'PaymentScreen'
>;

const PaymentScreen = () => {
  const navigation = useNavigation<PaymentScreenNavigationProp>();
  const route = useRoute<RouteProp<RootStackParamList, 'PaymentScreen'>>();
  const paramsStatus = route.params?.status;
  const paramsSuccessData = route.params?.successData;

  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(
    paramsStatus ?? 'pending'
  );
  const [successData, setSuccessData] = useState<PaymentSuccessData | undefined>(
    paramsSuccessData
  );
  // Toast state
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>(
    'success',
  );


  useEffect(() => {
    if (paramsStatus != null) setPaymentStatus(paramsStatus);
    if (paramsSuccessData != null) setSuccessData(paramsSuccessData);
  }, [paramsStatus, paramsSuccessData]);

  useEffect(() => {
    if (paymentStatus === 'processing') {
      setTimeout(() => {
        setPaymentStatus('success');
      }, 3000);
    }
  }, [paymentStatus]);

  const handleShowToast = useCallback((
    message: string,
    type: 'success' | 'error' | 'info',
  ) => {
    setToastMessage(message);
    setToastType(type);
    setToastVisible(true);
  }, []);

  const handleToastHide = () => {
    setToastVisible(false);
  };

  const handleDownloadReceipt = useCallback(() => {
    const fileUrl =
      'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf';

    const { config, fs } = ReactNativeBlobUtil;

    const uniqueId = `${Date.now()}_${Math.random()
      .toString(36)
      .substring(2, 10)}`;

    const fileName = `visa_${uniqueId}.pdf`;

    const path =
      Platform.OS === 'ios'
        ? `${fs.dirs.DocumentDir}/${fileName}`
        : undefined;

    config({
      fileCache: true,
      path,
    })
      .fetch('GET', fileUrl)
      .then(async res => {
        const filePath = res.path();
        const cleanPath = filePath.replace(/^file:\/\//, '');

        if (Platform.OS === 'android') {
          if (ReactNativeBlobUtil.MediaCollection?.copyToMediaStore) {
            try {
              await ReactNativeBlobUtil.MediaCollection.copyToMediaStore(
                {
                  name: fileName,
                  parentFolder: '',
                  mimeType: 'application/pdf',
                },
                'Download',
                cleanPath,
              );

              handleShowToast(
                'Receipt saved to Downloads.',
                'info',
              );
            } catch (e) {
              console.warn('copyToMediaStore', e);
              handleShowToast(
                'Download failed. Please try again.',
                'error',
              );
            }
          }
        } else {
          // iOS — Open Share Sheet
          await Share.share({
            url: `file://${filePath}`,
            title: 'Receipt',
          });
        }
      })
      .catch(error => {
        console.log(error);
        handleShowToast(
          'Download failed. Please try again.',
          'error',
        );
      });
  }, []);

  const handleTrackApplication = useCallback(() => {
    const applicationId = route.params?.applicationId;
    if (applicationId) {
      navigation.navigate('ApplicationProgress', { applicationId });
    }
  }, [navigation, route.params?.applicationId]);

  const isSuccess = paymentStatus === 'success';
  const isProcessing = paymentStatus === 'processing';
  const isFailed = paymentStatus === 'failed';

  return (
    <SafeAreaView style={styles.container}>
      {isProcessing ? (
        <PaymentProcessingStep />
      ) : isFailed ? (
        <PaymentFailedStep />
      ) : isSuccess ? (
        <PaymentSuccessStep
          data={successData}
          onDownloadReceipt={handleDownloadReceipt}
          onTrackApplication={handleTrackApplication}
        />
      ) : (
        <PaymentStep />
      )}

      <CommonToast
        visible={toastVisible}
        type={toastType}
        message={toastMessage}
        onHide={handleToastHide}
      />
    </SafeAreaView>
  );
};

export default PaymentScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.white,
    paddingTop: ScaleFont(8),
  },
});
