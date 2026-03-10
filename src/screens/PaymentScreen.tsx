import React, { useState, useCallback, useEffect } from 'react';
import { StyleSheet } from 'react-native';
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

export type PaymentStatus = 'pending' | 'success' | 'processing';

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

  const handleDownloadReceipt = useCallback(() => {
   
  }, []);

  const handleTrackApplication = useCallback(() => {
    const applicationId = route.params?.applicationId;
    if (applicationId) {
      navigation.navigate('ApplicationProgress', { applicationId });
    }
  }, [navigation, route.params?.applicationId]);

  const isSuccess = paymentStatus === 'success';
  const isProcessing = paymentStatus === 'processing';

  return (
    <SafeAreaView style={styles.container}>
      {isProcessing ? (
        <PaymentProcessingStep />
      ) : (
        isSuccess ? (
          <PaymentSuccessStep
            data={successData}
            onDownloadReceipt={handleDownloadReceipt}
            onTrackApplication={handleTrackApplication}
          />
        ) : (
          <PaymentStep />
        )
      )}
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
