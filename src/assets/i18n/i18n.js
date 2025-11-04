
// import i18n from 'i18next';
// import { initReactI18next } from 'react-i18next';

// import en from './locales/en.json';

// import ar from './locales/ar.json';
// import AsyncStorage from "@react-native-async-storage/async-storage";


// const loadLanguage = async () => {
//   const savedLng = await AsyncStorage.getItem('appLanguage');
//   return savedLng || RNLocalize.findBestAvailableLanguage(['en', 'ar'])?.languageTag?.split('-')[0] || 'en';
// };
// const fallback = { languageTag: 'ar', isRTL: false };
// const languageTag = await loadLanguage();

// i18n
//   .use(initReactI18next)
//   .init({
//     compatibilityJSON: 'v3',
//     lng: languageTag, // ✅ Force Arabic for testing
//     fallbackLng: 'en',
//     resources: {
//       en: { translation: en },
//       ar: { translation: ar },
//     },
//     interpolation: { escapeValue: false },
//   });

// export default i18n;



// import i18n from 'i18next';
// import { initReactI18next } from 'react-i18next';

// import en from './locales/en.json';

// import ar from './locales/ar.json';
// import AsyncStorage from "@react-native-async-storage/async-storage";
// // Load saved language or fallback
// const getSavedLanguage = async () => {
//   const savedLng = await AsyncStorage.getItem('appLanguage');
//   return savedLng;
// };

// const initI18n = async () => {
//   const languageTag = await getSavedLanguage();

//   i18n
//     .use(initReactI18next)
//     .init({
//       compatibilityJSON: 'v3',
//       lng: languageTag,
//       fallbackLng: 'en',
//       resources: {
//         en: { translation: en },
//         ar: { translation: ar },
//       },
//       interpolation: { escapeValue: false },
//     });
// };

// // Call it immediately (before your app renders)
// initI18n();

// export default i18n;




// import i18n from 'i18next';
// import { initReactI18next } from 'react-i18next';
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import { I18nManager } from 'react-native';

// import en from './locales/en.json';
// import ar from './locales/ar.json';

// // Load saved language or fallback
// const getSavedLanguage = async () => {
//   const savedLng = await AsyncStorage.getItem('appLanguage');
//   return savedLng;
// };

// const setRTLLayout = (lang: string) => {
//   const isRTL = lang.startsWith('ar');

//   // Enable or disable RTL layout
//   if (I18nManager.isRTL !== isRTL) {
//     I18nManager.allowRTL(isRTL);
//     I18nManager.forceRTL(isRTL);
//     // Restart app to apply layout changes
//     setTimeout(() => {
//       if (global?.__DEV__) {
//         console.log("Restart app to apply RTL layout");
//       }
//       // Optionally you can reload the app programmatically
//       // Example for Expo:
//       // Updates.reloadAsync();
//     }, 500);
//   }
// };

// const initI18n = async () => {
//   const languageTag = await getSavedLanguage();
//   const finalLang = languageTag || 'ar'; // 👈 Default Arabic

//   // Set RTL before initializing i18n
//   setRTLLayout(finalLang);

//   await i18n
//     .use(initReactI18next)
//     .init({
//       compatibilityJSON: 'v3',
//       lng: finalLang,
//       fallbackLng: 'ar',
//       resources: {
//         en: { translation: en },
//         ar: { translation: ar },
//       },
//       interpolation: { escapeValue: false },
//     });
// };

// initI18n();

// export default i18n;


import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import AsyncStorage from "@react-native-async-storage/async-storage";
import { I18nManager } from 'react-native';

import en from './locales/en.json';
import ar from './locales/ar.json';

// Load saved language or fallback
const getSavedLanguage = async () => {
  const savedLng = await AsyncStorage.getItem('appLanguage');
  // DO NOT override the saved language - this was causing the bug!
  // await AsyncStorage.setItem('appLanguage', "en");
  // AsyncStorage.removeItem('appLanguage');
 
  console.log("####Prfer", savedLng);
  return savedLng;
};

const setRTLLayout = (lang) => {
  if (!lang) {
    lang = 'en'; // Default to English if no language
  }
  
  const isRTL = lang === 'ar' || lang.startsWith('ar');
  
  // Always set RTL to ensure it's correct (don't check if it changed)
  I18nManager.allowRTL(isRTL);
  I18nManager.forceRTL(isRTL);
  
  console.log("RTL Layout set:", { lang, isRTL, currentRTL: I18nManager.isRTL });
};

const initI18n = async () => {
  const languageTag = await getSavedLanguage();
  const finalLang = languageTag || 'en'; // ✅ Default to English

  console.log("Initializing i18n with language:", finalLang);
  
  // Set layout direction BEFORE initializing i18n
  setRTLLayout(finalLang);

  await i18n
    .use(initReactI18next)
    .init({
      compatibilityJSON: 'v3',
      lng: finalLang,
      fallbackLng: 'en', // ✅ Fallback English
      resources: {
        en: { translation: en },
        ar: { translation: ar },
      },
      interpolation: { escapeValue: false },
    });
    
  console.log("i18n initialized with language:", i18n.language);
};

initI18n();

export default i18n;
