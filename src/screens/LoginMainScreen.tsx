import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    StatusBar,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Image,
    Keyboard,
    I18nManager,
    FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScaleFont } from '../common/ScaleFonts';
import { Fonts } from '../common/Fonts';
import { useTranslation } from 'react-i18next';
import { RootStackParamList } from '../navigations/AppNavigator';
import { isEmailOrPhoneVerified, getVerifiedRegistration } from '../utils/registrationStorage';
import { getLoginData, isEmailOrPhoneLoggedIn } from '../utils/loginStorage';
import {
    parsePhoneNumber,
    isValidPhoneNumber,
    type CountryCode,
} from 'libphonenumber-js';
import { countryCodes } from 'react-native-country-codes-picker';
import { getUserData } from '../utils/onBoardStorage';
import { Images } from '../assets/images';
import { AppColors } from '../common/Colors';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'LoginMainScreen'>;
type LoginMainScreenRouteProp = RouteProp<RootStackParamList, 'LoginMainScreen'>;

const LoginScreen = () => {
    const [phoneOrEmail, setPhoneOrEmail] = useState('');
    const [isChecked, setIsChecked] = useState(true);
    const [isValid, setIsValid] = useState(false);
    const [isInputFocused, setIsInputFocused] = useState(false);
    const [defaultCountryCode, setDefaultCountryCode] = useState('+971');
    const [defaultCountryFlag, setDefaultCountryFlag] = useState('🇦🇪');
    const [activeCountryCode, setActiveCountryCode] = useState<string | null>(null);
    const [activeCountryFlag, setActiveCountryFlag] = useState<string | null>(null);
    const [showCountryPicker, setShowCountryPicker] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const inputRef = useRef<TextInput>(null);
    const { t, i18n } = useTranslation();
    const navigation = useNavigation<NavigationProp>();
    const route = useRoute<LoginMainScreenRouteProp>();

    // Get mode from route params (defaults to 'registration' for backward compatibility)
    const mode = route.params?.mode || 'registration';
    const isLoginMode = mode === 'login';

    // Check if current language is Arabic (RTL)
    const isRTL = i18n.language === 'ar';
    
    /**
     * Helper function to detect if input is email or phone
     * Uses libphonenumber-js for proper phone number detection
     */
    const getInputType = (value: string): 'email' | 'phone' => {
        if (!value.trim()) return 'phone'; // default to phone

        // Check if it's an email first
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (emailRegex.test(value.trim())) return 'email';

        // If not email, assume it's a phone number
        return 'phone';
    };
    


    /**
     * Validation function for email or phone using libphonenumber-js
     * Properly validates international phone number formats
     */
    const validateInput = (value: string): boolean => {
        if (!value.trim()) return false;

        const trimmedValue = value.trim();

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (emailRegex.test(trimmedValue)) return true;

        // Phone validation using libphonenumber-js
        try {
            // Remove common formatting characters (spaces, dashes, parentheses)
            const cleanedPhone = trimmedValue.replace(/[\s\-()]/g, '');

            // Skip validation if the input is too short (user is still typing)
            // Minimum 4 characters to start validation (e.g., "+123" or "1234")
            if (cleanedPhone.length < 4) return false;

            // Extract digits only for length check
            const digitsOnly = cleanedPhone.replace(/\D/g, '');

            // Basic length check: phone numbers should be between 7-15 digits (E.164 standard)
            if (digitsOnly.length < 7 || digitsOnly.length > 15) {
                // If user is still typing and hasn't reached minimum, allow it
                // This provides better UX while typing
                return digitsOnly.length >= 4 && cleanedPhone.length <= 20;
            }

            // Try to parse and validate the phone number
            if (cleanedPhone.startsWith('+')) {
                // Phone number with country code (international format)
                // This is the preferred format
                return isValidPhoneNumber(cleanedPhone);
            } else {
                // Phone number without country code - try common countries
                // Based on the app's target markets (India, UAE, Saudi Arabia, Egypt, US, UK)
                const commonCountries: CountryCode[] = [
                    'IN',
                    'AE',
                    'SA',
                    'EG',
                    'US',
                    'GB',
                ];

                // Try each country code until we find a valid match
                for (const country of commonCountries) {
                    try {
                        if (isValidPhoneNumber(cleanedPhone, country)) {
                            return true;
                        }
                    } catch (e) {
                        // Continue to next country if validation throws an error
                        continue;
                    }
                }

                // If none of the common countries matched, the number might still be valid
                // but we don't know the country. Allow it if it has a reasonable length.
                // This is a fallback for better UX - the number will be normalized on submit.
                return digitsOnly.length >= 7 && digitsOnly.length <= 15;
            }
        } catch (error) {
            // If libphonenumber-js throws an unexpected error, fall back to basic validation
            // This ensures the app doesn't break
            const digitsOnly = trimmedValue.replace(/\D/g, '');
            return digitsOnly.length >= 7 && digitsOnly.length <= 15;
        }
    };


  
    useEffect(() => {
        const fetchLocalizedData = async () => {
            try {
                const storedData = await getUserData();
                if (storedData?.residency?.code) {
                    const residencyCode = storedData.residency.code.toUpperCase();
                    const matchedCountry = countryCodes.find(
                        (country) => country.code === residencyCode
                    );

                    if (matchedCountry?.dial_code) {
                        setDefaultCountryCode(matchedCountry.dial_code);
                        setDefaultCountryFlag(matchedCountry.flag);
                    }
                }
            } catch (error) {
                console.warn('Failed to load residency country code', error);
            }
        };

        fetchLocalizedData();
    }, []);

    const filteredCountries = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        if (!query) return countryCodes;

        return countryCodes.filter((country) => {
            const nameMatch = country.name?.en?.toLowerCase().includes(query);
            const dialMatch = country.dial_code?.includes(query);
            const codeMatch = country.code?.toLowerCase().includes(query);
            return nameMatch || dialMatch || codeMatch;
        });
    }, [searchQuery]);

    const updateCountryBadge = (value: string) => {
        const trimmedValue = value.trim();
        const inputType = getInputType(trimmedValue);

        if (inputType === 'email') {
            setActiveCountryCode(null);
            setActiveCountryFlag(null);
            setShowCountryPicker(false);
            return;
        }

        const digitsOnly = trimmedValue.replace(/\D/g, '');

        if (digitsOnly.length <= 2) {
            setActiveCountryCode(null);
            setActiveCountryFlag(null);
            setShowCountryPicker(false);
            return;
        }

        if (trimmedValue.startsWith('+')) {
            const match = trimmedValue.match(/^\+\d{1,4}/);
            if (match) {
                setActiveCountryCode(match[0]);
                setActiveCountryFlag(null);
                setShowCountryPicker(false);
                return;
            }
        }

        setActiveCountryCode(defaultCountryCode);
        setActiveCountryFlag(defaultCountryFlag);
    };

    const handleCountrySelect = (item: any) => {
        if (item?.dial_code) {
            setDefaultCountryCode(item.dial_code);
            setActiveCountryCode(item.dial_code);
        }
        if (item?.flag) {
            setDefaultCountryFlag(item.flag);
            setActiveCountryFlag(item.flag);
        } else {
            setActiveCountryFlag(null);
        }
        setShowCountryPicker(false);
        setSearchQuery('');
    };

    const renderCountryItem = ({ item }: { item: any }) => (
        <TouchableOpacity
            style={styles.countryItem}
            onPress={() => handleCountrySelect(item)}
        >
            <Text style={styles.countryFlag}>{item.flag}</Text>
            <Text style={styles.countryNameText} numberOfLines={1}>
                {item.name?.en || item.name}
            </Text>
            <Text style={styles.dialCodeText}>{item.dial_code}</Text>
        </TouchableOpacity>
    );

    useEffect(() => {
        if (phoneOrEmail.trim()) {
            updateCountryBadge(phoneOrEmail);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [defaultCountryCode, defaultCountryFlag]);

    const handleInputChange = (text: string) => {
        setPhoneOrEmail(text);
        setIsValid(validateInput(text));
        updateCountryBadge(text);
    };

    const handleInputFocus = () => {
        setIsInputFocused(true);
        setShowCountryPicker(false);
    };

    const handleBackPress = () => {
        if (inputRef.current) {
            inputRef.current.blur();
        }
        Keyboard.dismiss();
        setIsInputFocused(false);
        setShowCountryPicker(false);
    };
    const handleBack = () => {
        setShowCountryPicker(false);
        navigation.goBack()
    };

    /**
     * Normalize phone number to E.164 format using libphonenumber-js
     * Returns the normalized phone number or the original value if it's an email
     */
    const normalizePhoneNumber = (value: string): string => {
        const trimmedValue = value.trim();

        // If it's an email, return as-is
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (emailRegex.test(trimmedValue)) {
            return trimmedValue;
        }

        // Normalize phone number to E.164 format
        try {
            const cleanedPhone = trimmedValue.replace(/[\s\-()]/g, '');

            if (cleanedPhone.startsWith('+')) {
                // Phone number with country code - parse and normalize
                const phoneNumber = parsePhoneNumber(cleanedPhone);
                if (phoneNumber.isValid()) {
                    return phoneNumber.format('E.164'); // Returns format like +1234567890
                }
            } else {
                // Phone number without country code - try common countries
                const commonCountries: CountryCode[] = [
                    'US',
                    'GB',
                    'IN',
                    'AE',
                    'SA',
                    'EG',
                ];

                for (const country of commonCountries) {
                    try {
                        if (isValidPhoneNumber(cleanedPhone, country)) {
                            const phoneNumber = parsePhoneNumber(cleanedPhone, country);
                            return phoneNumber.format('E.164');
                        }
                    } catch (e) {
                        continue;
                    }
                }
            }

            // If normalization fails, return cleaned phone number
            return cleanedPhone;
        } catch (error) {
            // If parsing fails, return the original trimmed value
            console.warn('Failed to normalize phone number:', error);
            return trimmedValue;
        }
    };

    const handleSendCode = async () => {
        if (isValid && isChecked && phoneOrEmail.trim()) {
            const inputType = getInputType(phoneOrEmail.trim());
            // Normalize phone number to E.164 format before sending
            const normalizedValue = normalizePhoneNumber(phoneOrEmail.trim());

            console.log('Sending code to:', normalizedValue, 'Type:', inputType, 'Mode:', mode);
            console.log('Original input:', phoneOrEmail.trim());

            // ✅ For login mode, check if user was previously logged in with this phone/email
            if (isLoginMode) {
                const wasLoggedIn = await isEmailOrPhoneLoggedIn(normalizedValue);
                
                if (wasLoggedIn) {
                    // ✅ User previously logged in with this phone/email - navigate to VerificationScreen (welcome back)
                    const loginData = await getLoginData();
                    
                    console.log('✅ Previously logged in phone/email detected, navigating to VerificationScreen');
                    
                    // If they logged in with phone, show email field next
                    // If they logged in with email, show phone field next
                    if (loginData?.loginType === 'phone') {
                        // They logged in with phone before, need email next - navigate to VerificationScreen with email input
                        navigation.navigate('VerificationScreen', {
                            mode: 'login',
                            inputType: 'email', // Show email field
                        });
                    } else if (loginData?.loginType === 'email') {
                        // They logged in with email before, need phone next - navigate to VerificationScreen with phone input
                        navigation.navigate('VerificationScreen', {
                            mode: 'login',
                            inputType: 'phone', // Show phone field
                        });
                    } else {
                        // Fallback: navigate to OTP verification
                        navigation.navigate('OTPVerificationScreen', {
                            email: normalizedValue,
                            inputType: inputType,
                            fromLogin: true,
                        });
                    }
                } else {
                    // First time login - navigate directly to OTP verification
                    navigation.navigate('OTPVerificationScreen', {
                        email: normalizedValue,
                        inputType: inputType,
                        fromLogin: true, // Mark this as a login flow
                    });
                }
                return;
            }

            // ✅ Registration mode: Check if this email/phone was previously verified during registration
            const wasVerified = await isEmailOrPhoneVerified(normalizedValue);

            if (wasVerified) {
                // ✅ User previously verified this email/phone - navigate to VerificationScreen with registration mode
                // This allows them to continue registration from step 2
                const verifiedData = await getVerifiedRegistration();

                console.log('✅ Previously verified email/phone detected, navigating to VerificationScreen');
                console.log('✅ Previously verified email/phone detected,',verifiedData);


                // If they verified email first, they need phone next (VerificationScreen in registration mode shows phone by default)
                // If they verified phone first, they need email next - navigate to VerificationScreen with email input
                if (verifiedData?.inputType === 'phone') {
                    // They verified phone first, need email next - navigate to VerificationScreen with email input
                    navigation.navigate('VerificationScreen', {
                        mode: 'registration',
                        inputType: 'email', // Show email field for welcome back flow
                    });
                } else {
                    // They verified email first, need phone next - navigate to VerificationScreen (phone is default for registration mode)
                    navigation.navigate('VerificationScreen', {
                        mode: 'registration',
                    });
                }
            } else {
                // Normal registration flow - navigate to OTP verification
                navigation.navigate('OTPVerificationScreen', {
                    email: normalizedValue,
                    inputType: inputType,
                    fromLogin: false, // Registration flow
                });
            }
        }
    };

    const handleGoogleSignIn = () => {
        console.log('Continue with Google');
    };

    const handleAppleSignIn = () => {
        console.log('Continue with Apple');
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                {!isInputFocused && (
                    <View style={styles.backgroundImageContainer}>
                        <Image
                            source={Images.loginBackgroundIcon}
                            style={styles.logoBackground}
                            resizeMode="cover"
                        />
                        <LinearGradient
                            pointerEvents="none"
                            colors={[AppColors.black_063, AppColors.white]}
                            locations={[0.35, 1]}
                            style={styles.backgroundWhiteFade}
                        />
                    </View>
                )}
                <ScrollView
                    contentContainerStyle={[
                        styles.scrollContent,
                        isInputFocused && styles.scrollContentFocused
                    ]}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="always"
                    keyboardDismissMode="none"
                >


                    {!isInputFocused && (


                        <View style={styles.header}>
                            <TouchableOpacity style={styles.backButton} onPress={handleBack}>
                                {/* <Text style={vStyles.backArrow}>←</Text> */}
                                <Image
                                    source={Images.backArrowBlackIcon}
                                    // style={styles.backarrowImage}
                                    style={[styles.backarrowImage, I18nManager.isRTL && { transform: [{ scaleX: -1 }] },]}
                                    resizeMode="contain"
                                />
                            </TouchableOpacity>
                        </View>

                    )}

                    {/* Back Button - Only show when input is focused */}
                    {isInputFocused && (
                         
                        <View style={styles.header}>
                            <TouchableOpacity style={styles.backButton} onPress={handleBackPress}>
                                {/* <Text style={vStyles.backArrow}>←</Text> */}
                                <Image
                                    source={Images.backArrowBlackIcon}
                                    // style={styles.backarrowImage}
                                    style={[styles.backarrowImage, I18nManager.isRTL && { transform: [{ scaleX: -1 }] },]}
                                    resizeMode="contain"
                                />
                            </TouchableOpacity>

                            <View style={styles.logoSection}>
                                <Image
                                    source={Images.logoIcon}
                                    style={styles.logoSmallImage}
                                    resizeMode="contain"
                                />
                            </View>
                        </View>

                    )}

                    {/* Logo Section - Hide when input is focused */}
                    {!isInputFocused && (
                        <View style={styles.logoContainer}>
                            {/* Background image behind the logo */}
                            {/* <Image
                                source={require("../assets/loginBackground.png")}
                                style={styles.logoBackground}
                                resizeMode="cover"
                            /> */}

                            {/* Logo on top */}
                            <View style={styles.logoSection}>
                                <Image
                                    source={Images.musafirLogoIcon}
                                    style={styles.logoImage}
                                    resizeMode="contain"
                                />
                            </View>
                        </View>
                    )}

                    {/* <Image
                        source={require('../assets/login_cloud.png')}
                        style={[
                            styles.backgroundImage,
                        ]}
                        resizeMode="cover"
                    /> */}
                    {/* <View style={styles.backgroundContainer}>
                        <Image
                            source={require('../assets/login_cloud.png')}
                            style={styles.backgroundImage}
                            resizeMode="cover"
                        />

                        <Image
                            source={require('../assets/gradient_background.png')}
                            style={styles.gradientImage}
                            resizeMode="cover"
                        />


                    </View> */}



                    {/* Form Section */}
                    <View style={styles.formContainer}>
                        <Text style={styles.title}>{t('whats_your_phone_or_email')}</Text>

                        <View style={styles.searchContainer}>
                            {activeCountryCode && (
                                <TouchableOpacity
                                    style={styles.countryBadgeContainer}
                                    onPress={() => setShowCountryPicker((prev) => !prev)}
                                    activeOpacity={0.8}
                                >
                                    {activeCountryFlag && (
                                        <Text style={styles.countryBadgeFlag}>{activeCountryFlag}</Text>
                                    )}
                                    <Text style={styles.countryBadgeText}>{activeCountryCode}</Text>
                                </TouchableOpacity>
                            )}
                            <TextInput
                                ref={inputRef}
                                style={[
                                    styles.searchInput,
                                    isRTL && styles.searchInputRTL
                                ]}
                                value={phoneOrEmail}
                                onChangeText={handleInputChange}
                                onFocus={handleInputFocus}
                                placeholder={t('enter_phone_or_email')}
                                placeholderTextColor={AppColors.black_005}
                                keyboardType="default"
                                autoCapitalize="none"
                                textAlign={isRTL ? 'right' : 'left'}
                                textAlignVertical="center"
                            />
                        </View>
                        {showCountryPicker && (
                            <View style={styles.pickerContainer}>
                                <View style={styles.pickerSearchRow}>
                                    <TextInput
                                        style={[
                                            styles.pickerSearchInput,
                                            isRTL && styles.searchInputRTL
                                        ]}
                                        value={searchQuery}
                                        onChangeText={setSearchQuery}
                                        placeholder={t('search_country_or_code')}
                                        placeholderTextColor={AppColors.black_037}
                                        autoFocus
                                        textAlign={isRTL ? 'right' : 'left'}
                                    />
                                    <TouchableOpacity
                                        style={styles.pickerCloseButton}
                                        onPress={() => {
                                            setShowCountryPicker(false);
                                            setSearchQuery('');
                                        }}
                                    >
                                        <Text style={styles.pickerCloseText}>✕</Text>
                                    </TouchableOpacity>
                                </View>
                                <FlatList
                                    data={filteredCountries}
                                    renderItem={renderCountryItem}
                                    keyExtractor={(item, index) => `${item.code}-${index}`}
                                    style={styles.countryList}
                                    keyboardShouldPersistTaps="handled"
                                    nestedScrollEnabled
                                    ListEmptyComponent={
                                        <Text style={styles.emptyText}>
                                            {t('no_countries_found') || 'No countries found'}
                                        </Text>
                                    }
                                />
                            </View>
                        )}

                        <Text style={styles.helperText}>
                            {t('verification_helper')}
                        </Text>

                        {/* Send Code Button - Only show in normal view (not focused) */}
                        {!isInputFocused && (
                            <TouchableOpacity
                                style={[
                                    styles.button,
                                    {
                                        backgroundColor: (isValid && isChecked) ? AppColors.blue_015 : AppColors.blue_012,
                                        borderColor: (isValid && isChecked) ? AppColors.blue_023 : AppColors.black_016,
                                    },
                                ]}
                                disabled={!isValid || !isChecked}
                                onPress={handleSendCode}
                            >
                                <Text style={styles.sendButtonText}>{t('send_code')}</Text>
                            </TouchableOpacity>
                        )}

                        {/* Divider - Hide when input is focused */}
                        {!isInputFocused && (
                            <>
                                <View style={styles.dividerContainer}>
                                    <View style={styles.dividerLine} />
                                    <Text style={styles.dividerText}>{t('or')}</Text>
                                    <View style={styles.dividerLine} />
                                </View>

                                {/* Social Login Buttons - Hide when input is focused */}
                                <TouchableOpacity
                                    style={styles.socialButton}
                                    onPress={handleGoogleSignIn}
                                >
                                    <Image
                                        source={Images.googleLogoIcon}
                                        style={styles.socialLogo}
                                        resizeMode="contain"
                                    />
                                    <Text style={styles.socialButtonText}>{t('continue_with_google')}</Text>

                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={styles.socialButton}
                                    onPress={handleAppleSignIn}
                                >
                                    <Image
                                        source={Images.appleLogoIcon}
                                        style={styles.socialLogo}
                                        resizeMode="contain"
                                    />
                                    <Text style={styles.socialButtonText}>{t('continue_with_apple')}</Text>
                                </TouchableOpacity>

                                {/* Terms and Conditions - Hide when input is focused */}
                                <TouchableOpacity
                                    style={styles.checkboxContainer}
                                    onPress={() => setIsChecked(!isChecked)}
                                >
                                    <View style={[styles.checkbox, isChecked && styles.checkboxChecked]}>
                                        {isChecked && <Text style={styles.checkmark}>✓</Text>}
                                    </View>
                                    {/* <Text style={styles.termsText}>
                                        I have read & accept the{' '}
                                        <Text style={styles.link}>Privacy policy</Text> &{' '}
                                        <Text style={styles.link}>Terms & conditions</Text>
                                    </Text> */}
                                    <Text style={styles.termsText}>
                                        {t('terms_prefix')}{' '}
                                        <Text style={styles.link}>{t('privacy_policy')}</Text>{' '}
                                        {t('and')}{' '}
                                        <Text style={styles.link}>{t('terms_conditions')}</Text>
                                    </Text>
                                </TouchableOpacity>
                            </>
                        )}
                    </View>
                </ScrollView>

                {/* Send Code Button - Fixed at bottom when input is focused */}
                {isInputFocused && (
                    <View style={styles.bottomButtonContainer}>
                        <TouchableOpacity
                            style={[
                                styles.button,
                                styles.buttonFixed,
                                {
                                    backgroundColor: (isValid && isChecked) ? AppColors.blue_015 : AppColors.blue_012,
                                    borderColor: (isValid && isChecked) ? AppColors.blue_023 : AppColors.black_016,
                                },
                            ]}
                            disabled={!isValid || !isChecked}
                            onPress={handleSendCode}
                        >
                            <Text style={styles.sendButtonText}>{t('send_code')}</Text>
                        </TouchableOpacity>
                    </View>
                )}
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: AppColors.white,
    },
    keyboardView: {
        flex: 1,
    },
    gradientOverlay: {
        position: 'absolute',
        // bottom: 0,
        // left: 0,
        // right: 0,
        height: 90,
        backgroundColor: AppColors.red_001,
    },
    logoSection: { alignItems: "center" },
    logoImage: { width: ScaleFont(160), height: ScaleFont(60), marginBottom: ScaleFont(15) },
    logoSmallImage: { width: ScaleFont(100), height: ScaleFont(30), marginTop: ScaleFont(5), marginBottom: ScaleFont(15) },

    backgroundImageContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '28%',
        overflow: 'hidden',
    },
    logoBackground: {
        width: '100%',
        height: '100%',
    },
    backgroundWhiteFade: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        height: ScaleFont(120),
    },
    header: {
        flexDirection: 'row',
        marginStart: -10
    },
    backButton: {
        width: ScaleFont(40),
        height: ScaleFont(40),
        justifyContent: 'center',
        alignItems: 'center',

    },
    backarrowImage: {
        width: ScaleFont(20),
        height: ScaleFont(20),
    },
    socialLogo:
    {
        width: ScaleFont(15),
        height: ScaleFont(15),
        margin: ScaleFont(10)
    },
    backgroundContainer: {
        flex: 1,
        width: "100%",
        height: 100,
    },
    backgroundImage: {
        width: "100%",
        height: 100,
        zIndex: 0,
    },
    gradientImage: {
        // ...StyleSheet.absoluteFillObject,
        // width: "100%",
        width: 100,
        height: 100,
        zIndex: 1,
    },
    contentContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 2,
    },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: 24,
        paddingTop: 40,
        paddingBottom: 20,
    },
    scrollContentFocused: {
        paddingTop: 20,
    },
    bottomButtonContainer: {
        paddingHorizontal: 24,
        paddingBottom: Platform.OS === 'ios' ? 20 : 10,
        paddingTop: 10,
        marginBottom: ScaleFont(30),
        backgroundColor: AppColors.white,
    },
    buttonFixed: {
        marginBottom: 0,
    },
    searchContainer: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: ScaleFont(2),
        borderColor: AppColors.blue_007,
        borderRadius: ScaleFont(14),
        paddingHorizontal: ScaleFont(12),
        marginBottom: ScaleFont(10),
        height: ScaleFont(46),
    },

    searchInput: {
        flex: 1,
        fontSize: ScaleFont(14),
        color: AppColors.blue_005,
        fontFamily: Fonts.PoppinsRegular,
        paddingVertical: 0,
        margin: 0,
    },
    searchInputRTL: {
        textAlign: 'right',
    },
    // backgroundImage: {
    //     // position: 'absolute',
    //     height: ScaleFont(40),
    //     width: "100%"


    // },
    logoContainer: {
        alignItems: 'center',
        marginBottom: 60,
        flex: 1,
    },
    logoText: {
        fontSize: 36,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    logoBlue: {
        color: AppColors.blue_054,
    },
    logoOrange: {
        color: AppColors.orange_004,
    },
    tagline: {
        fontSize: 18,
        color: AppColors.blue_054,
        fontWeight: '500',
    },
    formContainer: {
        flex: 1,
    },
    title: {
        fontSize: ScaleFont(18),
        fontFamily: Fonts.PoppinsMedium,
        color: AppColors.blue_003,
        marginBottom: 20,
    },
    input: {
        backgroundColor: AppColors.white_012,
        borderRadius: 8,
        paddingHorizontal: 16,
        paddingVertical: 16,
        fontSize: 16,
        color: AppColors.black_039,
        marginBottom: 12,
    },
    helperText: {
        fontSize: ScaleFont(11),
        fontFamily: Fonts.PoppinsRegular,
        color: AppColors.black_012,
        marginBottom: 20,
    },
    sendButton: {
        backgroundColor: AppColors.blue_015,
        borderRadius: ScaleFont(10),
        paddingVertical: 16,
        alignItems: 'center',
        marginBottom: 24,
    },
    button: {
        width: "100%",
        paddingVertical: ScaleFont(16),
        borderRadius: ScaleFont(12),
        borderBottomWidth: ScaleFont(6),
        elevation: ScaleFont(3),
        alignItems: 'center',
        marginBottom: ScaleFont(40)
    },
    sendButtonDisabled: {
        backgroundColor: AppColors.blue_012,
    },
    sendButtonText: {
        color: AppColors.white,
        fontSize: ScaleFont(14),
        fontFamily: Fonts.PoppinsMedium,
    },
    dividerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 24,

    },
    dividerLine: {
        width: ScaleFont(50),
        height: 2,
        backgroundColor: AppColors.white_001,
    },
    dividerText: {
        marginHorizontal: 16,
        color: AppColors.blue_012,
        fontSize: ScaleFont(14),
        fontFamily: Fonts.PoppinsMedium
    },
    socialButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: AppColors.white_004,
        borderRadius: ScaleFont(10),
        paddingVertical: ScaleFont(6),
        marginBottom: ScaleFont(12),
        backgroundColor: AppColors.white,
    },
    googleIcon: {
        fontSize: 20,
        fontWeight: 'bold',
        color: AppColors.blue_063,
        marginRight: 8,
    },
    appleIcon: {
        fontSize: 20,
        fontWeight: 'bold',
        color: AppColors.black,
        marginRight: 8,
    },
    socialButtonText: {
        fontSize: ScaleFont(14),
        color: AppColors.black_039,
        fontFamily: Fonts.PoppinsMedium
    },
    checkboxContainer: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginTop: 20,
    },
    checkbox: {
        width: 20,
        height: 20,
        borderWidth: 2,
        borderColor: AppColors.blue_054,
        borderRadius: 4,
        marginRight: 10,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 2,
    },
    checkboxChecked: {
        backgroundColor: AppColors.blue_054,
    },
    checkmark: {
        color: AppColors.white,
        fontSize: 12,
        fontWeight: 'bold',
    },
    termsText: {
        flex: 1,
        fontSize: ScaleFont(12),
        fontFamily: Fonts.PoppinsRegular,
        color: AppColors.black,
        lineHeight: 20,
    },
    link: {
        color: AppColors.blue_054,
        textDecorationLine: 'underline',
    },
    countryBadgeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: ScaleFont(4),
        borderRadius: ScaleFont(10),
        marginRight: ScaleFont(8),
    },
    countryBadgeFlag: {
        fontSize: ScaleFont(14),
        marginRight: ScaleFont(6),
    },
    countryBadgeText: {
        fontSize: ScaleFont(14),
        fontFamily: Fonts.PoppinsMedium,
        color: AppColors.blue_003,
    },
    pickerContainer: {
        backgroundColor: AppColors.white,
        borderWidth: 1,
        borderColor: AppColors.blue_062,
        borderRadius: ScaleFont(14),
        marginTop: ScaleFont(8),
        maxHeight: ScaleFont(300),
        shadowColor: AppColors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    pickerSearchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: AppColors.blue_062,
    },
    pickerSearchInput: {
        flex: 1,
        fontSize: ScaleFont(14),
        color: AppColors.blue_003,
        paddingVertical: ScaleFont(10),
        paddingHorizontal: ScaleFont(12),
        fontFamily: Fonts.PoppinsRegular,
    },
    pickerCloseButton: {
        paddingHorizontal: ScaleFont(12),
        paddingVertical: ScaleFont(8),
    },
    pickerCloseText: {
        fontSize: ScaleFont(18),
        color: AppColors.black_038,
        fontWeight: 'bold',
    },
    countryList: {
        maxHeight: ScaleFont(250),
    },
    countryItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: ScaleFont(16),
        paddingVertical: ScaleFont(12),
        borderBottomWidth: 1,
        borderBottomColor: AppColors.white_024,
    },
    countryFlag: {
        fontSize: ScaleFont(22),
        marginRight: ScaleFont(12),
    },
    countryNameText: {
        flex: 1,
        fontSize: ScaleFont(14),
        color: AppColors.blue_003,
        fontFamily: Fonts.PoppinsRegular,
    },
    dialCodeText: {
        fontSize: ScaleFont(14),
        color: AppColors.black_038,
        fontFamily: Fonts.PoppinsMedium,
    },
    emptyText: {
        textAlign: 'center',
        padding: ScaleFont(20),
        fontSize: ScaleFont(14),
        color: AppColors.black_037,
        fontFamily: Fonts.PoppinsRegular,
    },

});

export default LoginScreen;
