import React from 'react';
import { View, StyleSheet } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { ScaleFont } from '../../common/ScaleFonts';
import { AppColors } from '../../common/Colors';

const ApplicationCardSkeleton: React.FC = () => {
  return (
    <View style={styles.cardWrapper}>
      <View style={styles.card}>
        <SkeletonPlaceholder
          borderRadius={20}
          backgroundColor={AppColors.blue_047}
          highlightColor={AppColors.blue_048}
          speed={1200}
        >
          {/* Header */}
          <View style={styles.headerGradient}>
            <View style={styles.cardHeader}>
              <View style={styles.flagTitleRow}>
                <View style={styles.flagImage} />
                <View style={styles.destinationText} />
                <View style={styles.deleteIcon} />
              </View>
            </View>
          </View>

          {/* Card Body */}
          <View style={styles.cardBody}>
            <View style={styles.cardHeader}>
              <View style={styles.visaMetaRow}>
                <View style={styles.visaMetaText1} />
                <View style={styles.visaMetaText2} />
              </View>
            </View>
            <View style={styles.cardDivider} />

            {/* Applicant Row */}
            <View style={styles.applicantRow}>
              <View style={styles.applicantChip}>
                <View style={styles.userIcon} />
                <View style={styles.applicantName} />
              </View>
              <View style={styles.stepSummary}>
                <View style={styles.stepsLabel} />
                <View style={styles.miniStepsRow}>
                  <View style={styles.miniStepBar} />
                  <View style={styles.miniStepBar} />
                  <View style={styles.miniStepBar} />
                  <View style={styles.miniStepBar} />
                </View>
              </View>
            </View>

            {/* Timeline Meta Row */}
            <View style={styles.timelineMetaRow}>
              <View style={styles.statusPillWrapper}>
                <View style={styles.statusPill} />
              </View>
              <View style={styles.timelineSpacer} />
              <View style={styles.dateBlock}>
                <View style={styles.dateLabel} />
                <View style={styles.dateValue} />
              </View>
            </View>

            {/* Progress Bar */}
            <View style={styles.progressContainer}>
              <View style={styles.progressTrack} />
              <View style={styles.progressFill} />
              <View style={styles.progressMarker} />
            </View>

            {/* Button */}
            <View style={styles.button} />
          </View>
        </SkeletonPlaceholder>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  cardWrapper: {
    marginBottom: ScaleFont(20),
    paddingHorizontal: ScaleFont(28),
  },
  card: {
    borderRadius: ScaleFont(20),
    borderWidth: 2,
    borderColor: AppColors.blue_007,
    backgroundColor: AppColors.white,
    overflow: 'hidden',
  },
  headerGradient: {
    borderTopLeftRadius: ScaleFont(20),
    borderTopRightRadius: ScaleFont(20),
    backgroundColor: AppColors.blue_006,
    paddingBottom: ScaleFont(5),
  },
  cardHeader: {
    paddingHorizontal: ScaleFont(18),
    paddingTop: ScaleFont(18),
    flexDirection: 'row',
    alignItems: 'center',
  },
  flagTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(10),
    flex: 1,
  },
  flagImage: {
    width: ScaleFont(18),
    height: ScaleFont(18),
    borderRadius: ScaleFont(16),
  },
  destinationText: {
    flex: 1,
    height: ScaleFont(16),
    borderRadius: ScaleFont(4),
  },
  deleteIcon: {
    width: ScaleFont(16),
    height: ScaleFont(16),
    borderRadius: ScaleFont(4),
  },
  cardBody: {
    backgroundColor: AppColors.white,
    paddingHorizontal: ScaleFont(18),
  },
  visaMetaRow: {
    gap: ScaleFont(4),
  },
  visaMetaText1: {
    width: '80%',
    height: ScaleFont(12),
    borderRadius: ScaleFont(4),
    marginBottom: ScaleFont(4),
  },
  visaMetaText2: {
    width: '60%',
    height: ScaleFont(12),
    borderRadius: ScaleFont(4),
  },
  cardDivider: {
    marginVertical: ScaleFont(14),
    height: 1,
  },
  applicantRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: ScaleFont(15),
  },
  applicantChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(6),
  },
  userIcon: {
    width: ScaleFont(13),
    height: ScaleFont(13),
    borderRadius: ScaleFont(6),
  },
  applicantName: {
    width: ScaleFont(80),
    height: ScaleFont(12),
    borderRadius: ScaleFont(6),
  },
  stepSummary: {
    alignItems: 'flex-end',
  },
  stepsLabel: {
    width: ScaleFont(100),
    height: ScaleFont(10),
    borderRadius: ScaleFont(4),
    marginBottom: ScaleFont(6),
  },
  miniStepsRow: {
    flexDirection: 'row',
    gap: ScaleFont(4),
  },
  miniStepBar: {
    width: ScaleFont(15),
    height: ScaleFont(4),
    borderRadius: ScaleFont(2),
  },
  timelineMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: ScaleFont(12),
  },
  statusPillWrapper: {
    alignSelf: 'flex-start',
  },
  statusPill: {
    width: ScaleFont(80),
    height: ScaleFont(24),
    borderRadius: ScaleFont(20),
  },
  timelineSpacer: {
    flex: 1,
  },
  dateBlock: {
    alignItems: 'flex-end',
    gap: ScaleFont(2),
  },
  dateLabel: {
    width: ScaleFont(70),
    height: ScaleFont(10),
    borderRadius: ScaleFont(4),
  },
  dateValue: {
    width: ScaleFont(90),
    height: ScaleFont(10),
    borderRadius: ScaleFont(4),
  },
  progressContainer: {
    height: ScaleFont(6),
    marginBottom: ScaleFont(16),
    justifyContent: 'center',
    position: 'relative',
  },
  progressTrack: {
    height: ScaleFont(6),
    borderRadius: ScaleFont(4),
    width: '100%',
  },
  progressFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: '50%',
    borderRadius: ScaleFont(4),
  },
  progressMarker: {
    position: 'absolute',
    width: ScaleFont(24),
    height: ScaleFont(24),
    borderRadius: ScaleFont(12),
    left: '50%',
    marginLeft: -ScaleFont(12),
    top: -ScaleFont(9),
  },
  button: {
    width: '100%',
    height: ScaleFont(48),
    borderRadius: ScaleFont(10),
    marginTop: ScaleFont(4),
  },
});

export default ApplicationCardSkeleton;

