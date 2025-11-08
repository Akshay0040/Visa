import AsyncStorage from '@react-native-async-storage/async-storage';

const VERIFIED_REGISTRATION_KEY = 'verifiedRegistrationData';

export interface VerifiedRegistrationData {
    emailOrPhone: string;
    inputType: 'email' | 'phone';
    verifiedAt: number; // timestamp
}

/**
 * Store verified registration email/phone after first OTP verification
 */
export const storeVerifiedRegistration = async (
    emailOrPhone: string,
    inputType: 'email' | 'phone'
): Promise<void> => {
    try {
        const data: VerifiedRegistrationData = {
            emailOrPhone: emailOrPhone.trim().toLowerCase(),
            inputType,
            verifiedAt: Date.now(),
        };
        await AsyncStorage.setItem(VERIFIED_REGISTRATION_KEY, JSON.stringify(data));
        console.log('✅ Verified registration data stored:', emailOrPhone);
    } catch (error) {
        console.error('❌ Error storing verified registration:', error);
    }
};

/**
 * Get verified registration data if exists
 */
export const getVerifiedRegistration = async (): Promise<VerifiedRegistrationData | null> => {
    try {
        const data = await AsyncStorage.getItem(VERIFIED_REGISTRATION_KEY);
        if (data) {
            return JSON.parse(data) as VerifiedRegistrationData;
        }
        return null;
    } catch (error) {
        console.error('❌ Error reading verified registration:', error);
        return null;
    }
};

/**
 * Check if email/phone was previously verified
 */
export const isEmailOrPhoneVerified = async (
    emailOrPhone: string
): Promise<boolean> => {
    try {
        const verifiedData = await getVerifiedRegistration();
        if (!verifiedData) return false;
        
        // Normalize comparison (trim and lowercase)
        const normalizedInput = emailOrPhone.trim().toLowerCase();
        const normalizedStored = verifiedData.emailOrPhone;
        
        return normalizedInput === normalizedStored;
    } catch (error) {
        console.error('❌ Error checking verified registration:', error);
        return false;
    }
};

/**
 * Clear verified registration data (e.g., after completing full registration)
 */
export const clearVerifiedRegistration = async (): Promise<void> => {
    try {
        await AsyncStorage.removeItem(VERIFIED_REGISTRATION_KEY);
        console.log('🧹 Verified registration data cleared');
    } catch (error) {
        console.error('❌ Error clearing verified registration:', error);
    }
};

