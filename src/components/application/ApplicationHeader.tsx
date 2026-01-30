import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Image,
  I18nManager,
} from 'react-native';
import { CircularProgress } from 'react-native-circular-progress';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import { useTranslation } from 'react-i18next';
import { Images } from '../../assets/images';

interface ApplicationHeaderProps {
  countryName: string;
  currentStep: number;
  totalSteps: number;
  stepTitle: string;
  progressPercentage: number;
  onBackPress: () => void;
  stepType?: 'binary' | 'incremental'; // Optional step type for additional styling
  completedFields?: number; // Optional completed fields count
  totalFields?: number; // Optional total fields count
  isSaving?: boolean; // Saving state
  isSaved?: boolean; // Saved state
  travelerName?: string; // Traveler name for Review passport details pill
}

const ApplicationHeader: React.FC<ApplicationHeaderProps> = ({
  countryName,
  currentStep,
  totalSteps,
  stepTitle,
  progressPercentage,
  onBackPress,
  isSaving = false,
  isSaved = false,
  travelerName,
}) => {
  const { t } = useTranslation();
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        {/* Back Button */}
        <TouchableOpacity onPress={onBackPress} activeOpacity={0.7}>
          <Image
            source={Images.backArrowBlackIcon}
            style={[styles.backArrow, I18nManager.isRTL && { transform: [{ scaleX: -1 }] },]}
          />
        </TouchableOpacity>

        {/* Application Title */}
        <Text style={styles.applicationTitle}>
          {countryName} {t('visa_application')}
        </Text>
      </View>

      {/* Step Indicator Row */}
      <View style={styles.stepRow}>
        {/* Step Indicator Circle with Progress */}
        <View style={styles.stepIndicatorContainer}>
          <CircularProgress
            size={ScaleFont(45)}
            width={ScaleFont(3)}
            fill={progressPercentage}
            tintColor="#0080FF"
            rotation={-90}
            lineCap="round"
          >
            {() => (
              <View style={[styles.stepTextContainer, I18nManager.isRTL && { transform: [{ scaleX: -1 }] },]}>
                <Text style={[styles.stepNumber, I18nManager.isRTL && { transform: [{ scaleX: -1 }] },]}>{currentStep}</Text>
                <Text style={[styles.stepCount, I18nManager.isRTL && { transform: [{ scaleX: -1 }] },]}>/</Text>
                <Text style={[styles.stepCount, I18nManager.isRTL && { transform: [{ scaleX: -1 }] },]}>{totalSteps}</Text>
              </View>
            )}
          </CircularProgress>
        </View>

        {/* Step Title and Progress Info */}
        <View style={styles.stepInfoContainer}>
          <Text style={styles.stepTitle}>{stepTitle==='Review passport details' ? 'Passsport details' : stepTitle}</Text>
          {stepTitle === 'Review passport details' && (
            <View style={[styles.travelerPill, I18nManager.isRTL && styles.travelerPillRTL]}>
              <Image
                source={Images.applicationUserIcon}
                style={[styles.travelerPillIcon, I18nManager.isRTL && styles.travelerPillIconRTL]}
                resizeMode="contain"
              />
              <Text style={styles.travelerPillText} numberOfLines={1}>
                {travelerName || '—'}
              </Text>
            </View>
          )}
          {/* Saving/Saved Status */}
          {(isSaving || isSaved) && (
            <View style={styles.statusContainer}>
              {isSaving && (
                <View style={styles.savingContainer}>
                  <Image
                    source={Images.syncIcon}
                    style={styles.saveIcon}
                  />
                  <Text style={styles.statusText}>{t('saving')}</Text>
                </View>
              )}
              {isSaved && !isSaving && (
                <View style={styles.savingContainer}>
                  <Image
                    source={Images.savedIcon}
                    style={styles.saveIcon}
                  />
                  <Text style={styles.savedText}>{t('saved')}</Text>
                </View>
              )}
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

export default ApplicationHeader;

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    paddingTop: Platform.OS === 'ios' ? ScaleFont(35) : ScaleFont(40),
    paddingHorizontal: ScaleFont(30),
    paddingBottom: ScaleFont(10),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: ScaleFont(15),
    marginTop:Platform.OS==="ios"?ScaleFont(15):0
  },
  backArrow: {
    width: ScaleFont(24),
    height: ScaleFont(24),
    resizeMode: 'contain',
    marginRight: ScaleFont(15),
  },
  applicationTitle: {
    fontSize: ScaleFont(16),
    fontFamily: Fonts.PoppinsMedium,
    color: '#000',
    flex: 1,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepIndicatorContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E6F2FF',
    borderRadius: ScaleFont(24), // Half of the CircularProgress size for perfect round shape
    padding: ScaleFont(2),
    width: ScaleFont(48),
    height: ScaleFont(48),
  },
  stepTextContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  stepNumber: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
    color: '#0080FF',
  },
  stepCount: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
    color: '#0080FF',
  },
  stepInfoContainer: {
    flex: 1,
    marginLeft: ScaleFont(16),
  },
  stepTitle: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: '#00366B',
  },
  statusContainer: {
    marginTop: ScaleFont(4),
  },
  savingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    fontSize: ScaleFont(10),
    fontFamily: Fonts.PoppinsRegular,
    color: '#292F36',
  },
  savedText: {
    fontSize: ScaleFont(10),
    fontFamily: Fonts.PoppinsRegular,
    color: '#07A654',
  },
  saveIcon: {
    width: ScaleFont(10),
    height: ScaleFont(10),
    resizeMode: 'contain',
    marginRight: ScaleFont(4),
  },
  travelerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#EBF2FC',
    borderRadius: ScaleFont(8),
    paddingVertical: ScaleFont(3),
    paddingHorizontal: ScaleFont(8),
  },
  travelerPillRTL: {
    flexDirection: 'row-reverse',
  },
  travelerPillIcon: {
    width: ScaleFont(13),
    height: ScaleFont(13),
    marginRight: ScaleFont(5),
  },
  travelerPillIconRTL: {
    marginRight: 0,
    marginLeft: ScaleFont(8),
  },
  travelerPillText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: '#00366B',
    maxWidth: ScaleFont(160),
    marginTop: ScaleFont(3),
  },
});
