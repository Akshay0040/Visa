import React, { useState } from 'react';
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
} from 'react-native';
import { ScaleFont } from '../common/ScaleFonts';
import { Fonts } from '../common/Fonts';
import { useTranslation } from 'react-i18next';

const LoginScreen = () => {
    const [phoneOrEmail, setPhoneOrEmail] = useState('');
    const [isChecked, setIsChecked] = useState(true);
    const { t } = useTranslation();


    const handleSendCode = () => {
        console.log('Sending code to:', phoneOrEmail);
    };
    const TOP_CROP_PX = ScaleFont(140);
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
                <Image
                    source={require("../assets/loginBackground.png")}
                    style={[styles.logoBackground, { opacity:0.8 }]}
                    resizeMode="cover"
                />
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Logo Section */}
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
                                style={styles.searchInput}
                                placeholder={t('enter_phone_or_email')}
                                placeholderTextColor="#B5B5B5"
                            />
                        </View>

                        <Text style={styles.helperText}>
                            {t('verification_helper')}
                        </Text>

                        {/* <TouchableOpacity
                            style={[
                                styles.sendButton,
                                // !phoneOrEmail && styles.sendButtonDisabled,
                                {
                                    backgroundColor: phoneOrEmail ? "#0080FF" : "#BDBFC1",
                                    borderColor: phoneOrEmail ? "#0868cf" : "#7e7e7e",
                                },
                            ]}
                            onPress={handleSendCode}
                            disabled={!phoneOrEmail}
                        >
                            <Text style={styles.sendButtonText}>Send code</Text>
                        </TouchableOpacity> */}

                        <TouchableOpacity
                            style={[
                                styles.button,
                                {
                                    backgroundColor: phoneOrEmail ? "#0080FF" : "#BDBFC1",
                                    borderColor: phoneOrEmail ? "#0868cf" : "#7e7e7e",
                                },
                            ]}
                            disabled={!phoneOrEmail}
                            onPress={async () => {

                            }}
                        >
                            <Text style={styles.sendButtonText}>{t('send_code')}</Text>
                        </TouchableOpacity>

                        {/* Divider */}
                        <View style={styles.dividerContainer}>
                            <View style={styles.dividerLine} />
                            <Text style={styles.dividerText}>{t('or')}</Text>
                            <View style={styles.dividerLine} />
                        </View>

                        {/* Social Login Buttons */}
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

                        {/* Terms and Conditions */}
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
                    </View>
                </ScrollView>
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
    logoSection: { alignItems: "center" },
    logoImage: { width: ScaleFont(160), height: ScaleFont(60), marginBottom: ScaleFont(15) },
    logoBackground: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: '100%',
        height: '25%',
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