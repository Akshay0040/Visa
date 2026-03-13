import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Image,
  I18nManager,
} from 'react-native';
import { useNavigation, useRoute, RouteProp, CommonActions } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import { useTranslation } from 'react-i18next';
import { RootStackParamList } from '../../navigations/AppNavigator';
import { storeVerifiedRegistration, clearVerifiedRegistration } from '../../utils/registrationStorage';
import { saveLoginStatus, saveTempEmail, getAndClearTempEmail, saveTempPhone, getAndClearTempPhone } from '../../utils/loginStorage';
import { Images } from '../../assets/images';
import { AppColors } from '../../common/Colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { trackEvent } from '../../analytics/tracker';
import { EventConstants } from '../../common/EventsConstant';

type OTPVerificationScreenRouteProp = RouteProp<RootStackParamList, 'OTPVerificationScreen'>;
type OTPVerificationScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'OTPVerificationScreen'>;

interface OTPVerificationScreenProps {
  email?: string;
  onVerify?: (otp: string) => void;
  onResendCode?: () => void;
  onEditEmail?: () => void;
  onBack?: () => void;
  otpLength?: number;
  resendTimer?: number;
  isOtpError?: boolean;
}

const OTPVerificationScreen: React.FC<OTPVerificationScreenProps> = ({
  email: propEmail,
  onVerify: propOnVerify,
  onResendCode: propOnResendCode,
  onEditEmail: propOnEditEmail,
  onBack: propOnBack,
  otpLength = 6,
  resendTimer = 30,
  isOtpError: propIsOtpError = false,
}) => {
  // Get route params if used as a screen (hooks must be called unconditionally)
  const route = useRoute<OTPVerificationScreenRouteProp>();
  const navigation = useNavigation<OTPVerificationScreenNavigationProp>();
  
  // Get email and inputType from route params or props
  const email = (route?.params?.email) || propEmail || '';
  const inputType = (route?.params?.inputType) || (propEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(propEmail) ? 'email' : 'phone') || 'email';
  const fromLoginDetails = (route?.params?.fromLoginDetails) || false;
  const fromApplicationScreen = (route?.params?.fromApplicationScreen) || false;
  const fromLogin = (route?.params?.fromLogin) || false; // ✅ Check if this is a login flow
  const routeIsOtpError = (route?.params as any)?.isOtpError || false;
  
  const [otp, setOtp] = useState<string[]>(Array(otpLength).fill(''));
  const [timer, setTimer] = useState(resendTimer);
  const [isWrongOtp, setIsWrongOtp] = useState(false);
  const inputRefs = useRef<(TextInput | null)[]>([]);
  const hiddenInputRef = useRef<TextInput | null>(null);
  const { t } = useTranslation();

  // Sync error state with prop or route params
  useEffect(() => {
    setIsWrongOtp(propIsOtpError || routeIsOtpError);
  }, [propIsOtpError, routeIsOtpError]);

  // Handle OTP auto-fill from SMS/email
  useEffect(() => {
    // Focus hidden input for auto-fill on iOS
    if (Platform.OS === 'ios' && hiddenInputRef.current) {
      setTimeout(() => {
        hiddenInputRef.current?.focus();
      }, 100);
    }
  }, []);

  // Handle auto-fill from hidden input (iOS) or direct paste
  const handleAutoFill = (text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, otpLength).split('');
    if (digits.length === otpLength) {
      // Clear error state when auto-filling
      setIsWrongOtp(false);
      
      const newOtp = [...Array(otpLength).fill('')];
      digits.forEach((digit, index) => {
        newOtp[index] = digit;
        // Update each input field
        if (inputRefs.current[index]) {
          inputRefs.current[index]?.setNativeProps({ text: digit });
        }
      });
      setOtp(newOtp);
      
      // Blur hidden input and focus last input
      hiddenInputRef.current?.blur();
      if (inputRefs.current[otpLength - 1]) {
        setTimeout(() => {
          inputRefs.current[otpLength - 1]?.focus();
        }, 100);
      }
      
      // Auto verify when filled
      setTimeout(() => {
        if (propOnVerify) {
          propOnVerify(newOtp.join(''));
        }
      }, 200);
    }
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleOtpChange = (value: string, index: number) => {
    if (!/^\d*$/.test(value)) return;

    // Clear error state when user starts typing
    if (isWrongOtp) {
      setIsWrongOtp(false);
    }

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < otpLength - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all digits are filled
    if (newOtp.every((digit) => digit !== '') && value) {
      const otpCode = newOtp.join('');
      if (propOnVerify) {
        propOnVerify(otpCode);
      } else {
        console.log('OTP verified:', otpCode);
        // You can add navigation or callback here
      }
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
      setIsWrongOtp(false); // Clear error state
      if (propOnResendCode) {
        propOnResendCode();
      } else {
        console.log('Resend code requested');
      }

      // ✅ ensure the cursor moves to the first input after clearing
      setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 100);
    }
  };

  const handleBack = () => {
    if (propOnBack) {
      propOnBack();
    } else if (navigation) {
      navigation.goBack();
    }
  };

  const handleVerify = async (otpCode: string) => {
    if (propOnVerify) {
      propOnVerify(otpCode);
    } else {
      console.log('OTP verified:', otpCode);
      const params = {
        verification_status: 'success',
        attempts: 1,
        auth_method: 'email/phone',
        entry_method: 'visa_apply',
      };
      await trackEvent(EventConstants.VISA_AUTH_OTP_VERIFIED, params);
      
      // ✅ If we came from ApplicationScreen, check if we need the second verification
      if (fromApplicationScreen) {
        // Check if this is the first verification (from VerificationScreen) or second (from LoginDetails)
        const fromLoginDetails = (route?.params?.fromLoginDetails) || false;
        
        if (!fromLoginDetails) {
          // First verification: save temporarily and navigate to LoginDetails for the opposite input type
          if (inputType === 'email') {
            console.log('✅ Email OTP verified from ApplicationScreen, saving temporary email');
            try {
              // Save email temporarily so we can retrieve it when phone OTP is verified
              await saveTempEmail(email);
            } catch (error) {
              console.error('❌ Error saving temporary email:', error);
            }
            
            console.log('✅ Navigating to LoginDetails for mobile');
            // Navigate to LoginDetails with phone input type and fromApplicationScreen flag
            navigation.navigate('LoginDetails', {
              inputType: 'phone',
              fromApplicationScreen: true,
            });
          } else {
            // Phone OTP verified first, save it temporarily and navigate to LoginDetails for email
            console.log('✅ Phone OTP verified from ApplicationScreen, saving temporary phone');
            try {
              // Save phone temporarily so we can retrieve it when email OTP is verified
              await saveTempPhone(email); // email variable contains phone number in this case
            } catch (error) {
              console.error('❌ Error saving temporary phone:', error);
            }
            
            console.log('✅ Navigating to LoginDetails for email');
            // Navigate to LoginDetails with email input type and fromApplicationScreen flag
            navigation.navigate('LoginDetails', {
              inputType: 'email',
              fromApplicationScreen: true,
            });
          }
        } else {
          // Second verification: get the first verified value, save both, and navigate back to ApplicationScreen
          console.log('✅ Second OTP verified from ApplicationScreen, saving login status');
          try {
            let verifiedEmail: string | null = null;
            let verifiedPhone: string | null = null;
            
            if (inputType === 'email') {
              // Email is the second verification, get phone from temp storage
              verifiedEmail = email;
              verifiedPhone = await getAndClearTempPhone();
            } else {
              // Phone is the second verification, get email from temp storage
              verifiedPhone = email; // email variable contains phone number in this case
              verifiedEmail = await getAndClearTempEmail();
            }
            
            // Save login status with both email and phone
            await saveLoginStatus({
              email: verifiedEmail || undefined,
              phone: verifiedPhone || undefined,
              loginType: inputType, // Use the second verification type
              loggedInAt: Date.now(),
            });
            console.log('✅ Login status saved successfully with email and phone');
          } catch (error) {
            console.error('❌ Error saving login status:', error);
          }
          
          console.log('✅ Resetting stack and navigating to ApplicationScreen');
          // Reset navigation stack to remove login screens
          // Keep Dashboard in stack for back navigation, but show ApplicationScreen
          const params = {
            user_type: 'new/existing',
            auth_method: 'email/phone',
            entry_method: 'visa_apply',
          };
          await trackEvent(EventConstants.VISA_AUTH_SUCCESS, params);
          navigation.dispatch(
            CommonActions.reset({
              index: 1, // Show ApplicationScreen (index 1)
              routes: [
                { name: 'DashBoard' }, // Keep Dashboard in stack for back navigation
                { name: 'ApplicationScreen' },
              ],
            })
          );
        }
      }
      // ✅ If this is a login flow (from LoginMainScreen via AccountScreen), navigate to Dashboard
      else if (fromLogin) {
        console.log('✅ Login flow: OTP verified, saving login status');
        try {
          // Save login status
          await saveLoginStatus({
            email: inputType === 'email' ? email : undefined,
            phone: inputType === 'phone' ? email : undefined,
            loginType: inputType,
            loggedInAt: Date.now(),
          });
          console.log('✅ Login status saved successfully');
        } catch (error) {
          console.error('❌ Error saving login status:', error);
        }
        
        console.log('✅ Navigating to DashBoard');
        // Reset navigation stack to remove login screens and navigate to Dashboard
        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{ name: 'DashBoard' }],
          })
        );
      }
      // If we came from LoginDetails, it means we already completed email OTP
      // and now completed phone OTP, so reset stack and navigate to DashBoard
      else if (fromLoginDetails) {
        console.log('Both email and phone OTP verified, resetting stack and navigating to DashBoard');
        // Clear verified registration data since full registration is complete
        await clearVerifiedRegistration();
        // Reset navigation stack to remove login screens
        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{ name: 'DashBoard' }],
          })
        );
      } else {
        // ✅ Coming from LoginMainScreen (registration flow) - store verified email/phone for later use
        // This allows user to resume registration if they close the app
        await storeVerifiedRegistration(email, inputType);
        console.log('✅ Stored verified registration data:', email);
        
        // Navigate to LoginDetails with the opposite input type
        // If user logged in with email, show phone input in LoginDetails
        // If user logged in with phone, show email input in LoginDetails
        const nextInputType = inputType === 'email' ? 'phone' : 'email';
        navigation.navigate('LoginDetails', { inputType: nextInputType });
      }
    }
  };

  const handleEditEmail = () => {
    if (propOnEditEmail) {
      propOnEditEmail();
    } else if (navigation) {
      navigation.goBack();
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
          {/* Hidden input for iOS auto-fill */}
          <TextInput
            ref={(ref) => { hiddenInputRef.current = ref; }}
            style={{ position: 'absolute', opacity: 0, width: 0, height: 0 }}
            value=""
            onChangeText={handleAutoFill}
            keyboardType="number-pad"
            textContentType="oneTimeCode"
            autoComplete="sms-otp"
          />

          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={handleBack} style={styles.backButton}>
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
              {t('enter_6_digit_code')}
            </Text>
            <View style={styles.emailRow}>
              <Text style={styles.email}>{email}</Text>
              <TouchableOpacity onPress={handleEditEmail}>
                <Text style={styles.editText}> {t('edit')}</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* OTP Input */}
          <View style={styles.otpContainer}>
            {otp.map((digit, index) => (
              <TextInput
                key={index}
                ref={(ref) => { inputRefs.current[index] = ref; }}
                style={[
                  styles.otpInput,
                  digit && styles.otpInputFilled,
                  index === otp.length - 1 && styles.lastOtpInput,
                  isWrongOtp && styles.otpInputError,
                ]}
                value={digit}
                onChangeText={(value) => handleOtpChange(value, index)}
                onKeyPress={(e) => handleKeyPress(e, index)}
                keyboardType="number-pad"
                maxLength={1}
                autoFocus={index === 0}
                textContentType={index === 0 && Platform.OS === 'ios' ? 'oneTimeCode' : 'none'}
                autoComplete={index === 0 && Platform.OS === 'android' ? 'sms-otp' : 'off'}
              />
            ))}
          </View>

          {/* Error Message */}
          {isWrongOtp && (
            <Text style={styles.errorText}>
              Entered wrong OTP, Please retry.
            </Text>
          )}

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
                backgroundColor: isOtpComplete ? AppColors.blue_015 : AppColors.blue_012,
                borderColor: isOtpComplete ? AppColors.blue_023 : AppColors.black_016,
              },
            ]}
            disabled={!isOtpComplete}
            onPress={() => handleVerify(otp.join(''))}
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
    backgroundColor: AppColors.white,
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
    marginBottom: ScaleFont(20),
  },
  backButton: {
    marginRight: 16,
  },
  backArrow: {
    fontSize: 24,
    color: AppColors.blue_031,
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
    color: AppColors.blue_031,
  },
  sendButtonText: {
    color: AppColors.white,
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium
  },
  logoOrange: {
    color: AppColors.orange_006,
  },
  title: {
    fontSize: ScaleFont(18),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.blue_003,
    marginBottom: 16,
  },
  emailContainer: {
    marginBottom: ScaleFont(32),
    paddingBottom: ScaleFont(10),
  },
  emailText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.black_012,
    lineHeight: 20,
    marginBottom: ScaleFont(8),
  },
  emailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  email: {
    color: AppColors.black,
    fontWeight: '500',
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsRegular,
  },
  editText: {
    color: AppColors.blue_015,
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
    borderColor: AppColors.white_016,
    borderRadius: 14,
    textAlign: 'center',
    fontSize: 24,
    fontWeight: '600',
  },
  otpInputFilled: {
    color: AppColors.blue_003,
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(16)
  },
  otpInputError: {
    borderColor: AppColors.red_002,
  },
  errorText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.red_002,
    marginTop: ScaleFont(8),
    marginBottom: ScaleFont(16),
    textAlign: 'center',
  },
  resendContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 40,
  },
  resendText: {
    fontSize: ScaleFont(14),
    color: AppColors.black_012,
    fontFamily: Fonts.PoppinsRegular
  },
  resendLink: {
    fontSize: ScaleFont(14),
    color: AppColors.blue_015,
    fontFamily: Fonts.PoppinsRegular
  },
  resendLinkDisabled: {
    opacity: 0.5,
  },
  verifyButton: {
    backgroundColor: AppColors.blue_031,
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
    color: AppColors.white,
    fontSize: 16,
    fontWeight: '600',
  },
});

export default OTPVerificationScreen;