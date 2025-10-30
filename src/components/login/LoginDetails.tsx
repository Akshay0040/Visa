import React, { useState } from 'react';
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


interface EmailInputScreenProps {
  onSendCode: (email: string) => void;
  onBack?: () => void;
}

const LoginDetails: React.FC<EmailInputScreenProps> = ({
  onSendCode,
  onBack
}) => {
  const [email, setEmail] = useState('');
  const { t } = useTranslation();

  const handleSendCode = () => {
    if (email.trim()) {
      onSendCode(email.trim());
    }
  };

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
          <Text style={styles.title}>{t('whats_your_phone_or_email')}</Text>

          {/* Input */}
          <TextInput
            style={styles.input}
            placeholder="Harsh@gmail.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          {/* Info Text */}
          <Text style={styles.infoText}>
             {t('verification_helper')}
          </Text>

          <TouchableOpacity
            style={[
              styles.sendButton,
              {
                backgroundColor: email.trim() ? "#0080FF" : "#BDBFC1",
                borderColor: email.trim() ? "#0868cf" : "#7e7e7e",
              },
            ]}
            disabled={!email.trim()}
            onPress={async () => {

            }}
          >
            <Text style={styles.sendButtonText}>{t('send_code')}</Text>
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
  logoContainer: {
    alignItems: 'center',
  },
  logoText: {
    fontSize: 36,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    // marginTop: 20,
    marginBottom: 40,
  },
  logoSection: { alignItems: "center", marginTop: ScaleFont(10) },
  logoImage: { width: ScaleFont(110), height: ScaleFont(60), marginBottom: ScaleFont(15) },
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
  logo: {
    fontSize: 18,
    fontWeight: '600',
  },
  logoBlue: {
    color: '#007AFF',
  },
  logoOrange: {
    color: '#FF9500',
  },
  title: {
    fontSize: ScaleFont(18),
    fontFamily: Fonts.PoppinsMedium,
    color: '#00366B',
    marginBottom: 24,
    lineHeight: 32,
  },
  input: {
    borderWidth: 2,
    borderColor: '#F2F2F8',
    borderRadius: ScaleFont(14),
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    marginBottom: 12,
    color: "#00366B"
  },
  infoText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: '#292F36',
    lineHeight: 20,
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
  sendButtonDisabled: {
    opacity: 0.5,
  },
  sendButtonText: {
    color: '#fff',
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium
  },
});

export default LoginDetails;