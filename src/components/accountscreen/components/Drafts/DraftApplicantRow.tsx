import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, I18nManager } from 'react-native';
import { ScaleFont } from '../../../../common/ScaleFonts';
import { Fonts } from '../../../../common/Fonts';
import { Images } from '../../../../assets/images';
import type { DraftApplicant } from './types';

type Props = {
  applicant: DraftApplicant;
  onPress?: () => void;
};

const DraftApplicantRow: React.FC<Props> = ({ applicant, onPress }) => {
  const isFullyCompleted = applicant?.completedSteps >= applicant?.totalSteps;

  const progressText = useMemo(() => {
    return `${applicant?.completedSteps}/${applicant?.totalSteps} steps completed`;
  }, [applicant.completedSteps, applicant.totalSteps]);

  const bars = useMemo(() => {
    const total = Math.max(1, applicant?.totalSteps || 0);
    const completed = Math.max(0, Math.min(applicant?.completedSteps || 0, total));
    return { total, completed };
  }, [applicant?.completedSteps, applicant?.totalSteps]);

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={styles.row}
    >
      <View style={styles.left}>
        <View style={styles.avatar}>
          <Image source={Images.userIcon} style={styles.userIcon} />
        </View>

        <View style={styles.textBlock}>
          <Text style={styles.name}>{applicant?.name || ''}</Text>
          <View style={styles.progressWrap}>
            <Text
              style={[
                styles.progressText,
                isFullyCompleted && styles.progressTextCompleted,
              ]}
            >
              {progressText || ''}
            </Text>
            <View style={styles.barsRow}>
              {Array.from({ length: bars.total }).map((_, idx) => {
                const filled = idx < bars.completed;
                return (
                  <View
                    // eslint-disable-next-line react/no-array-index-key
                    key={idx}
                    style={[
                      styles.bar,
                      filled ? styles.barFilled : styles.barEmpty,
                      isFullyCompleted && filled && styles.barFilledCompleted,
                    ]}
                  />
                );
              })}
            </View>
          </View>
        </View>
      </View>

      <Image
        source={Images.rightChevronIcon}
        style={[
          styles.rowChevron,
          I18nManager.isRTL && { transform: [{ scaleX: -1 }] },
        ]}
      />
    </TouchableOpacity>
  );
};

export default DraftApplicantRow;

const styles = StyleSheet.create({
  row: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: ScaleFont(10),
    borderRadius: ScaleFont(10),
    backgroundColor: 'rgba(0,0,0,0.02)',
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(8),
    flex: 1,
    paddingRight: ScaleFont(10),
  },
  avatar: {
    backgroundColor: '#FFFFFF',
    borderWidth: ScaleFont(1.5),
    borderColor: '#F2F2F8',
    padding: ScaleFont(10),
    borderRadius: ScaleFont(100),
    alignItems: 'center',
    justifyContent: 'center',
  },
  userIcon: {
    width: ScaleFont(24),
    height: ScaleFont(24),
    resizeMode: 'contain',
    tintColor: '#00366B',
  },
  textBlock: {
    flex: 1,
    justifyContent: 'center',
    gap: ScaleFont(2),
  },
  name: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: '#00366B',
    textAlign: 'left',
  },
  progressWrap: {
    gap: ScaleFont(4),
  },
  progressText: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(10),
    color: '#00366B',
    textAlign: 'left',
  },
  progressTextCompleted: {
    color: '#07A654',
  },
  barsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(3),
  },
  bar: {
    width: ScaleFont(14),
    height: ScaleFont(3),
    borderRadius: ScaleFont(50),
  },
  barFilled: {
    backgroundColor: '#00366B',
  },
  barFilledCompleted: {
    backgroundColor: '#07A654',
  },
  barEmpty: {
    backgroundColor: '#EAEAEB',
  },
  rowChevron: {
    width: ScaleFont(10),
    height: ScaleFont(10),
    resizeMode: 'contain',
    tintColor: '#00366B',
  },
});

