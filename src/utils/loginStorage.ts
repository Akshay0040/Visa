import AsyncStorage from '@react-native-async-storage/async-storage';

const LOGIN_STATUS_KEY = 'userLoginStatus';
const LOGIN_DATA_KEY = 'userLoginData';
const TEMP_EMAIL_KEY = 'tempVerifiedEmail'; // Temporary storage for email during ApplicationScreen flow
const TEMP_PHONE_KEY = 'tempVerifiedPhone'; // Temporary storage for phone during ApplicationScreen flow

export interface LoginData {
  email?: string;
  phone?: string;
  loginType: 'email' | 'phone';
  loggedInAt: number; // timestamp
}

/**
 * Save login status and data to AsyncStorage
 */
export const saveLoginStatus = async (loginData: LoginData): Promise<void> => {
  try {
    await AsyncStorage.setItem(LOGIN_STATUS_KEY, 'true');
    await AsyncStorage.setItem(LOGIN_DATA_KEY, JSON.stringify(loginData));
    console.log('✅ Login status saved successfully');
  } catch (error) {
    console.error('❌ Error saving login status:', error);
    throw error;
  }
};

/**
 * Get login status from AsyncStorage
 */
export const getLoginStatus = async (): Promise<boolean> => {
  try {
    const status = await AsyncStorage.getItem(LOGIN_STATUS_KEY);
    return status === 'true';
  } catch (error) {
    console.error('❌ Error getting login status:', error);
    return false;
  }
};

/**
 * Get login data from AsyncStorage
 */
export const getLoginData = async (): Promise<LoginData | null> => {
  try {
    const data = await AsyncStorage.getItem(LOGIN_DATA_KEY);
    if (!data) return null;
    return JSON.parse(data) as LoginData;
  } catch (error) {
    console.error('❌ Error getting login data:', error);
    return null;
  }
};

/**
 * Clear login status and data from AsyncStorage (logout)
 */
export const clearLoginStatus = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(LOGIN_STATUS_KEY);
    await AsyncStorage.removeItem(LOGIN_DATA_KEY);
    await AsyncStorage.removeItem(TEMP_EMAIL_KEY);
    await AsyncStorage.removeItem(TEMP_PHONE_KEY);
    console.log('✅ Login status cleared successfully');
  } catch (error) {
    console.error('❌ Error clearing login status:', error);
    throw error;
  }
};

/**
 * Save temporary email (used during ApplicationScreen flow when email is verified before phone)
 */
export const saveTempEmail = async (email: string): Promise<void> => {
  try {
    await AsyncStorage.setItem(TEMP_EMAIL_KEY, email);
    console.log('✅ Temporary email saved:', email);
  } catch (error) {
    console.error('❌ Error saving temporary email:', error);
    throw error;
  }
};

/**
 * Get temporary email and clear it
 */
export const getAndClearTempEmail = async (): Promise<string | null> => {
  try {
    const email = await AsyncStorage.getItem(TEMP_EMAIL_KEY);
    if (email) {
      await AsyncStorage.removeItem(TEMP_EMAIL_KEY);
      console.log('✅ Retrieved and cleared temporary email:', email);
    }
    return email;
  } catch (error) {
    console.error('❌ Error getting temporary email:', error);
    return null;
  }
};

/**
 * Save temporary phone (used during ApplicationScreen flow when phone is verified before email)
 */
export const saveTempPhone = async (phone: string): Promise<void> => {
  try {
    await AsyncStorage.setItem(TEMP_PHONE_KEY, phone);
    console.log('✅ Temporary phone saved:', phone);
  } catch (error) {
    console.error('❌ Error saving temporary phone:', error);
    throw error;
  }
};

/**
 * Get temporary phone and clear it
 */
export const getAndClearTempPhone = async (): Promise<string | null> => {
  try {
    const phone = await AsyncStorage.getItem(TEMP_PHONE_KEY);
    if (phone) {
      await AsyncStorage.removeItem(TEMP_PHONE_KEY);
      console.log('✅ Retrieved and cleared temporary phone:', phone);
    }
    return phone;
  } catch (error) {
    console.error('❌ Error getting temporary phone:', error);
    return null;
  }
};

/**
 * Check if email/phone was previously logged in
 * Returns true if the provided email/phone matches stored login data
 */
export const isEmailOrPhoneLoggedIn = async (emailOrPhone: string): Promise<boolean> => {
  try {
    const loginData = await getLoginData();
    if (!loginData) return false;

    const normalizedInput = emailOrPhone.trim().toLowerCase();
    
    // Check if input matches stored email
    if (loginData.email) {
      const normalizedEmail = loginData.email.trim().toLowerCase();
      if (normalizedInput === normalizedEmail) {
        return true;
      }
    }
    
    // Check if input matches stored phone
    if (loginData.phone) {
      const normalizedPhone = loginData.phone.trim().toLowerCase();
      const normalizedInputPhone = normalizedInput.replace(/[\s\-()]/g, '').replace(/\D/g, '');
      const normalizedStoredPhone = normalizedPhone.replace(/[\s\-()]/g, '').replace(/\D/g, '');
      
      // Compare digits only
      if (normalizedInputPhone === normalizedStoredPhone) {
        return true;
      }
      
      // Also check if one ends with the other (for cases where country code might be missing)
      if (normalizedInputPhone.endsWith(normalizedStoredPhone) || 
          normalizedStoredPhone.endsWith(normalizedInputPhone)) {
        return true;
      }
    }
    
    return false;
  } catch (error) {
    console.error('❌ Error checking login status:', error);
    return false;
  }
};

