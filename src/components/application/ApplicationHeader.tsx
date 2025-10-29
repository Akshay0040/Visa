import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Image,
} from 'react-native';
import { CircularProgress } from 'react-native-circular-progress';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';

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
}

const ApplicationHeader: React.FC<ApplicationHeaderProps> = ({
  countryName,
  currentStep,
  totalSteps,
  stepTitle,
  progressPercentage,
  onBackPress,
  stepType = 'binary',
  completedFields,
  totalFields,
  isSaving = false,
  isSaved = false,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        {/* Back Button */}
        <TouchableOpacity onPress={onBackPress} activeOpacity={0.7}>
          <Image
            source={require('../../assets/back_arrow_black.png')}
            style={styles.backArrow}
          />
        </TouchableOpacity>

        {/* Application Title */}
        <Text style={styles.applicationTitle}>
          Application for {countryName} visa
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
              <View style={styles.stepTextContainer}>
                <Text style={styles.stepNumber}>{currentStep}</Text>
                <Text style={styles.stepCount}>/{totalSteps}</Text>
              </View>
            )}
          </CircularProgress>
        </View>

        {/* Step Title and Progress Info */}
        <View style={styles.stepInfoContainer}>
          <Text style={styles.stepTitle}>{stepTitle}</Text>
          {stepType === 'incremental' &&
            completedFields !== undefined &&
            totalFields !== undefined && (
              <Text style={styles.progressText}>
                {completedFields}/{totalFields} fields completed
              </Text>
            )}
          {/* Saving/Saved Status */}
          {(isSaving || isSaved) && (
            <View style={styles.statusContainer}>
              {isSaving && (
                <View style={styles.savingContainer}>
                  <Image
                    source={require('../../assets/sync.png')}
                    style={styles.saveIcon}
                  />
                  <Text style={styles.statusText}>Saving</Text>
                </View>
              )}
              {isSaved && !isSaving && (
                <View style={styles.savingContainer}>
                  <Image
                    source={require('../../assets/saved.png')}
                    style={styles.saveIcon}
                  />
                  <Text style={styles.savedText}>Saved</Text>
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
  },
  backArrow: {
    width: ScaleFont(24),
    height: ScaleFont(24),
    resizeMode: 'contain',
    marginRight: ScaleFont(10),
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
    fontSize: ScaleFont(18),
    fontFamily: Fonts.PoppinsMedium,
    color: '#00366B',
  },
  progressText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: '#666666',
    marginTop: ScaleFont(2),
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
});
