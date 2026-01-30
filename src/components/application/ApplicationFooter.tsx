import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Image,
} from 'react-native';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import { useTranslation } from 'react-i18next';
import { Images } from '../../assets/images';

interface ApplicationFooterProps {
  onNextPress: () => void;
  isNextEnabled: boolean;
  nextButtonText?: string;
  isConfirmationChecked?: boolean;
  onConfirmationCheckChange?: (checked: boolean) => void;
  onSaveDraftPress?: () => void;
  onSkipForNowPress?: () => void;
  showNextButton?: boolean;
  showNextButtonOnly?: boolean;
}

const ApplicationFooter: React.FC<ApplicationFooterProps> = ({
  onNextPress,
  isNextEnabled,
  nextButtonText = 'Next',
  showNextButton = true,
  isConfirmationChecked: controlledChecked,
  onConfirmationCheckChange,
  onSaveDraftPress,
  onSkipForNowPress,
  showNextButtonOnly,
}) => {
  const { t } = useTranslation();
  const [internalChecked, setInternalChecked] = useState(false);
  const isChecked = controlledChecked !== undefined ? controlledChecked : internalChecked;
  const onToggle = () => {
    const next = !isChecked;
    if (onConfirmationCheckChange) onConfirmationCheckChange(next);
    else setInternalChecked(next);
  };

  return (
    <View style={styles.container}>
      {showNextButton ? (
        !showNextButtonOnly ? (
          <View style={styles.ifBranchContainer}>
            <View style={styles.buttonsRowDraft}>
              <TouchableOpacity
                style={styles.saveDraftButton}
                onPress={onSaveDraftPress ?? (() => {})}
                activeOpacity={0.8}
              >
                <Text style={styles.saveDraftButtonText}>{t('save_draft')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.nextButtonInRow,
                  isNextEnabled ? styles.nextButtonInRowEnabled : styles.nextButtonInRowDisabled,
                ]}
                onPress={onNextPress}
                disabled={!isNextEnabled}
                activeOpacity={isNextEnabled ? 0.8 : 1}
              >
                <Text
                  style={[
                    styles.nextButtonText,
                    isNextEnabled ? styles.nextButtonTextEnabled : styles.nextButtonTextDisabled,
                  ]}
                >
                  {nextButtonText}
                </Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={styles.skipForNowTouchable}
              onPress={onSkipForNowPress ?? (() => {})}
              activeOpacity={0.7}
            >
              <Text style={styles.skipForNowText}>{t('skip_for_now')}</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={[
              styles.nextButton,
              isNextEnabled ? styles.nextButtonEnabled : styles.nextButtonDisabled,
            ]}
            onPress={onNextPress}
            disabled={!isNextEnabled}
            activeOpacity={isNextEnabled ? 0.8 : 1}
          >
            <Text
              style={[
                styles.nextButtonText,
                isNextEnabled ? styles.nextButtonTextEnabled : styles.nextButtonTextDisabled,
              ]}
            >
              {nextButtonText}
            </Text>
          </TouchableOpacity>
        )
      ) : (
        <>
          {/* Confirmation checkbox + text */}
          <TouchableOpacity
            style={styles.checkboxRow}
            onPress={onToggle}
            activeOpacity={0.7}
          >
            <View style={[styles.checkbox, isChecked && styles.checkboxChecked]}>
              {isChecked && (
                <Image
                  source={Images.whiteCheckIcon}
                  style={styles.checkboxCheckIcon}
                  resizeMode="contain"
                />
              )}
            </View>
            <View style={styles.confirmationTextContainer}>
              <Text style={styles.confirmationLine}>
                {t('confirm_details_match_passport')}
              </Text>
            </View>
          </TouchableOpacity>

          {/* Save draft + Next buttons */}
          <View style={styles.buttonsRow}>
            <TouchableOpacity
              style={styles.saveDraftButton}
              onPress={onSaveDraftPress ?? (() => {})}
              activeOpacity={0.8}
            >
              <Text style={styles.saveDraftButtonText}>{t('save_draft')}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.nextButtonInRow,
                isChecked ? styles.nextButtonInRowEnabled : styles.nextButtonInRowDisabled,
              ]}
              onPress={onNextPress}
              disabled={!isChecked}
              activeOpacity={isNextEnabled ? 0.8 : 1}
            >
              <Text
                style={[
                  styles.nextButtonText,
                  isNextEnabled ? styles.nextButtonTextEnabled : styles.nextButtonTextDisabled,
                ]}
              >
                {nextButtonText}
              </Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </View>
  );
};

