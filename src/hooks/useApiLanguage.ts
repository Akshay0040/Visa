import { useTranslation } from 'react-i18next';

const apiLangMap: Record<string, string> = {
    en: 'en-US',
    hi: 'hi-IN',
    ar: 'ar-AE',
    fr: 'fr-FR',
};

export const useApiLanguage = () => {
    const { i18n } = useTranslation();
    const currentLang = apiLangMap[i18n.language] || 'en-US';

    return currentLang;
};
