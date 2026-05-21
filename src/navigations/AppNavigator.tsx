// AppNavigator.tsx
import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import OnBoardingScreen from '../screens/OnBoardingScreen';
import DashBoard from '../screens/DashBoard';
import { getUserData } from '../utils/onBoardStorage'; // import your AsyncStorage helper
import { ActivityIndicator, View } from 'react-native';
import InspireScreen from '../screens/InspireScreen';
import TopDestinations from '../components/homescreen/TopDestinations';
import CountryScreen from '../screens/countryScreen';
import { Destination } from '../components/homescreen/RequestDestinationModal';
import VisaModeScreen from '../screens/VisaModeScreen';
import TravelDateScreen from '../screens/TravelDateScreen';
import LoginMainScreen from '../screens/LoginMainScreen';
import OTPVerificationScreen from '../components/login/OTPVerificationScreen';
import LoginDetails from '../components/login/LoginDetails';
import CompareVisaScreen from '../screens/CompareVisaScreen';
import { VerificationScreen } from '../components/login/VerificationScreen';
import ApplicationScreen from '../screens/ApplicationScreen';
import AccountScreen from '../screens/AccountScreen';
import RequestCallbackScreen from '../screens/RequestCallbackScreen';
import NationalityFullView from '../components/homescreen/NationalityFullView';
import MyDocuments from '../components/accountscreen/MyDocuments';
import Wishlist from '../components/accountscreen/Wishlist';
import Language from '../components/accountscreen/Language';
import NotificationSettingsScreen from '../components/accountscreen/NotificationSettingsScreen';
import MyApplication from '../components/accountscreen/MyApplication';
import History from '../components/accountscreen/History';
import Drafts from '../components/accountscreen/Drafts';
import ApplicationProgressScreen from '../screens/ApplicationProgressScreen';
import PaymentScreen from '../screens/PaymentScreen';
import GetHelpScreen from '../screens/GetHelpScreen';
import { AppColors } from '../common/Colors';
import { flushPendingNavigation, navigationRef } from '../notification/navigationService';
import { HomepageProvider } from '../hooks/useHomepage';

