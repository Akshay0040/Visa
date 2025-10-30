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
    Dimensions,
    Image,
} from 'react-native';
import { Fonts } from '../../common/Fonts';

const { width, height } = Dimensions.get('window');
const ScaleFont = (size: number) => (width / 375) * size;
const verticalScale = (size: number) => (height / 812) * size;

const Header = () => (
    <View style={styles.header}>
        <TouchableOpacity 
        // onPress={onBack}
         style={styles.backButton}>
            <Image
                source={require("../../assets/back_arrow_black.png")}
                style={styles.backarrowImage}
                resizeMode="contain"
            />
        </TouchableOpacity>
        <View style={styles.logoSection}>
            <Image
                source={require("../../assets/logo.png")}
                style={styles.logoImage}
                resizeMode="contain"
            />
        </View>

    </View>



);

export const RegistrationScreen = () => {
    const [fullName, setFullName] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');

    const handleSendCode = () => {
        console.log('Send code for:', { fullName, phoneNumber });
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />
            <Header />

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.flex}>
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}>

                    <View style={styles.formSection}>
                        <Text style={styles.label}>Full name</Text>
                        <TextInput
                            style={styles.input}
                            value={fullName}
                            onChangeText={setFullName}
                            placeholder="Harsh Chaudhari"
                            placeholderTextColor="#A0AEC0"
                        />
                    </View>

                    <View style={styles.formSection}>
                        <Text style={styles.label}>Phone number</Text>
                        <Text style={styles.description}>
                            Enter your mobile number to receive updates, sign in and recover your account easily.
                        </Text>

                        <View style={styles.phoneInputContainer}>
                            <View style={styles.countryCodeContainer}>
                                <Text style={styles.flag}>🇮🇳</Text>
                                <Text style={styles.countryCode}>+91</Text>
                            </View>
                            <TextInput
                                style={styles.phoneInput}
                                value={phoneNumber}
                                onChangeText={setPhoneNumber}
                                placeholder="9325451346"
                                placeholderTextColor="#A0AEC0"
                                keyboardType="phone-pad"
                                maxLength={10}
                            />
                        </View>

                        <Text style={styles.hint}>
                            We'll send you a 6-digit verification code to continue
                        </Text>
                    </View>

                    <TouchableOpacity style={styles.button} onPress={handleSendCode}>
                        <Text style={styles.buttonText}>Send code</Text>
                    </TouchableOpacity>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    flex: {
        flex: 1,
    },
    logoSection: { alignItems: "center", marginTop: ScaleFont(10) },
    logoImage: { width: ScaleFont(110), height: ScaleFont(60), marginBottom: ScaleFont(15) },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: ScaleFont(20),
        paddingBottom: verticalScale(30),
    },
    backarrowImage:
    {
        width: ScaleFont(20),
        height: ScaleFont(20),
    },

    backButton: {
        marginRight: ScaleFont(20),
    },
    backArrow: {
        fontSize: 24,
        color: '#007AFF',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: ScaleFont(20),
        paddingVertical: verticalScale(16),
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    
    logo: {
        fontSize: ScaleFont(20),
        marginLeft: ScaleFont(8),
    },
    logoBlue: {
        color: '#0066CC',
    },
    logoOrange: {
        color: '#FF6B35',
    },
    logoDomain: {
        color: '#0066CC',
    },
    formSection: {
        marginTop: verticalScale(24),
    },
    label: {
        fontSize: ScaleFont(14),
         fontFamily:Fonts.PoppinsMedium,
        color: '#00366B',
        marginBottom: verticalScale(8),
    },
    description: {
        fontSize: ScaleFont(12),
        fontFamily:Fonts.PoppinsRegular,
        color: '#4A5568',
        lineHeight: ScaleFont(18),
        marginBottom: verticalScale(16),
    },
    input: {
        backgroundColor: '#FFFFFF',
        borderWidth: 2,
        borderColor: '#F2F2F8',
        borderRadius: ScaleFont(14),
        paddingHorizontal: ScaleFont(16),
        paddingVertical: verticalScale(14),
        fontSize: ScaleFont(15),
        color: '#0A2E52',
    },
    phoneInputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: ScaleFont(8),
        overflow: 'hidden',
    },
    countryCodeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: ScaleFont(12),
        paddingVertical: verticalScale(14),
        borderRightWidth: 1,
        borderRightColor: '#E2E8F0',
    },
    flag: {
        fontSize: ScaleFont(20),
        marginRight: ScaleFont(6),
    },
    countryCode: {
        fontSize: ScaleFont(15),
        color: '#0A2E52',
        fontWeight: '500',
    },
    phoneInput: {
        flex: 1,
        paddingHorizontal: ScaleFont(12),
        paddingVertical: verticalScale(14),
        fontSize: ScaleFont(15),
        color: '#0A2E52',
    },
    hint: {
        fontSize: ScaleFont(12),
        color: '#718096',
        marginTop: verticalScale(12),
        lineHeight: ScaleFont(16),
    },
    button: {
        backgroundColor: '#0066FF',
        borderRadius: ScaleFont(8),
        paddingVertical: verticalScale(16),
        alignItems: 'center',
        marginTop: verticalScale(32),
        shadowColor: '#0066FF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: ScaleFont(16),
        fontWeight: '600',
    },
});