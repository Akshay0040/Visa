// /**
//  * Sample React Native App
//  * https://github.com/facebook/react-native
//  *
//  * @format
//  */

// import React, { useEffect, useState } from 'react';
// import { View, useColorScheme } from 'react-native';
// import NetInfo from '@react-native-community/netinfo';
// import {
//   SafeAreaProvider,
// } from 'react-native-safe-area-context';
// import HomeScreen from './src/screens/DashBoard';
// import AppNavigator from "./src/navigations/AppNavigator";
// import OfflineScreen from './src/screens/OfflineScreen';

// function App() {
//   // Detect system theme (dark/light)
//   const isDarkMode = useColorScheme() === 'dark';
//   const [isConnected, setIsConnected] = useState<boolean | null>(true);

//   useEffect(() => {
//     // Subscribe to network changes
//     const unsubscribe = NetInfo.addEventListener((state) => {
//       setIsConnected(state.isConnected);
//     });

//     return () => unsubscribe();
//   }, []);

//   const handleRetry = async () => {
//     const state = await NetInfo.fetch();
//     setIsConnected(state.isConnected);
//   };


//   return (
//     <SafeAreaProvider>
//       {/* Force light background regardless of system theme */}
//       <View
//         style={{
//           flex: 1,
//           backgroundColor: '#FFFFFF', // 👈 White background
//         }}
//       >
//         {isConnected ? (
//           <AppNavigator />
//         ) : (
//           <OfflineScreen onRetry={handleRetry} />
//         )}
//         {/* <HomeScreen /> */}
//         {/* <AppNavigator /> */}
//       </View>
//     </SafeAreaProvider>
//   );
// }

// export default App;

// App.tsx
import './src/assets/i18n/i18n'; // ✅ Import i18n first
import React, { useEffect, useState } from 'react';
import { I18nManager, View, useColorScheme, ActivityIndicator } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from "./src/navigations/AppNavigator";
import OfflineScreen from './src/screens/OfflineScreen';
import AsyncStorage from '@react-native-async-storage/async-storage';

function App() {
  const [isRTLReady, setIsRTLReady] = useState(false);
  
  // Set RTL immediately on mount (before rendering)
  useEffect(() => {
    const setupRTL = async () => {
      try {
        const savedLang = await AsyncStorage.getItem('appLanguage');
        const lang = savedLang || 'en';
        const isRTL = lang === 'ar';
        
        console.log('Setting RTL in App.tsx:', { lang, isRTL, currentRTL: I18nManager.isRTL });
        
        // Force RTL setting
        I18nManager.allowRTL(isRTL);
        I18nManager.forceRTL(isRTL);
        
        // Verify it was set
        console.log('RTL after setting:', { isRTL, I18nManagerIsRTL: I18nManager.isRTL });
        
        setIsRTLReady(true);
      } catch (error) {
        console.error('Error setting RTL:', error);
        setIsRTLReady(true); // Continue anyway
      }
    };
    
    setupRTL();
  }, []);
  
  // Detect system theme (dark/light)
  const isDarkMode = useColorScheme() === 'dark';
  const [isConnected, setIsConnected] = useState<boolean | null>(true);

  useEffect(() => {
    // Subscribe to network changes
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsConnected(state.isConnected);
    });

    return () => unsubscribe();
  }, []);

  const handleRetry = async () => {
    const state = await NetInfo.fetch();
    setIsConnected(state.isConnected);
  };

  // Wait for RTL to be set before rendering
  if (!isRTLReady) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFFFFF' }}>
        <ActivityIndicator size="large" color="#0087FA" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      {/* Force light background regardless of system theme */}
      <View
        style={{
          flex: 1,
          backgroundColor: '#FFFFFF',
        }}
      >
        {isConnected ? (
          <AppNavigator />
        ) : (
          <OfflineScreen onRetry={handleRetry} />
        )}
      </View>
    </SafeAreaProvider>
  );
}

export default App;

