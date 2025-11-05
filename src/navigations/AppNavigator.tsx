// AppNavigator.tsx
import React, { useEffect, useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import OnBoardingScreen from "../screens/OnBoardingScreen";
import DashBoard from "../screens/DashBoard";
import { getUserData } from "../utils/onBoardStorage"; // ✅ import your AsyncStorage helper
import { ActivityIndicator, View } from "react-native";
import InspireScreen from "../screens/InspireScreen ";
import TopDestinations from "../components/homescreen/TopDestinations";
import CountryScreen from "../screens/countryScreen";
import { Destination } from "../components/homescreen/RequestDestinationModal";
import VisaModeScreen from "../screens/VisaModeScreen";
import TravelDateScreen from "../screens/TravelDateScreen";
import LoginScreen from "../screens/LoginMainScreen";
import { RegisterScreen } from "../components/login/RegisterScreen";
import OTPVerificationScreen from "../components/login/OTPVerificationScreen";
import LoginDetails from "../components/login/LoginDetails";
import CompareVisaScreen from "../screens/CompareVisaScreen";
import { VerificationScreen } from "../components/login/VerificationScreen";
import ApplicationScreen from "../screens/ApplicationScreen";
import AccountScreen from "../screens/AccountScreen";

export type RootStackParamList = {
    OnBoarding: undefined;
    DashBoard: undefined;
    InspireScreen: undefined;
    TopDestinations: undefined;
    CountryScreen: { selectedCountry: Destination };
    VisaModeScreen: { initialTab?: string } | undefined;
    TravelDateScreen: {
        initialTab?: string;
        selectedDate?: string;
        fromDatePicker?: boolean;
    };
    LoginScreen: undefined;
    RegisterScreen: undefined;
    OTPVerificationScreen: { email: string; inputType: 'email' | 'phone'; fromLoginDetails?: boolean };
    VerificationScreen: { 
        mode?: 'registration' | 'login';
        inputType?: 'phone' | 'email' | 'phoneOrEmail';
        defaultValue?: string;
    } | undefined;
    LoginDetails: { inputType: 'email' | 'phone' };
    ApplicationScreen: undefined;
    AccountScreen: undefined;

    CompareVisaScreen: { selectedCountry: Destination };

};

const Stack = createNativeStackNavigator<RootStackParamList>();

const AppNavigator = () => {
    const [initialRoute, setInitialRoute] = useState<string | null>(null);

    useEffect(() => {
        const checkOnboardingStatus = async () => {
            try {
                const data = await getUserData();
                if (data.nationality && data.residency) {
                    // ✅ User has already completed onboarding
                    setInitialRoute("OnBoarding");
                    // setInitialRoute("ApplicationScreen");

                } else {
                    // 🆕 New user — go to onboarding
                    setInitialRoute("OnBoarding");
                }
            } catch (error) {
                console.error("Error checking onboarding:", error);
                setInitialRoute("OnBoarding"); // fallback
            }
        };

        checkOnboardingStatus();
    }, []);

    if (!initialRoute) {
        // While loading AsyncStorage
        return (
            <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                <ActivityIndicator size="large" color="#007BFF" />
            </View>
        );
    }

    return (
        <NavigationContainer>
            <Stack.Navigator
                initialRouteName={initialRoute as keyof RootStackParamList}
                // initialRouteName={"DashBoard"}

                screenOptions={{ headerShown: false }}
            >
                <Stack.Screen name="OnBoarding" component={OnBoardingScreen} />
                <Stack.Screen name="DashBoard" component={DashBoard} />
                <Stack.Screen name="LoginScreen" component={LoginScreen} />
                <Stack.Screen name="OTPVerificationScreen" component={OTPVerificationScreen} />
                <Stack.Screen name="InspireScreen" component={InspireScreen} />
                <Stack.Screen name="TopDestinations" component={TopDestinations} />
                <Stack.Screen name="CountryScreen" component={CountryScreen} />
                <Stack.Screen name="VisaModeScreen" component={VisaModeScreen} />
                <Stack.Screen name="TravelDateScreen" component={TravelDateScreen} />
                <Stack.Screen name="VerificationScreen" component={VerificationScreen} />
                <Stack.Screen name="RegisterScreen" component={RegisterScreen} />
                <Stack.Screen name="LoginDetails" component={LoginDetails} />
                <Stack.Screen name="CompareVisaScreen" component={CompareVisaScreen} />
                <Stack.Screen name="ApplicationScreen" component={ApplicationScreen} />
                <Stack.Screen name="AccountScreen" component={AccountScreen} />
            </Stack.Navigator>
        </NavigationContainer>
    );
};

export default AppNavigator;
