import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet as VS_StyleSheet,
  SafeAreaView,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Dimensions,
  Image,
} from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { ScaleFont } from '../../common/ScaleFonts';
import { useTranslation } from 'react-i18next';
import { Fonts } from '../../common/Fonts';


const { width: vWidth, height: vHeight } = Dimensions.get('window');
// const ScaleFont = (size: number) => (vWidth / 375) * size;
// const ScaleFont = (size: number) => (vHeight / 812) * size;

interface VerificationHeaderProps {
  onBack?: () => void;
}

const VerificationHeader: React.FC<VerificationHeaderProps> = ({ onBack }) => {
  const navigation = useNavigation();
  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  return (
    <View style={vStyles.header}>
      <TouchableOpacity style={vStyles.backButton} onPress={handleBack}>
        {/* <Text style={vStyles.backArrow}>←</Text> */}
        <Image
          source={require("../../assets/back_arrow_black.png")}
          style={vStyles.backarrowImage}
          resizeMode="contain"
        />
      </TouchableOpacity>

      <View style={vStyles.logoSection}>
        <Image
          source={require("../../assets/logo.png")}
          style={vStyles.logoImage}
          resizeMode="contain"
        />
      </View>
    </View>
  );
};

interface InfoBoxConfig {
  icon?: string | number | React.ReactNode;
  iconType?: 'emoji' | 'image' | 'asset' | 'text';
  title: string;
  description: string;
}

type VerificationScreenRouteProp = RouteProp<{
  VerificationScreen: {
    mode?: 'registration' | 'login';
    inputType?: 'phone' | 'email' | 'phoneOrEmail';
    defaultValue?: string;
    infoBox?: InfoBoxConfig;
  };
}, 'VerificationScreen'>;

interface VerificationScreenProps {
  infoBox?: InfoBoxConfig;
  inputType?: 'phone' | 'email' | 'phoneOrEmail';
  defaultValue?: string;
  onSendCode?: (value: string, inputType: 'phone' | 'email') => void;
  onBack?: () => void;
  mode?: 'registration' | 'login';
}

