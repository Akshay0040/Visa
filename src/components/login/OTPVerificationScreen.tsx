import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  Image,
} from 'react-native';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import { useTranslation } from 'react-i18next';


interface OTPVerificationScreenProps {
  email: string;
  onVerify: (otp: string) => void;
  onResendCode: () => void;
  onEditEmail?: () => void;
  onBack?: () => void;
  otpLength?: number;
  resendTimer?: number;
}

const OTPVerificationScreen: React.FC<OTPVerificationScreenProps> = ({
  email,
  onVerify,
  onResendCode,
  onEditEmail,
  onBack,
  otpLength = 6,
  resendTimer = 30,
}) => {
  const [otp, setOtp] = useState<string[]>(Array(otpLength).fill(''));
  const [timer, setTimer] = useState(resendTimer);
  const inputRefs = useRef<(TextInput | null)[]>([]);
  const { t } = useTranslation();

  useEffect(() => {
    const interval = setInterval(() => {
      setTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleOtpChange = (value: string, index: number) => {
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < otpLength - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all digits are filled
    if (newOtp.every((digit) => digit !== '') && value) {
      onVerify(newOtp.join(''));
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleResend = () => {
    if (timer === 0) {
      setTimer(resendTimer);
      setOtp(Array(otpLength).fill('')); // ✅ clear all inputs
      onResendCode();

      // ✅ ensure the cursor moves to the first input after clearing
      setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 100);
    }
  };


  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const isOtpComplete = otp.every((digit) => digit !== '');

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={onBack} style={styles.backButton}>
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

          {/* Title */}
          <Text style={styles.title}>{t('enter_verification_code')}</Text>


          {/* Email Info */}
          <View style={styles.emailContainer}>
            <Text style={styles.emailText}>
              {t('enter_6_digit_code')}{'\n'}
              <Text style={styles.email}>{email}</Text>{' '}
              <Text style={styles.editText}>{t('edit')}</Text>
            </Text>
          </View>

          {/* OTP Input */}
          <View style={styles.otpContainer}>
            {otp.map((digit, index) => (
              <TextInput
                key={index}
                ref={(ref) => (inputRefs.current[index] = ref)}
                style={[
                  styles.otpInput,
                  digit && styles.otpInputFilled,
                  index === otp.length - 1 && styles.lastOtpInput,
                ]}
                value={digit}
                onChangeText={(value) => handleOtpChange(value, index)}
                onKeyPress={(e) => handleKeyPress(e, index)}
                keyboardType="number-pad"
                maxLength={1}
                autoFocus={index === 0}
              />
            ))}
          </View>

          {/* Resend Timer */}
          <View style={styles.resendContainer}>
            <Text style={styles.resendText}>
              {timer > 0 ? t('resend_in', { time: formatTime(timer) }) : ''}
            </Text>
            <TouchableOpacity
              onPress={handleResend}
              disabled={timer > 0}
            >
              <Text
                style={[
                  styles.resendLink,
                  timer > 0 && styles.resendLinkDisabled
                ]}
              >
                {t('resend_code')}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Verify Button */}
          {/* <TouchableOpacity
            style={[
              styles.verifyButton,
              !isOtpComplete && styles.verifyButtonDisabled
            ]}
            onPress={() => onVerify(otp.join(''))}
            disabled={!isOtpComplete}
          >
            <Text style={styles.verifyButtonText}>Verify code</Text>
          </TouchableOpacity> */}

          <TouchableOpacity
            style={[
              styles.sendButton,
              {
                backgroundColor: isOtpComplete ? "#0080FF" : "#BDBFC1",
                borderColor: isOtpComplete ? "#0868cf" : "#7e7e7e",
              },
            ]}
            disabled={!isOtpComplete}
            onPress={() => onVerify(otp.join(''))}
          >
            <Text style={styles.sendButtonText}>{t('verify_code')}</Text>
          </TouchableOpacity>
        </View>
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
  lastOtpInput: {
    textAlignVertical: 'center', // ✅ vertical centering fix
    paddingVertical: 0,
    includeFontPadding: false,
  },

  logoSection: { alignItems: "center", marginTop: ScaleFont(10) },
  logoImage: { width: ScaleFont(110), height: ScaleFont(60), marginBottom: ScaleFont(15) },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  backarrowImage:
  {
    width: ScaleFont(20),
    height: ScaleFont(20),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 40,
  },
  backButton: {
    marginRight: 16,
  },
  backArrow: {
    fontSize: 24,
    color: '#007AFF',
  },
  sendButton: {
    width: "100%",
    paddingVertical: ScaleFont(16),
    borderRadius: ScaleFont(12),
    borderBottomWidth: ScaleFont(6),
    elevation: ScaleFont(3),
    alignItems: 'center',
    marginBottom: ScaleFont(40),
    marginTop: 'auto',
  },
  logo: {
    fontSize: 18,
    fontWeight: '600',
  },
  logoBlue: {
    color: '#007AFF',
  },
  sendButtonText: {
    color: '#fff',
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium
  },
  logoOrange: {
    color: '#FF9500',
  },
  title: {
    fontSize: ScaleFont(18),
    fontFamily: Fonts.PoppinsMedium,
    color: '#00366B',
    marginBottom: 16,
  },
  emailContainer: {
    marginBottom: 32,
  },
  emailText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsRegular,
    color: '#292F36',
    lineHeight: 20,
  },
  email: {
    color: '#000',
    fontWeight: '500',
  },
  editText: {
    color: '#0080FF',
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  otpInput: {
    width: 48,
    height: ScaleFont(55),
    borderWidth: 2,
    borderColor: '#E5E5E5',
    borderRadius: 14,
    textAlign: 'center',
    fontSize: 24,
    fontWeight: '600',
  },
  otpInputFilled: {
    // borderColor: '#007AFF',
    // backgroundColor: '#F0F8FF',
    color: "#00366B",
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(16)
  },
  resendContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 40,
  },
  resendText: {
    fontSize: ScaleFont(14),
    color: '#292F36',
    fontFamily: Fonts.PoppinsRegular
  },
  resendLink: {
    fontSize: ScaleFont(14),
    color: '#0080FF',
    fontFamily: Fonts.PoppinsRegular
  },
  resendLinkDisabled: {
    opacity: 0.5,
  },
  verifyButton: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 'auto',
    marginBottom: 40,
  },
  verifyButtonDisabled: {
    opacity: 0.5,
  },
  verifyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default OTPVerificationScreen;