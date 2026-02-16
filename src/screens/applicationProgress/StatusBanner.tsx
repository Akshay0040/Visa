import React from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import { Images } from '../../assets/images';
import { styles } from './styles';
import { t } from 'i18next';

export function StatusBanner({
  variant,
  title,
  subtitle,
  whyRejectedHeading = t('why_did_my_visa_got_rejected'),
  onTalkToAgent,
  onAskAI,
}: {
  variant: 'processing' | 'success' | 'action_required' | 'rejected';
  title: string;
  subtitle: string;
  whyRejectedHeading?: string;
  onTalkToAgent?: () => void;
  onAskAI?: () => void;
}) {
  const isProcessing = variant === 'processing';
  const isActionRequired = variant === 'action_required';
  const isRejected = variant === 'rejected';

  const bannerBg =
    isRejected
      ? styles.statusBannerRejected
      : isActionRequired
        ? styles.statusBannerActionRequired
        : isProcessing
          ? styles.statusBannerOrange
          : styles.statusBannerGreen;
  const iconCircleStyle =
    isRejected
      ? styles.statusBannerIconCircleRejected
      : isActionRequired
        ? styles.statusBannerIconCircleActionRequired
        : isProcessing
          ? styles.statusBannerIconCircleOrange
          : styles.statusBannerIconCircleGreen;
  const iconSource =
    isRejected
      ? Images.visaRejectedIcon
      : isActionRequired
        ? Images.actionRequiredIcon
        : isProcessing
          ? Images.visaInprogressIcon
          : Images.visaSuccessIcon;
  const titleStyle =
    isRejected
      ? styles.statusBannerTitleRejected
      : isActionRequired
        ? styles.statusBannerTitleActionRequired
        : isProcessing
          ? styles.statusBannerTitleOrange
          : styles.statusBannerTitleGreen;
  const subtitleStyle =
    isRejected
      ? styles.statusBannerSubtitleRejected
      : isActionRequired
        ? styles.statusBannerSubtitleActionRequired
        : isProcessing
          ? styles.statusBannerSubtitleOrange
          : styles.statusBannerSubtitleGreen;

  if (isRejected) {
    return (
      <View style={styles.rejectedBannerCard}>
        <View style={[styles.statusBanner, styles.statusBannerRejectedInCard]}>
          <View style={[styles.statusBannerIconCircle, iconCircleStyle]}>
            <Image source={iconSource} style={styles.statusBannerIcon} />
          </View>
          <View style={styles.statusBannerTextWrap}>
            <Text style={[styles.statusBannerTitle, titleStyle]}>{title}</Text>
            <Text style={[styles.statusBannerSubtitle, subtitleStyle]}>{subtitle}</Text>
          </View>
        </View>
        <View style={styles.rejectedBannerInnerCard}>
          <Text style={styles.rejectedBannerWhyHeading}>{whyRejectedHeading}</Text>
          <View style={styles.rejectedBannerButtonsRow}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={onTalkToAgent}
              style={styles.rejectedBannerActionButton}
            >
              <Image source={Images.callIcon} style={styles.rejectedBannerActionIcon} />
              <Text style={styles.rejectedBannerActionButtonText}>{t('talk_to_an_agent')}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={onAskAI}
              style={styles.rejectedBannerActionButton}
            >
              <Image source={Images.messageIcon} style={styles.rejectedBannerActionIcon} />
              <Text style={styles.rejectedBannerActionButtonText}>{t('ask_ai')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.statusBanner, bannerBg]}>
      <View style={[styles.statusBannerIconCircle, iconCircleStyle]}>
        <Image source={iconSource} style={styles.statusBannerIcon} />
      </View>
      <View style={styles.statusBannerTextWrap}>
        <Text style={[styles.statusBannerTitle, titleStyle]}>{title}</Text>
        <Text style={[styles.statusBannerSubtitle, subtitleStyle]}>{subtitle}</Text>
      </View>
    </View>
  );
}
