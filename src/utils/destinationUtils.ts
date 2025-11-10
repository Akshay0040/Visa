import i18n from '../assets/i18n/i18n';

/**
 * Format time string like "In X days" based on current language
 * @param timeString - Time string like "In 2 days" or "In 1 day"
 * @returns Formatted time string in the current language
 */
export const formatTimeString = (timeString: string): string => {
  // Extract number of days from the time string
  const daysMatch = timeString.match(/\d+/);
  if (!daysMatch) {
    return timeString; // Return original if no number found
  }

  const days = parseInt(daysMatch[0], 10);
  const isPlural = days !== 1;

  // Use translation with interpolation
  if (isPlural) {
    return i18n.t('in_days', { days });
  } else {
    return i18n.t('in_day', { days });
  }
};

/**
 * Map visa type code to translation key
 * @param visaType - Visa type from data (e.g., "evisa", "visaonarrival", etc.)
 * @returns Translation key for the visa type
 */
export const getVisaTypeTranslationKey = (visaType: string): string => {
  const normalizedType = visaType.toLowerCase();
  
  switch (normalizedType) {
    case 'evisa':
      return 'visa_type_evisa';
    case 'electronictravelauthorization':
    case 'eta':
      return 'visa_type_eta';
    case 'visaonarrival':
    case 'voa':
      return 'visa_type_voa';
    case 'stickervisa':
    case 'sticker':
      return 'visa_type_sticker';
    default:
      return 'e_visa'; // Default fallback
  }
};

/**
 * Get translated visa type name
 * @param visaType - Visa type from data
 * @returns Translated visa type name
 */
export const getTranslatedVisaType = (visaType: string): string => {
  const translationKey = getVisaTypeTranslationKey(visaType);
  return i18n.t(translationKey);
};

/**
 * Map country name to translation key
 * @param countryName - Country name from data (e.g., "Germany", "India", etc.)
 * @returns Translation key for the country name
 */
export const getCountryNameTranslationKey = (countryName: string): string | null => {
  const normalizedName = countryName.toLowerCase().trim();
  
  // Map common country names to translation keys
  const countryMap: Record<string, string> = {
    'germany': 'country_germany',
    'india': 'country_india',
    'france': 'country_france',
    'italy': 'country_italy',
    'spain': 'country_spain',
    'japan': 'country_japan',
    'singapore': 'country_singapore',
    'malaysia': 'country_malaysia',
    'thailand': 'country_thailand',
    'uae': 'country_uae',
    'australia': 'country_australia',
    'indonesia': 'country_indonesia',
    'united kingdom': 'country_united_kingdom',
    'uk': 'country_united_kingdom',
    'united states': 'country_united_states',
    'usa': 'country_united_states',
    'us': 'country_united_states',
  };
  
  return countryMap[normalizedName] || null;
};

/**
 * Get translated country name
 * @param countryName - Country name from data
 * @returns Translated country name, or original if translation not found
 */
export const getTranslatedCountryName = (countryName: string): string => {
  const translationKey = getCountryNameTranslationKey(countryName);
  if (translationKey) {
    return i18n.t(translationKey);
  }
  // Return original name if no translation found
  return countryName;
};

