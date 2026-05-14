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
import { I18nManager, View, ActivityIndicator, ScrollView, StyleSheet } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from "./src/navigations/AppNavigator";
import OfflineScreen from './src/screens/OfflineScreen';
import AsyncStorage from '@react-native-async-storage/async-storage';
import BannerSkeleton from './src/components/skeletons/BannerSkeleton';
import TopDestinationsSkeleton from './src/components/skeletons/TopDestinationsSkeleton';
import NationalityWidgetSkeleton from './src/components/skeletons/NationalityWidgetSkeleton';
import HowToApplySkeleton from './src/components/skeletons/HowToApplySkeleton';
import WhyChooseSkeleton from './src/components/skeletons/WhyChooseSkeleton';
import TestimonialsSkeleton from './src/components/skeletons/TestimonialsSkeleton';
import FaqSkeleton from './src/components/skeletons/FaqSkeleton';
import FooterSkeleton from './src/components/skeletons/FooterSkeleton';
import { AppColors } from './src/common/Colors';
import notificationService from './src/notification/notificationService';
import './src/analytics/tracker';
import { HomepageProvider } from './src/hooks/useHomepage';


function App() {
  const [isRTLReady, setIsRTLReady] = useState(false);
  const [isRestarting, setIsRestarting] = useState(true); // Start as true to check immediately

  useEffect(() => {
    notificationService.init();
  }, []);
  
  // Check for restart flag immediately on mount
  useEffect(() => {
    const checkRestartFlag = async () => {
      try {
        const restartingFlag = await AsyncStorage.getItem('isRestarting');
        if (restartingFlag !== 'true') {
          setIsRestarting(false);
        }
      } catch (error) {
        console.error('Error checking restart flag:', error);
        setIsRestarting(false);
      }
    };
    checkRestartFlag();
  }, []);
  
  // Set RTL immediately on mount (before rendering)
  useEffect(() => {
    const setupRTL = async () => {
      try {
        const savedLang = await AsyncStorage.getItem('appLanguage');
        const lang = savedLang || 'en';
        const isRTL = lang === 'ar';
        
        // Force RTL setting
        I18nManager.allowRTL(isRTL);
        I18nManager.forceRTL(isRTL);
        
        setIsRTLReady(true);
        
        // If restarting, wait a bit then clear the flag and hide skeleton
        const restartingFlag = await AsyncStorage.getItem('isRestarting');
        if (restartingFlag === 'true') {
          // Wait for app to fully initialize (give it time to load)
          setTimeout(async () => {
            await AsyncStorage.removeItem('isRestarting');
            setIsRestarting(false);
          }, 1500);
        }
      } catch (error) {
        console.error('Error setting RTL:', error);
        setIsRTLReady(true); // Continue anyway
        // Clear restarting flag on error
        try {
          await AsyncStorage.removeItem('isRestarting');
          setIsRestarting(false);
        } catch (e) {
          // Ignore error
        }
      }
    };
    
    setupRTL();
  }, []);
  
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

  // Show skeleton screen during restart (even while RTL is setting up)
  if (isRestarting) {
    return (
      <SafeAreaProvider>
        <View style={styles.skeletonContainer}>
          <ScrollView
            contentContainerStyle={styles.skeletonContent}
            showsVerticalScrollIndicator={false}
          >
            <BannerSkeleton />
            <TopDestinationsSkeleton />
            <NationalityWidgetSkeleton />
            <HowToApplySkeleton />
            <WhyChooseSkeleton />
            <TestimonialsSkeleton />
            <FaqSkeleton />
            <FooterSkeleton />
          </ScrollView>
        </View>
      </SafeAreaProvider>
    );
  }

  // Wait for RTL to be set before rendering
  if (!isRTLReady) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: AppColors.white }}>
        <ActivityIndicator size="large" color={AppColors.blue_001} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      {/* Force light background regardless of system theme */}
      <View
        style={{
          flex: 1,
          backgroundColor: AppColors.white,
        }}
      >
        {isConnected ? (
          // HomepageProvider wraps the full navigation tree so /v1/homepage is
          // fetched exactly once per app session and every consumer
          // (DashBoard's TopDestinations + NationalityWidget + Navbar, and
          // navigated-to VisaModeScreen / NationalityFullView) reads from the
          // shared aggregate. Resolves to no-op state when the BE is offline,
          // so OfflineScreen still works without an active fetch.
          <HomepageProvider>
            <AppNavigator />
          </HomepageProvider>
        ) : (
          <OfflineScreen onRetry={handleRetry} />
        )}
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  skeletonContainer: {
    flex: 1,
    backgroundColor: AppColors.white,
  },
  skeletonContent: {
    paddingBottom: 20,
  },
});

export default App;

