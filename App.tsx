/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React from 'react';
import { View, useColorScheme } from 'react-native';
import {
  SafeAreaProvider,
} from 'react-native-safe-area-context';
import HomeScreen from './src/screens/DashBoard';
import AppNavigator from "./src/navigations/AppNavigator";

function App() {
  // Detect system theme (dark/light)
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      {/* Force light background regardless of system theme */}
      <View
        style={{
          flex: 1,
          backgroundColor: '#FFFFFF', // 👈 White background
        }}
      >
        {/* <HomeScreen /> */}
        <AppNavigator />
      </View>
    </SafeAreaProvider>
  );
}

export default App;