export const VerificationScreen: React.FC<VerificationScreenProps> = ({
  infoBox: propInfoBox,
  inputType: propInputType,
  defaultValue: propDefaultValue,
  onSendCode: propOnSendCode,
  onBack: propOnBack,
  mode: propMode,
}) => {
  const route = useRoute<VerificationScreenRouteProp>();
  const navigation = useNavigation<StackNavigationProp<any>>();
  const { t } = useTranslation();
  // Get values from route params or props (route params take precedence)
  const mode = route?.params?.mode || propMode || 'registration';
  const routeInputType = route?.params?.inputType;
  const routeDefaultValue = route?.params?.defaultValue;
  const routeInfoBox = route?.params?.infoBox;

  const inputType = routeInputType || propInputType || (mode === 'registration' ? 'phone' : 'phoneOrEmail');
  const defaultValue = routeDefaultValue || propDefaultValue || '';

  // Default info boxes for each mode
  const defaultRegistrationInfoBox: InfoBoxConfig = {
    icon: require('../../assets/happy_emoji.png'),
    iconType: 'asset',
    title: t('registration_title'),
    description: t('registration_description'),
  };

  const defaultLoginInfoBox: InfoBoxConfig = {
    icon: require('../../assets/save_emoji.png'),
    iconType: 'asset',
    title: t('login_title'),
    description: t('login_description'),
  };

  const infoBox = routeInfoBox || propInfoBox || (mode === 'registration' ? defaultRegistrationInfoBox : defaultLoginInfoBox);

  const [value, setValue] = useState(defaultValue);
  const [selectedInputType, setSelectedInputType] = useState<'phone' | 'email'>(
    inputType === 'phone' ? 'phone' : inputType === 'email' ? 'email' : 'email'
  );

  const isPhoneOrEmail = inputType === 'phoneOrEmail';
  const isEmail = inputType === 'email' || (isPhoneOrEmail && selectedInputType === 'email');
  const isPhone = inputType === 'phone' || (isPhoneOrEmail && selectedInputType === 'phone');



  const label = isPhoneOrEmail
    ? t('label_phone_or_email')
    : isEmail
      ? t('label_email')
      : t('label_phone');


  const placeholder = isEmail ? 'Harsh@gmail.com' : '9325451346';
  const keyboardType = isEmail ? 'email-address' : 'phone-pad';

  const handleSendCode = () => {
    if (!value.trim()) {
      return;
    }

    if (propOnSendCode) {
      propOnSendCode(value, selectedInputType);
    } else {
      // Navigate to OTP screen
      navigation.navigate('OTPVerificationScreen', {
        email: value,
        inputType: selectedInputType,
      });
    }
  };

  const renderInfoIcon = () => {
    if (!infoBox.icon) return null;

    if (infoBox.iconType === 'emoji' && typeof infoBox.icon === 'string') {
      return <Text style={vStyles.infoIcon}>{infoBox.icon}</Text>;
    } else if (infoBox.iconType === 'image' && typeof infoBox.icon === 'string') {
      return <Image source={{ uri: infoBox.icon }} style={vStyles.infoIconImage} />;
    } else if (infoBox.iconType === 'asset' && typeof infoBox.icon === 'number') {
      return <Image source={infoBox.icon} style={vStyles.infoIconImage} />;
    } else if (React.isValidElement(infoBox.icon)) {
      return infoBox.icon;
    } else {
      return <Text style={vStyles.infoIcon}>{infoBox.icon}</Text>;
    }
  };


  return (
    <SafeAreaView style={vStyles.container}>
      <StatusBar barStyle="dark-content" />
      <VerificationHeader onBack={propOnBack} />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={vStyles.flex}>
        <ScrollView
          contentContainerStyle={vStyles.scrollContent}
          showsVerticalScrollIndicator={false}>

          {/* Info Box */}
          <View style={vStyles.infoBox}>
            {renderInfoIcon()}
            <View style={vStyles.infoTextContainer}>
              <Text style={vStyles.infoTitle}>{infoBox.title}</Text>
              <Text style={vStyles.infoDescription}>{infoBox.description}</Text>
            </View>
          </View>

          {/* Form Section */}
          <View style={vStyles.formSection}>
            <Text style={vStyles.label}>{label}</Text>

            {/* Phone or Email Toggle (for phoneOrEmail mode) */}
            {isPhoneOrEmail && (
              <View style={vStyles.toggleContainer}>
                <TouchableOpacity
                  style={[
                    vStyles.toggleButton,
                    selectedInputType === 'phone' && vStyles.toggleButtonActive,
                  ]}
                  onPress={() => {
                    setSelectedInputType('phone');
                    setValue('');
                  }}>
                  <Text
                    style={[
                      vStyles.toggleButtonText,
                      selectedInputType === 'phone' && vStyles.toggleButtonTextActive,
                    ]}>
                    Phone
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    vStyles.toggleButton,
                    selectedInputType === 'email' && vStyles.toggleButtonActive,
                  ]}
                  onPress={() => {
                    setSelectedInputType('email');
                    setValue('');
                  }}>
                  <Text
                    style={[
                      vStyles.toggleButtonText,
                      selectedInputType === 'email' && vStyles.toggleButtonTextActive,
                    ]}>
                    Email
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {isPhone ? (
              <>
                {!isPhoneOrEmail && (
                  <Text style={vStyles.description}>
                    {t('enter_mobile_desc')}
                  </Text>
                )}
                <View style={vStyles.phoneInputContainer}>
                  <View style={vStyles.countryCodeContainer}>
                    <Text style={vStyles.flag}>🇮🇳</Text>
                    <Text style={vStyles.countryCode}>+91</Text>
                  </View>
                  <TextInput
                    style={vStyles.phoneInput}
                    value={value}
                    onChangeText={setValue}
                    placeholder={placeholder}
                    placeholderTextColor="#A0AEC0"
                    keyboardType="phone-pad"
                    maxLength={10}
                  />
                </View>
              </>
            ) : (
              <TextInput
                style={vStyles.input}
                value={value}
                onChangeText={setValue}
                placeholder={placeholder}
                placeholderTextColor="#A0AEC0"
                keyboardType={keyboardType}
                autoCapitalize="none"
              />
            )}

            <Text style={vStyles.hint}>
              {t('verification_hint')}
            </Text>
          </View>


          <TouchableOpacity
            style={[
              vStyles.sendButton,
              {
                backgroundColor: value ? "#0080FF" : "#BDBFC1",
                borderColor: value ? "#0868cf" : "#7e7e7e",
              },
            ]}
            disabled={!value}
            onPress={handleSendCode}
          >
            <Text style={vStyles.sendButtonText}>{t('send_code')}</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const vStyles = VS_StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: ScaleFont(20),
    paddingBottom: ScaleFont(30),
  },
  logoSection: {
    flex: 1,

  },
  sendButton: {
    width: "100%",
    paddingVertical: ScaleFont(16),
    borderRadius: ScaleFont(12),
    borderBottomWidth: ScaleFont(6),
    elevation: ScaleFont(3),
    alignItems: 'center',
    marginTop: ScaleFont(32),
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  sendButtonText: {
    color: '#fff',
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium
  },
  logoImage: {
    width: ScaleFont(110),
    height: ScaleFont(60),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: ScaleFont(20),
    paddingVertical: ScaleFont(16),
    backgroundColor: '#F8FAFC',
    borderBottomColor: '#E2E8F0',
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
  logo: {
    fontSize: ScaleFont(20),
    fontWeight: '600',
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
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#E8F4FF',
    borderRadius: ScaleFont(12),
    padding: ScaleFont(16),
    marginTop: ScaleFont(24),
    marginBottom: ScaleFont(16),
    alignItems: 'flex-start',
  },
  infoIcon: {
    fontSize: ScaleFont(32),
    marginRight: ScaleFont(12),
    lineHeight: ScaleFont(36),
  },
  infoIconImage: {
    width: ScaleFont(32),
    height: ScaleFont(32),
    marginRight: ScaleFont(12),
    resizeMode: 'contain',
  },
  infoTextContainer: {
    flex: 1,
  },
  infoTitle: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: '#0A2E52',
    marginBottom: ScaleFont(4),
  },
  infoDescription: {
    fontSize: ScaleFont(12),
    color: '#4A5568',
    fontFamily: Fonts.PoppinsRegular,
    lineHeight: ScaleFont(18),
  },
  formSection: {
    marginTop: ScaleFont(8),
  },
  label: {
    fontSize: ScaleFont(18),
    fontFamily: Fonts.PoppinsMedium,
    color: '#0A2E52',
    marginBottom: ScaleFont(8),
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#F7FAFC',
    borderRadius: ScaleFont(8),
    padding: ScaleFont(4),
    marginBottom: ScaleFont(16),
  },
  toggleButton: {
    flex: 1,
    paddingVertical: ScaleFont(10),
    paddingHorizontal: ScaleFont(16),
    borderRadius: ScaleFont(6),
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleButtonActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  toggleButtonText: {
    fontSize: ScaleFont(14),
    fontWeight: '500',
    color: '#718096',
  },
  toggleButtonTextActive: {
    color: '#0A2E52',
    fontWeight: '600',
  },
  description: {
    fontSize: ScaleFont(12),
    color: '#292F36',
    lineHeight: ScaleFont(18),
    marginBottom: ScaleFont(16),
    fontFamily: Fonts.PoppinsRegular,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: ScaleFont(8),
    paddingHorizontal: ScaleFont(16),
    paddingVertical: ScaleFont(14),
    fontSize: ScaleFont(15),
    color: '#0A2E52',
  },
  phoneInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: ScaleFont(16),
    overflow: 'hidden',
  },
  countryCodeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: ScaleFont(12),
    paddingVertical: ScaleFont(5),
    borderRightColor: '#E2E8F0',
  },
  flag: {
    fontSize: ScaleFont(20),
    marginRight: ScaleFont(6),
  },
  countryCode: {
    fontSize: ScaleFont(15),
    fontFamily:Fonts.PoppinsMedium,
    color: '#0A2E52',
  },
  phoneInput: {
    flex: 1,
    paddingVertical: ScaleFont(14),
    fontSize: ScaleFont(15),
    color: '#0A2E52',
    fontFamily:Fonts.PoppinsMedium,
    
  },
  hint: {
    fontSize: ScaleFont(12),
    color: '#292F36',
    fontFamily: Fonts.PoppinsRegular,
    marginTop: ScaleFont(12),
    lineHeight: ScaleFont(16),
  },
  button: {
    backgroundColor: '#0066FF',
    borderRadius: ScaleFont(8),
    paddingVertical: ScaleFont(16),
    alignItems: 'center',
    marginTop: ScaleFont(32),
    shadowColor: '#0066FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: {
    backgroundColor: '#CBD5E0',
    shadowOpacity: 0,
    elevation: 0,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: ScaleFont(16),
    fontWeight: '600',
  },
});