export default ApplicationFooter;

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: ScaleFont(30),
    // paddingBottom: Platform.OS === 'ios' ? ScaleFont(35) : ScaleFont(20),
  },
  nextButton: {
    width: '100%',
    height: ScaleFont(48),
    borderRadius: ScaleFont(10),
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Platform.OS === 'ios' ? ScaleFont(35) : ScaleFont(20),
  },
  nextButtonEnabled: {
    backgroundColor: '#0080FF',
    borderBottomWidth: ScaleFont(6),
    borderBottomColor: '#0868cfff',
  },
  nextButtonDisabled: {
    backgroundColor: '#BDBFC1',
    borderBottomWidth: ScaleFont(6),
    borderBottomColor: '#0000001c',
  },
  nextButtonText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
  },
  nextButtonTextEnabled: {
    color: '#FFFFFF',
  },
  nextButtonTextDisabled: {
    color: '#FFFFFF',
  },
  ifBranchContainer: {
    paddingTop: ScaleFont(16),
    paddingBottom: Platform.OS === 'ios' ? ScaleFont(35) : ScaleFont(20),
  },
  skipForNowTouchable: {
    alignSelf: 'center',
    marginTop: ScaleFont(14),
    paddingVertical: ScaleFont(6),
    paddingHorizontal: ScaleFont(8),
  },
  skipForNowText: {
    fontSize: ScaleFont(13),
    fontFamily: Fonts.PoppinsRegular,
    color: '#0080FF',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: ScaleFont(16),
    marginBottom: ScaleFont(16),
  },
  checkbox: {
    width: ScaleFont(22),
    height: ScaleFont(22),
    borderRadius: ScaleFont(5),
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: ScaleFont(12),
    marginTop: ScaleFont(2),
  },
  checkboxChecked: {
    backgroundColor: '#0080FF',
    borderColor: '#0080FF',
  },
  checkboxCheckIcon: {
    width: ScaleFont(14),
    height: ScaleFont(14),
  },
  confirmationTextContainer: {
    flex: 1,
  },
  confirmationLine: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: '#00366B',
  },
  buttonsRowDraft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  buttonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: Platform.OS === 'ios' ? ScaleFont(35) : ScaleFont(20),
  },
  saveDraftButton: {
    flex: 1,
    marginRight: ScaleFont(12),
    height: ScaleFont(48),
    borderRadius: ScaleFont(10),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderStartEndRadius: ScaleFont(10),
    borderEndEndRadius: ScaleFont(10),
    borderBottomWidth: ScaleFont(6),
    borderColor: '#0000001c'
  },
  saveDraftButtonText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: '#292F36',
  },
  nextButtonInRow: {
    flex: 1,
    height: ScaleFont(48),
    borderRadius: ScaleFont(10),
    alignItems: 'center',
    justifyContent: 'center',
    borderStartEndRadius: ScaleFont(10),
    borderEndEndRadius: ScaleFont(10),
    borderBottomWidth: ScaleFont(6),
    borderBottomColor: '#0868cfff',
  },
  nextButtonInRowEnabled: {
    backgroundColor: '#0080FF',
  },
  nextButtonInRowDisabled: {
    backgroundColor: '#BDBFC1',
    borderBottomColor: '#0000001c'
  },
});
