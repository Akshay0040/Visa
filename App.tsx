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
import { I18nManager, View, useColorScheme } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from "./src/navigations/AppNavigator";
import OfflineScreen from './src/screens/OfflineScreen';
import i18n from './src/assets/i18n/i18n';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useApiLanguage } from './src/hooks/useApiLanguage';


const lang = i18n.language || 'en';
console.log("lalal",lang)
  if (lang.startsWith('ar')) {
    I18nManager.allowRTL(true);
    I18nManager.forceRTL(true);
  } else {
    I18nManager.allowRTL(false);
    I18nManager.forceRTL(false);
  }
function App() {
  // Detect system theme (dark/light)
  const isDarkMode = useColorScheme() === 'dark';
  const [isConnected, setIsConnected] = useState<boolean | null>(true);
  // const currentLang = useApiLanguage();

  // useEffect(() => {
  //   AsyncStorage.setItem('apiLanguage', currentLang);
  //   console.log("🌐 API language synced:", currentLang);
  // }, [currentLang]);
  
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

