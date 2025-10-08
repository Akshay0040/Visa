import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import OnBoardingScreen from "../screens/OnBoardingScreen";
import DashBoard from "../screens/DashBoard";

export type RootStackParamList = {
    OnBoardingScreen: undefined;
    DashBoard: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const AppNavigator = () => {
    return (
        <NavigationContainer>
            <Stack.Navigator
                initialRouteName="OnBoardingScreen"
                screenOptions={{
                    headerShown: false, // Hide headers for a full-screen design
                }}
            >
                <Stack.Screen name="OnBoardingScreen" component={OnBoardingScreen} options={{ presentation: "transparentModal" }} />
                <Stack.Screen name="DashBoard" component={DashBoard} />
            </Stack.Navigator>
        </NavigationContainer>
    );
};

export default AppNavigator;
