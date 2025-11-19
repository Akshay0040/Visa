import AsyncStorage from '@react-native-async-storage/async-storage';
import { parsePhoneNumberFromString } from 'libphonenumber-js';

const VERIFIED_REGISTRATION_KEY = 'verifiedRegistrationData';

export interface VerifiedRegistrationData {
    emailOrPhone: string;
    inputType: 'email' | 'phone';
    verifiedAt: number; // timestamp
    normalizedValue?: string;
    digitsOnly?: string;
    nationalDigits?: string;
    e164?: string;
    country?: string;
}

const COMMON_COUNTRIES = ['IN', 'AE', 'SA', 'EG', 'US', 'GB'];

const normalizeValueForComparison = (value: string) => {
    const trimmed = value?.trim() ?? '';
    const lowerCased = trimmed.toLowerCase();
    const digitsOnly = trimmed.replace(/\D/g, '');

    return {
        basic: lowerCased,
        digits: digitsOnly,
    };
};

interface NormalizedPhoneData {
    e164?: string;
    digits?: string;
    nationalDigits?: string;
    country?: string;
}

const normalizePhoneNumberForComparison = (value: string): NormalizedPhoneData | null => {
    if (!value?.trim()) return null;

    const cleaned = value.trim();
    const directParse = parsePhoneNumberFromString(cleaned);
    if (directParse && directParse.isValid()) {
        return {
            e164: directParse.number,
            digits: directParse.number.replace(/\D/g, ''),
            nationalDigits: directParse.nationalNumber.replace(/\D/g, ''),
            country: directParse.country,
        };
    }

    for (const country of COMMON_COUNTRIES) {
        const phone = parsePhoneNumberFromString(cleaned, country as any);
        if (phone && phone.isValid()) {
            return {
                e164: phone.number,
                digits: phone.number.replace(/\D/g, ''),
                nationalDigits: phone.nationalNumber.replace(/\D/g, ''),
                country: phone.country,
            };
        }
    }

    const digitsOnly = cleaned.replace(/\D/g, '');
    return {
        digits: digitsOnly,
        nationalDigits: digitsOnly.replace(/^0+/, ''),
    };
};

/**
 * Store verified registration email/phone after first OTP verification
 */
export const storeVerifiedRegistration = async (
    emailOrPhone: string,
    inputType: 'email' | 'phone'
): Promise<void> => {
    try {
        const normalizedValue = normalizeValueForComparison(emailOrPhone);
        const normalizedPhone =
            inputType === 'phone' ? normalizePhoneNumberForComparison(emailOrPhone) : null;
        const data: VerifiedRegistrationData = {
            emailOrPhone: normalizedValue.basic,
            inputType,
            verifiedAt: Date.now(),
            normalizedValue: normalizedValue.basic,
            digitsOnly: normalizedPhone?.digits,
            nationalDigits: normalizedPhone?.nationalDigits,
            e164: normalizedPhone?.e164,
            country: normalizedPhone?.country,
        };
        await AsyncStorage.setItem(VERIFIED_REGISTRATION_KEY, JSON.stringify(data));
    } catch (error) {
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

        const normalizedInput = normalizeValueForComparison(emailOrPhone);
        const normalizedStored = normalizeValueForComparison(verifiedData.emailOrPhone);

        if (normalizedInput.basic === normalizedStored.basic) {
            return true;
        }

        if (verifiedData.inputType === 'phone') {
            const storedPhone =
                verifiedData.e164 || verifiedData.normalizedValue || verifiedData.emailOrPhone;
            const inputPhone = emailOrPhone;
            const normalizedStoredPhone = normalizePhoneNumberForComparison(storedPhone);
            const normalizedInputPhone = normalizePhoneNumberForComparison(inputPhone);

            if (normalizedStoredPhone && normalizedInputPhone) {
                if (
                    normalizedStoredPhone.e164 &&
                    normalizedInputPhone.e164 &&
                    normalizedStoredPhone.e164 === normalizedInputPhone.e164
                ) {
                    return true;
                }

                if (
                    normalizedStoredPhone.digits &&
                    normalizedInputPhone.digits &&
                    (normalizedStoredPhone.digits === normalizedInputPhone.digits ||
                        normalizedStoredPhone.digits.endsWith(normalizedInputPhone.digits) ||
                        normalizedInputPhone.digits.endsWith(normalizedStoredPhone.digits))
                ) {
                    return true;
                }

                if (
                    normalizedStoredPhone.nationalDigits &&
                    normalizedInputPhone.nationalDigits &&
                    (normalizedStoredPhone.nationalDigits === normalizedInputPhone.nationalDigits ||
                        normalizedStoredPhone.nationalDigits.endsWith(
                            normalizedInputPhone.nationalDigits
                        ) ||
                        normalizedInputPhone.nationalDigits.endsWith(
                            normalizedStoredPhone.nationalDigits
                        ))
                ) {
                    return true;
                }
            }
        } else if (normalizedInput.digits && normalizedStored.digits) {
            if (normalizedInput.digits === normalizedStored.digits) {
                return true;
            }

            if (normalizedInput.digits.endsWith(normalizedStored.digits)) {
                return true;
            }

            if (normalizedStored.digits.endsWith(normalizedInput.digits)) {
                return true;
            }
        }

        return false;
    } catch (error) {
        return false;
    }
};

/**
 * Clear verified registration data (e.g., after completing full registration)
 */
export const clearVerifiedRegistration = async (): Promise<void> => {
    try {
        await AsyncStorage.removeItem(VERIFIED_REGISTRATION_KEY);
    } catch (error) {
    }
};

