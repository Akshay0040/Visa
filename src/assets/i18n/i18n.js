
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



import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from './locales/en.json';

import ar from './locales/ar.json';
import AsyncStorage from "@react-native-async-storage/async-storage";
// Load saved language or fallback
const getSavedLanguage = async () => {
  const savedLng = await AsyncStorage.getItem('appLanguage');
  return savedLng;
};

const initI18n = async () => {
  const languageTag = await getSavedLanguage();

  i18n
    .use(initReactI18next)
    .init({
      compatibilityJSON: 'v3',
      lng: languageTag,
      fallbackLng: 'en',
      resources: {
        en: { translation: en },
        ar: { translation: ar },
      },
      interpolation: { escapeValue: false },
    });
};

// Call it immediately (before your app renders)
initI18n();

export default i18n;
