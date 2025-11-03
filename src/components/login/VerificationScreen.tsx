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
} from 'react-native';

const { width: vWidth, height: vHeight } = Dimensions.get('window');
const vScale = (size: number) => (vWidth / 375) * size;
const vVerticalScale = (size: number) => (vHeight / 812) * size;

const VerificationHeader = () => (
  <View style={vStyles.header}>
    <TouchableOpacity style={vStyles.backButton}>
      <Text style={vStyles.backArrow}>←</Text>
    </TouchableOpacity>
    <Text style={vStyles.logo}>
      <Text style={vStyles.logoBlue}>musa</Text>
      <Text style={vStyles.logoOrange}>fir</Text>
      <Text style={vStyles.logoDomain}>.com</Text>
    </Text>
  </View>
);

interface InfoBoxConfig {
  icon: string;
  title: string;
  description: string;
}

interface VerificationScreenProps {
  infoBox: InfoBoxConfig;
  inputType: 'phone' | 'email';
  defaultValue?: string;
  onSendCode?: (value: string) => void;
}

export const VerificationScreen: React.FC<VerificationScreenProps> = ({
  infoBox="",
  inputType,
  defaultValue = '',
  onSendCode,
}) => {
  const [value, setValue] = useState(defaultValue);

  const isEmail = inputType === 'email';
  const label = isEmail 
    ? "What's your phone number or email?" 
    : 'Phone number';
  const placeholder = isEmail ? 'Harsh@gmail.com' : '9325451346';
  const keyboardType = isEmail ? 'email-address' : 'phone-pad';

  const handleSendCode = () => {
    if (onSendCode) {
      onSendCode(value);
    } else {
      console.log('Send code for:', value);
    }
  };

  return (
    <SafeAreaView style={vStyles.container}>
      <StatusBar barStyle="dark-content" />
      <VerificationHeader />
      
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={vStyles.flex}>
        <ScrollView
          contentContainerStyle={vStyles.scrollContent}
          showsVerticalScrollIndicator={false}>
          
          {/* Info Box */}
          <View style={vStyles.infoBox}>
            <Text style={vStyles.infoIcon}>{infoBox.icon}</Text>
            <View style={vStyles.infoTextContainer}>
              <Text style={vStyles.infoTitle}>{infoBox.title}</Text>
              <Text style={vStyles.infoDescription}>{infoBox.description}</Text>
            </View>
          </View>

          {/* Form Section */}
          <View style={vStyles.formSection}>
            <Text style={vStyles.label}>{label}</Text>
            
            {inputType === 'phone' ? (
              <>
                <Text style={vStyles.description}>
                  Enter your mobile number to receive updates, sign in and recover your account easily.
                </Text>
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
              We'll send you a 6-digit verification code to continue
            </Text>
          </View>

          <TouchableOpacity style={vStyles.button} onPress={handleSendCode}>
            <Text style={vStyles.buttonText}>Send code</Text>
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
    paddingHorizontal: vScale(20),
    paddingBottom: vVerticalScale(30),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: vScale(20),
    paddingVertical: vVerticalScale(16),
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  backButton: {
    width: vScale(40),
    height: vScale(40),
    justifyContent: 'center',
    alignItems: 'center',
  },
  backArrow: {
    fontSize: vScale(24),
    color: '#0A2E52',
  },
  logo: {
    fontSize: vScale(20),
    fontWeight: '600',
    marginLeft: vScale(8),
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
    borderRadius: vScale(12),
    padding: vScale(16),
    marginTop: vVerticalScale(20),
    marginBottom: vVerticalScale(10),
  },
  infoIcon: {
    fontSize: vScale(32),
    marginRight: vScale(12),
  },
  infoTextContainer: {
    flex: 1,
  },
  infoTitle: {
    fontSize: vScale(16),
    fontWeight: '600',
    color: '#0A2E52',
    marginBottom: vVerticalScale(4),
  },
  infoDescription: {
    fontSize: vScale(13),
    color: '#4A5568',
    lineHeight: vScale(18),
  },
  formSection: {
    marginTop: vVerticalScale(24),
  },
  label: {
    fontSize: vScale(16),
    fontWeight: '600',
    color: '#0A2E52',
    marginBottom: vVerticalScale(8),
  },
  description: {
    fontSize: vScale(13),
    color: '#4A5568',
    lineHeight: vScale(18),
    marginBottom: vVerticalScale(16),
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: vScale(8),
    paddingHorizontal: vScale(16),
    paddingVertical: vVerticalScale(14),
    fontSize: vScale(15),
    color: '#0A2E52',
  },
  phoneInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: vScale(8),
    overflow: 'hidden',
  },
  countryCodeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: vScale(12),
    paddingVertical: vVerticalScale(14),
    borderRightWidth: 1,
    borderRightColor: '#E2E8F0',
  },
  flag: {
    fontSize: vScale(20),
    marginRight: vScale(6),
  },
  countryCode: {
    fontSize: vScale(15),
    color: '#0A2E52',
    fontWeight: '500',
  },
  phoneInput: {
    flex: 1,
    paddingHorizontal: vScale(12),
    paddingVertical: vVerticalScale(14),
    fontSize: vScale(15),
    color: '#0A2E52',
  },
  hint: {
    fontSize: vScale(12),
    color: '#718096',
    marginTop: vVerticalScale(12),
    lineHeight: vScale(16),
  },
  button: {
    backgroundColor: '#0066FF',
    borderRadius: vScale(8),
    paddingVertical: vVerticalScale(16),
    alignItems: 'center',
    marginTop: vVerticalScale(32),
    shadowColor: '#0066FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: vScale(16),
    fontWeight: '600',
  },
});
