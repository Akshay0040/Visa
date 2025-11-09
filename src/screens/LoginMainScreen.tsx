import React, { useState, useRef } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    StatusBar,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Image,
    Keyboard,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { ScaleFont } from '../common/ScaleFonts';
import { Fonts } from '../common/Fonts';
import { useTranslation } from 'react-i18next';
import { RootStackParamList } from '../navigations/AppNavigator';
import { isEmailOrPhoneVerified, getVerifiedRegistration } from '../utils/registrationStorage';
import LinearGradient from 'react-native-linear-gradient';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'LoginMainScreen'>;
type LoginMainScreenRouteProp = RouteProp<RootStackParamList, 'LoginMainScreen'>;

const LoginScreen = () => {
    const [phoneOrEmail, setPhoneOrEmail] = useState('');
    const [isChecked, setIsChecked] = useState(false);
    const [isValid, setIsValid] = useState(false);
    const [isInputFocused, setIsInputFocused] = useState(false);
    const inputRef = useRef<TextInput>(null);
    const { t, i18n } = useTranslation();
    const navigation = useNavigation<NavigationProp>();
    const route = useRoute<LoginMainScreenRouteProp>();

    // Get mode from route params (defaults to 'registration' for backward compatibility)
    const mode = route.params?.mode || 'registration';
    const isLoginMode = mode === 'login';

    // Check if current language is Arabic (RTL)
    const isRTL = i18n.language === 'ar';


    // Helper function to detect if input is email or phone
    const getInputType = (value: string): 'email' | 'phone' => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (emailRegex.test(value)) return 'email';
        return 'phone';
    };

    // Validation function for email or phone
    const validateInput = (value: string): boolean => {
        if (!value.trim()) return false;

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (emailRegex.test(value)) return true;

        // Phone validation (7-15 digits, allows + at start)
        const phoneRegex = /^\+?[0-9]{7,15}$/;
        if (phoneRegex.test(value.replace(/[\s-()]/g, ''))) return true;

        return false;
    };

    const handleInputChange = (text: string) => {
        setPhoneOrEmail(text);
        setIsValid(validateInput(text));
    };

    const handleInputFocus = () => {
        setIsInputFocused(true);
    };

    const handleBackPress = () => {
        if (inputRef.current) {
            inputRef.current.blur();
        }
        Keyboard.dismiss();
        setIsInputFocused(false);
    };

    const handleSendCode = async () => {
        if (isValid && isChecked && phoneOrEmail.trim()) {
            const inputType = getInputType(phoneOrEmail.trim());
            console.log('Sending code to:', phoneOrEmail, 'Type:', inputType, 'Mode:', mode);

            // ✅ For login mode, always navigate directly to OTP verification
            if (isLoginMode) {
                navigation.navigate('OTPVerificationScreen', {
                    email: phoneOrEmail.trim(),
                    inputType: inputType,
                    fromLogin: true, // Mark this as a login flow
                });
                return;
            }

            // ✅ Registration mode: Check if this email/phone was previously verified during registration
            const wasVerified = await isEmailOrPhoneVerified(phoneOrEmail.trim());

            if (wasVerified) {
                // ✅ User previously verified this email/phone - navigate to VerificationScreen with registration mode
                // This allows them to continue registration from step 2
                const verifiedData = await getVerifiedRegistration();

                console.log('✅ Previously verified email/phone detected, navigating to VerificationScreen');

                // If they verified email first, they need phone next (VerificationScreen in registration mode shows phone)
                // If they verified phone first, they need email next, but VerificationScreen in registration mode forces phone
                // So we navigate to LoginDetails if they verified phone first
                if (verifiedData?.inputType === 'phone') {
                    // They verified phone first, need email next - navigate to LoginDetails
                    navigation.navigate('LoginDetails', {
                        inputType: 'email',
                    });
                } else {
                    // They verified email first, need phone next - navigate to VerificationScreen
                    navigation.navigate('VerificationScreen', {
                        mode: 'registration',
                    });
                }
            } else {
                // Normal registration flow - navigate to OTP verification
                navigation.navigate('OTPVerificationScreen', {
                    email: phoneOrEmail.trim(),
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
                            source={require("../assets/loginBackground.png")}
                            style={[styles.logoBackground, {
                                opacity: 0.3,
                                transform: [{ scale: 1 }], // 🔍 zoom in (1.0 = normal, 1.2 = 20% zoom)
                            },]}
                            resizeMode="stretch"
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
                    {/* Back Button - Only show when input is focused */}
                    {isInputFocused && (
                        // <TouchableOpacity
                        //     style={[styles.backButton, { alignSelf: isRTL ? 'flex-end' : 'flex-start' }]}
                        //     onPress={handleBackPress}
                        // >
                        //     <Icon
                        //         name={isRTL ? "arrow-forward" : "arrow-back"}
                        //         size={ScaleFont(24)}
                        //         color="#00366B"
                        //     />
                        // </TouchableOpacity>

                        <View style={styles.header}>
                            <TouchableOpacity style={styles.backButton} onPress={handleBackPress}>
                                {/* <Text style={vStyles.backArrow}>←</Text> */}
                                <Image
                                    source={require("../assets/back_arrow_black.png")}
                                    style={styles.backarrowImage}
                                    resizeMode="contain"
                                />
                            </TouchableOpacity>

                            <View style={styles.logoSection}>
                                <Image
                                    source={require("../assets/logo.png")}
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
                                    source={require("../assets/musafir_logo.png")}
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
                                placeholderTextColor="#B5B5B5"
                                keyboardType="default"
                                autoCapitalize="none"
                                textAlign={isRTL ? 'right' : 'left'}
                                textAlignVertical="center"
                            />
                        </View>

                        <Text style={styles.helperText}>
                            {t('verification_helper')}
                        </Text>

                        {/* Send Code Button - Only show in normal view (not focused) */}
                        {!isInputFocused && (
                            <TouchableOpacity
                                style={[
                                    styles.button,
                                    {
                                        backgroundColor: (isValid && isChecked) ? "#0080FF" : "#BDBFC1",
                                        borderColor: (isValid && isChecked) ? "#0868cf" : "#7e7e7e",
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
                                        source={require("../assets/googlelogo.png")}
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
                                        source={require("../assets/applelogo.png")}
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
                                    backgroundColor: (isValid && isChecked) ? "#0080FF" : "#BDBFC1",
                                    borderColor: (isValid && isChecked) ? "#0868cf" : "#7e7e7e",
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
        backgroundColor: '#fff',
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
        backgroundColor: 'red'
    },
    logoSection: { alignItems: "center" },
    logoImage: { width: ScaleFont(160), height: ScaleFont(60), marginBottom: ScaleFont(15) },
    logoSmallImage: { width: ScaleFont(100), height: ScaleFont(30), marginTop: ScaleFont(5), marginBottom: ScaleFont(15) },

    backgroundImageContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '25%',
        overflow: 'hidden',
    },
    logoBackground: {
        width: '100%',
        height: '100%',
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
        backgroundColor: '#fff',
    },
    buttonFixed: {
        marginBottom: 0,
    },
    searchContainer: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: ScaleFont(2),
        borderColor: "#F2F2F8",
        borderRadius: ScaleFont(14),
        paddingHorizontal: ScaleFont(12),
        marginBottom: ScaleFont(10),
        height: ScaleFont(46),
    },

    searchInput: {
        flex: 1,
        fontSize: ScaleFont(14),
        color: "#3F6B96",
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
        color: '#0066CC',
    },
    logoOrange: {
        color: '#FF9933',
    },
    tagline: {
        fontSize: 18,
        color: '#0066CC',
        fontWeight: '500',
    },
    formContainer: {
        flex: 1,
    },
    title: {
        fontSize: ScaleFont(18),
        fontFamily: Fonts.PoppinsMedium,
        color: '#00366B',
        marginBottom: 20,
    },
    input: {
        backgroundColor: '#F5F5F5',
        borderRadius: 8,
        paddingHorizontal: 16,
        paddingVertical: 16,
        fontSize: 16,
        color: '#333',
        marginBottom: 12,
    },
    helperText: {
        fontSize: ScaleFont(11),
        fontFamily: Fonts.PoppinsRegular,
        color: '#292F36',
        marginBottom: 20,
    },
    sendButton: {
        backgroundColor: '#0080FF',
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
        backgroundColor: '#BDBFC1',
    },
    sendButtonText: {
        color: '#fff',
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
        backgroundColor: '#E0E0E0',
    },
    dividerText: {
        marginHorizontal: 16,
        color: '#BDBFC1',
        fontSize: ScaleFont(14),
        fontFamily: Fonts.PoppinsMedium
    },
    socialButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#707478',
        borderRadius: ScaleFont(10),
        paddingVertical: ScaleFont(6),
        marginBottom: ScaleFont(12),
        backgroundColor: '#fff',
    },
    googleIcon: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#4285F4',
        marginRight: 8,
    },
    appleIcon: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#000',
        marginRight: 8,
    },
    socialButtonText: {
        fontSize: ScaleFont(14),
        color: '#333',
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
        borderColor: '#0066CC',
        borderRadius: 4,
        marginRight: 10,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 2,
    },
    checkboxChecked: {
        backgroundColor: '#0066CC',
    },
    checkmark: {
        color: '#fff',
        fontSize: 12,
        fontWeight: 'bold',
    },
    termsText: {
        flex: 1,
        fontSize: ScaleFont(12),
        fontFamily: Fonts.PoppinsRegular,
        color: '#00000',
        lineHeight: 20,
    },
    link: {
        color: '#0066CC',
        textDecorationLine: 'underline',
    },

});

export default LoginScreen;