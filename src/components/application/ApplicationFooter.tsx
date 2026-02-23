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
import { SafeAreaView } from 'react-native-safe-area-context';

interface ApplicationFooterProps {
  onNextPress: () => void;
  isNextEnabled: boolean;
  nextButtonText?: string;
  topBannerText?: string;
  variant?: 'default' | 'insurance';
  secondaryButtonText?: string;
  onSecondaryPress?: () => void;
  bottomLinkText?: string;
  onBottomLinkPress?: () => void;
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
  topBannerText,
  variant = 'default',
  secondaryButtonText,
  onSecondaryPress,
  bottomLinkText,
  onBottomLinkPress,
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

  if (variant === 'insurance') {
    const insuranceBannerText =
      topBannerText ??
      t('bought_by_number_people_in_the_last_month', {
        number: '9,38,175+',
      });
    return (
      <SafeAreaView
        style={[styles.container, styles.insuranceContainer]}
        edges={['bottom']}
      >
        <View style={styles.insuranceInner}>
          {!!insuranceBannerText && (
            <View style={styles.topBanner}>
              <Text style={styles.topBannerText}>{insuranceBannerText}</Text>
            </View>
          )}

          <View style={styles.insuranceButtonsRow}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={onSecondaryPress ?? onNextPress}
              style={styles.insuranceSecondaryButton}
            >
              <Text style={styles.insuranceSecondaryText}>
                {secondaryButtonText ?? t('add_later')}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={isNextEnabled ? 0.85 : 1}
              onPress={onNextPress}
              disabled={!isNextEnabled}
              style={[
                styles.insurancePrimaryButton,
                !isNextEnabled && styles.insurancePrimaryButtonDisabled,
              ]}
            >
              <Text style={styles.insurancePrimaryText}>{nextButtonText}</Text>
            </TouchableOpacity>
          </View>
        </View>
        {/* TODO: This ui needs to be implemented later according to the condition*/}
        {/* <TouchableOpacity
          activeOpacity={0.85}
          onPress={onBottomLinkPress ?? onNextPress}
          style={styles.insuranceBottomLink}
        >
          <Text style={styles.insuranceBottomLinkText}>
            {bottomLinkText ??
              t('i_already_have_an_insurance')}
          </Text>
        </TouchableOpacity> */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={onBottomLinkPress ?? onNextPress}
          style={styles.insuranceBottomLink}
        >
          <Text style={styles.insuranceBottomLinkText}>
              {t('continue_without_insurance')}
          </Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']} >
      {!!topBannerText && (
        <View style={styles.topBanner}>
          <Text style={styles.topBannerText}>{topBannerText}</Text>
        </View>
      )}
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
    </SafeAreaView>
  );
};

export default ApplicationFooter;

const styles = StyleSheet.create({
  container: {
    paddingTop: ScaleFont(10),
    paddingBottom: Platform.OS === 'android' ? ScaleFont(10) : 0,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: ScaleFont(30),
  },
  insuranceContainer: {
    borderTopWidth: 1,
    borderTopColor: '#E6F2FF',
    paddingBottom: ScaleFont(20),
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: ScaleFont(14),
  },
  insuranceInner: {
    width: '100%',
    gap: ScaleFont(10),
  },
  insuranceButtonsRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(14),
  },
  insuranceSecondaryButton: {
    flex: 1,
    height: ScaleFont(50),
    borderRadius: ScaleFont(10),
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#BDBFC1',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: ScaleFont(16),
    borderBottomWidth: ScaleFont(4),
    borderBottomColor: '#BDBFC1',
  },
  insuranceSecondaryText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(14),
    color: '#00366B',
  },
  insurancePrimaryButton: {
    flex: 1,
    height: ScaleFont(50),
    borderRadius: ScaleFont(10),
    backgroundColor: '#0087FA',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: ScaleFont(16),
    borderBottomWidth: ScaleFont(4),
    borderBottomColor: 'rgba(0,0,0,0.25)',
  },
  insurancePrimaryButtonDisabled: {
    backgroundColor: '#BDBFC1',
    borderBottomColor: '#0000001c',
  },
  insurancePrimaryText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(14),
    color: '#FFFFFF',
  },
  insuranceBottomLink: {
    paddingVertical: ScaleFont(4),
    paddingHorizontal: ScaleFont(8),
  },
  insuranceBottomLinkText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(14),
    color: '#0087FA',
    textAlign: 'center',
  },
  topBanner: {
    width: '100%',
    backgroundColor: '#FFF9E6',
    borderRadius: ScaleFont(6),
    paddingHorizontal: ScaleFont(10),
    paddingVertical: ScaleFont(6),
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: ScaleFont(10),
  },
  topBannerText: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(10),
    color: '#E8B100',
    textAlign: 'center',
  },
  nextButton: {
    width: '100%',
    height: ScaleFont(48),
    borderRadius: ScaleFont(10),
    alignItems: 'center',
    justifyContent: 'center',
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
  },
  skipForNowTouchable: {
    alignSelf: 'center',
    marginTop: ScaleFont(14),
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
    marginBottom: ScaleFont(14),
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
