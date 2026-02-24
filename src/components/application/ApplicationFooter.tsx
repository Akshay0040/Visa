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
import { AppColors } from '../../common/Colors';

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
    backgroundColor: AppColors.white,
    paddingHorizontal: ScaleFont(30),
  },
  insuranceContainer: {
    borderTopWidth: 1,
    borderTopColor: AppColors.blue_002,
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
    backgroundColor: AppColors.white,
    borderWidth: 1,
    borderColor: AppColors.blue_012,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: ScaleFont(16),
    borderBottomWidth: ScaleFont(4),
    borderBottomColor: AppColors.blue_012,
  },
  insuranceSecondaryText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(14),
    color: AppColors.blue_003,
  },
  insurancePrimaryButton: {
    flex: 1,
    height: ScaleFont(50),
    borderRadius: ScaleFont(10),
    backgroundColor: AppColors.blue_001,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: ScaleFont(16),
    borderBottomWidth: ScaleFont(4),
    borderBottomColor: AppColors.black_055,
  },
  insurancePrimaryButtonDisabled: {
    backgroundColor: AppColors.blue_012,
    borderBottomColor: AppColors.black_001,
  },
  insurancePrimaryText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(14),
    color: AppColors.white,
  },
  insuranceBottomLink: {
    paddingVertical: ScaleFont(4),
    paddingHorizontal: ScaleFont(8),
  },
  insuranceBottomLinkText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(14),
    color: AppColors.blue_001,
    textAlign: 'center',
  },
  topBanner: {
    width: '100%',
    backgroundColor: AppColors.yellow_004,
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
    color: AppColors.yellow_003,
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
    backgroundColor: AppColors.blue_015,
    borderBottomWidth: ScaleFont(6),
    borderBottomColor: AppColors.blue_010,
  },
  nextButtonDisabled: {
    backgroundColor: AppColors.blue_012,
    borderBottomWidth: ScaleFont(6),
    borderBottomColor: AppColors.black_001,
  },
  nextButtonText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
  },
  nextButtonTextEnabled: {
    color: AppColors.white,
  },
  nextButtonTextDisabled: {
    color: AppColors.white,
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
    color: AppColors.blue_015,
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
    borderColor: AppColors.white_008,
    backgroundColor: AppColors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: ScaleFont(12),
    marginTop: ScaleFont(2),
  },
  checkboxChecked: {
    backgroundColor: AppColors.blue_015,
    borderColor: AppColors.blue_015,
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
    color: AppColors.blue_003,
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
    backgroundColor: AppColors.white,
    borderWidth: 1,
    borderStartEndRadius: ScaleFont(10),
    borderEndEndRadius: ScaleFont(10),
    borderBottomWidth: ScaleFont(6),
    borderColor: AppColors.black_001,
  },
  saveDraftButtonText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.black_012,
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
    borderBottomColor: AppColors.blue_010,
  },
  nextButtonInRowEnabled: {
    backgroundColor: AppColors.blue_015,
  },
  nextButtonInRowDisabled: {
    backgroundColor: AppColors.blue_012,
    borderBottomColor: AppColors.black_001,
  },
});
