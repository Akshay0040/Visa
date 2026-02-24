import React from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { ScaleFont } from '../../common/ScaleFonts';
import type { TimelineStep } from './types';
import { getTimelineColors } from './utils';
import { InfoBannerBlue } from './InfoBannerBlue';
import { styles } from './styles';
import { t } from 'i18next';
import { AppColors } from '../../common/Colors';

export function TrackingDetailsBottomSheet({
  visible,
  onClose,
  steps,
  infoTitle,
  infoSubtitle,
  ctaLabel = t('got_it'),
  onPressCTA,
}: {
  visible: boolean;
  onClose: () => void;
  steps: TimelineStep[];
  infoTitle?: string;
  infoSubtitle?: string;
  ctaLabel?: string;
  onPressCTA?: () => void;
}) {
  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onClose}>
      <View style={styles.modalRoot}>
        <Pressable style={styles.modalBackdrop} onPress={onClose} />
        <View style={styles.modalStack}>
          <View style={styles.modalCloseCircle}>
            <TouchableOpacity activeOpacity={0.8} onPress={onClose} style={styles.modalCloseButton}>
              <Icon name="close" size={ScaleFont(16)} color={AppColors.blue_003} />
            </TouchableOpacity>
          </View>

          <View style={styles.sheet}>
            <View style={styles.sheetContent}>
              <Text style={styles.sheetTitle}>{t('tracking_details')}</Text>
              <View style={styles.sheetTimeline}>
                <View style={styles.sheetLine} />
                <ScrollView contentContainerStyle={styles.sheetSteps}>
                  {steps.map(step => {
                    const c = getTimelineColors(step);
                    return (
                      <View key={step.id} style={styles.sheetStepRow}>
                        <View
                          style={[
                            styles.sheetStepIcon,
                            { borderColor: c.borderColor, backgroundColor: c.bgColor },
                          ]}
                        >
                          <Image
                            source={c.icon}
                            style={{ width: c.iconSize, height: c.iconSize, resizeMode: 'contain' }}
                          />
                        </View>
                        <View style={styles.sheetStepTextWrap}>
                          <Text style={[styles.sheetStepTitle, { color: c.titleColor }]}>
                            {step.title}
                          </Text>
                          {!!step.date && (
                            <Text style={[styles.sheetStepDate, { color: c.dateColor }]}>
                              {step.date}
                            </Text>
                          )}
                        </View>
                      </View>
                    );
                  })}
                </ScrollView>
              </View>
              <InfoBannerBlue title={infoTitle} subtitle={infoSubtitle} />
            </View>

            <View style={styles.sheetFooter}>
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={onPressCTA ?? onClose}
                style={styles.primaryButton}
              >
                <Text style={styles.primaryButtonText}>{ctaLabel}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}