export type RootStackParamList = {
  OnBoarding: undefined;
  DashBoard: undefined;
  InspireScreen: { fromLauncher?: boolean };
  TopDestinations: undefined;
  CountryScreen: {
    selectedCountry: Destination;
    selectedVisaSkuCode?: string;
    selectedVisaSkuId?: string;
    selectedVisaSelectionToken?: number;
  };
  VisaModeScreen: { initialTab?: string } | undefined;
  TravelDateScreen: {
    initialTab?: string;
    selectedDate?: string;
    fromDatePicker?: boolean;
  };
  LoginMainScreen: { mode?: 'login' | 'registration' } | undefined;
  OTPVerificationScreen: {
    email: string;
    inputType: 'email' | 'phone';
    fromLoginDetails?: boolean;
    fromRegisterScreen?: boolean;
    fromApplicationScreen?: boolean;
    fromLogin?: boolean;
  };
  VerificationScreen:
    | {
        mode?: 'registration' | 'login';
        inputType?: 'phone' | 'email' | 'phoneOrEmail';
        defaultValue?: string;
        fromApplicationScreen?: boolean;
      }
    | undefined;
  LoginDetails: {
    inputType: 'email' | 'phone';
    fromRegisterScreen?: boolean;
    fromApplicationScreen?: boolean;
  };
  ApplicationScreen?: { draftId?: string };
  AccountScreen: undefined;
  CompareVisaScreen: {
    entityId: string;
    isoCode: string;
    purposeCode?: string;
    countryName?: string;
    selectedCountry?: Destination;
  };
  RequestCallbackScreen: { visaAvailable: boolean; headerTitle?: string };
  NationalityFullView: { continentName: string; isoCode: string };
  MyApplication: undefined;
  History: undefined;
  Drafts: undefined;
  MyDocuments: undefined;
  Wishlist: undefined;
  Language: undefined;
  NotificationSettingsScreen: undefined;
  ApplicationProgress: { applicationId: string, type?: 'insurance' };
  PaymentScreen?: {
    payment?: any;
    applicationId?: string;
    status?: 'pending' | 'success' | 'processing' | 'failed';
    successData?: {
      amount: string;
      date: string;
      time: string;
      transactionId: string;
      paymentMethodMasked: string;
    };
    failedData?: {
      amount: string;
      date: string;
      time: string;
      transactionId: string;
      paymentMethodMasked: string;
      errorCode: string;
    };
  };
  GetHelpScreen: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const AppNavigator = () => {
  const [initialRoute, setInitialRoute] = useState<string | null>(null);

  useEffect(() => {
    const checkOnboardingStatus = async () => {
      try {
        const data = await getUserData();
        if (data.nationality && data.residency) {
          // User has already completed onboarding
          setInitialRoute('DashBoard');
          // setInitialRoute('NotificationSettingsScreen');
          // setInitialRoute("CompareVisaScreen");
        } else {
          // 🆕 New user — go to onboarding
          setInitialRoute('OnBoarding');
        }
      } catch (error) {
        setInitialRoute('OnBoarding'); // fallback
      }
    };

    checkOnboardingStatus();
  }, []);

  if (!initialRoute) {
    // While loading AsyncStorage
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={AppColors.blue_059} />
      </View>
    );
  }

  return (
    <NavigationContainer ref={navigationRef} onReady={flushPendingNavigation}>
      <HomepageProvider>
        <Stack.Navigator
          initialRouteName={initialRoute as keyof RootStackParamList}
          // initialRouteName={"AccountScreen"}
          screenOptions={{ headerShown: false }}
        >
          <Stack.Screen name="OnBoarding" component={OnBoardingScreen} />
          <Stack.Screen name="DashBoard" component={DashBoard} />
          <Stack.Screen name="LoginMainScreen" component={LoginMainScreen} />
          <Stack.Screen
            name="OTPVerificationScreen"
            component={OTPVerificationScreen}
          />
          <Stack.Screen name="InspireScreen" component={InspireScreen} />
          <Stack.Screen name="TopDestinations" component={TopDestinations} />
          <Stack.Screen name="CountryScreen" component={CountryScreen} />
          <Stack.Screen name="VisaModeScreen" component={VisaModeScreen} />
          <Stack.Screen name="TravelDateScreen" component={TravelDateScreen} />
          <Stack.Screen
            name="VerificationScreen"
            component={VerificationScreen}
          />
          {/* <Stack.Screen name="RegisterScreen" component={RegisterScreen} /> */}
          <Stack.Screen name="LoginDetails" component={LoginDetails} />
          <Stack.Screen name="CompareVisaScreen" component={CompareVisaScreen} />
          <Stack.Screen name="ApplicationScreen" component={ApplicationScreen} />
          <Stack.Screen name="AccountScreen" component={AccountScreen} />
          <Stack.Screen
            name="RequestCallbackScreen"
            component={RequestCallbackScreen}
          />
          <Stack.Screen
            name="NationalityFullView"
            component={NationalityFullView}
          />
          <Stack.Screen name="MyApplication" component={MyApplication} />
          <Stack.Screen name="History" component={History} />
          <Stack.Screen name="Drafts" component={Drafts} />
          <Stack.Screen name="MyDocuments" component={MyDocuments} />
          <Stack.Screen name="Wishlist" component={Wishlist} />
          <Stack.Screen name="Language" component={Language} />
          <Stack.Screen
            name="NotificationSettingsScreen"
            component={NotificationSettingsScreen}
          />
          <Stack.Screen
            name="ApplicationProgress"
            component={ApplicationProgressScreen}
          />
          <Stack.Screen name="PaymentScreen" component={PaymentScreen} />
          <Stack.Screen name="GetHelpScreen" component={GetHelpScreen} />
        </Stack.Navigator>
      </HomepageProvider>
    </NavigationContainer>
  );
};

export default AppNavigator;
