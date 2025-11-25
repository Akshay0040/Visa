import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';

export type JourneyStage = 'applied' | 'draft' | 'history';
export type ApplicationStatus =
  | 'incomplete'
  | 'processing'
  | 'action_required'
  | 'visa_issued'
  | 'visa_rejected';

export type CTAType =
  | 'resume'
  | 'pay'
  | 'viewDetails'
  | 'proceed'
  | 'downloadVisa'
  | 'sendMail'
  | 'applyAgain'
  | 'contactSupport'
  | 'downloadReceipt';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';

export interface CTAConfig {
  id: string;
  label: string;
  variant: ButtonVariant;
  type: CTAType;
}

export interface Applicant {
  firstName: string;
  lastName: string;
}

export interface ApplicationCardData {
  id: string;
  destination: string;
  countryCode: string;
  visaType: string;
  stayInfo: string;
  entryInfo: string;
  validity: string;
  applicants?: Applicant[];
  applicantName?: string; // For History screen
  journeyStage: JourneyStage;
  status: ApplicationStatus;
  statusChipLabel: string;
  stepSummaryLabel?: string;
  stepsCompleted?: number;
  totalSteps?: number;
  progressLabelText: string;
  progressLabelPosition: 'start' | 'center' | 'end';
  leftDateLabel?: string;
  leftDateValue?: string;
  rightDateLabel?: string;
  rightDateValue?: string;
  highlightMessage?: string;
  messageVariant?: 'info' | 'warning' | 'danger' | 'success';
  infoSubtext?: string;
  ctas: CTAConfig[];
}

export const STATUS_COLOR_MAP: Record<ApplicationStatus, string> = {
  incomplete: '#E8B100',
  processing: '#E86C30',
  action_required: '#BB0F0C',
  visa_issued: '#07A654',
  visa_rejected: '#BB0F0C',
};

export const getStatusChipStyle = (status: ApplicationStatus) => {
  const statusStyleMap: Record<
    ApplicationStatus,
    { backgroundColor: string; color: string }
  > = {
    incomplete: { backgroundColor: '#FFECB0', color: '#B58A00' },
    action_required: { backgroundColor: '#F8E7E7', color: '#BB0F0C' },
    processing: { backgroundColor: '#FDF0EA', color: '#E86C30' },
    visa_issued: { backgroundColor: '#E6F6EE', color: '#07A654' },
    visa_rejected: { backgroundColor: '#F8E7E7', color: '#BB0F0C' },
  };
  return statusStyleMap[status];
};

interface ApplicationCardProps {
  application: ApplicationCardData;
  onCtaPress: (cta: CTAConfig, application: ApplicationCardData) => void;
  onDelete?: (application: ApplicationCardData) => void;
  getApplicantLabel?: (applicants: Applicant[]) => {
    name: string;
    more: string | null;
  };
}

const ApplicationCard: React.FC<ApplicationCardProps> = ({
  application,
  onCtaPress,
  onDelete,
  getApplicantLabel,
}) => {
  const gradient = ['#E9F2F6', '#FFFFFF'];
  const isDraft = application.journeyStage === 'draft';
  const viewDetailsCTA =
    application.ctas.find(cta => cta.type === 'viewDetails') ||
    application.ctas[0];
  const proceedCTA = application.ctas.find(cta => cta.type === 'proceed');
  const primaryCTA = application.ctas[0];
  const timelineStatusStyle = getStatusChipStyle(application.status);

  // Hide step summary for processing, visa_issued, visa_rejected
  const shouldShowStepSummary =
    application.status !== 'processing' &&
    application.status !== 'visa_issued' &&
    application.status !== 'visa_rejected';

  // Get applicant label
  const getLabel = () => {
    if (application.applicantName) {
      return application.applicantName;
    }
    if (application.applicants && getApplicantLabel) {
      const labelData = getApplicantLabel(application.applicants);
      return { ...labelData, singleName: labelData.name };
    }
    return null;
  };

  const applicantLabel = getLabel();

  const getProgressRatio = () => {
    if (!application.totalSteps) {
      return 0;
    }
    return Math.min(
      1,
      Math.max(0, (application.stepsCompleted || 0) / application.totalSteps),
    );
  };

  const renderApplicantChip = (
    label: string | { name: string; more: string | null; singleName: string },
  ) => {
    if (typeof label === 'string') {
      return (
        <View style={styles.applicantChip}>
          <Image
            source={require('../../assets/application_user.png')}
            style={styles.userImg}
          />
          <Text style={styles.applicantChipText}>{label}</Text>
        </View>
      );
    }

    return (
      <View style={styles.applicantChipContainer}>
        <View style={styles.applicantChip}>
          <Image
            source={require('../../assets/application_user.png')}
            style={styles.userImg}
          />
          <Text style={styles.applicantChipText}>{label.name}</Text>
        </View>
        {label.more && (
          <Text style={styles.applicantMoreText}>{label.more}</Text>
        )}
      </View>
    );
  };

  const renderMiniStepIndicator = () => {
    if (!shouldShowStepSummary || !application.totalSteps) {
      return null;
    }
    return (
      <View style={styles.miniStepsRow}>
        {Array.from({ length: application.totalSteps || 4 }).map((_, index) => {
          const isCompleted = index < (application.stepsCompleted || 0);
          return (
            <View
              key={`${application.id}-mini-step-${index}`}
              style={[
                styles.miniStepBar,
                isCompleted && styles.miniStepBarActive,
              ]}
            />
          );
        })}
      </View>
    );
  };

  const renderTimelineMeta = (
    label?: string,
    value?: string,
    align: 'left' | 'right' = 'left',
  ) => {
    // Show spacer if both label and value are missing
    if (!label && !value) {
      return <View style={styles.timelineSpacer} />;
    }
    // If only value exists (no label), use value as display text
    const displayLabel = label || '';
    const displayValue = value || '';
    const isAppliedOn = displayLabel?.includes('Applied on:');
    // If label is empty but value exists, show value directly without label
    const showLabelOnly = !label && value;

    return (
      <View
        style={[
          styles.timelineMetaBlock,
          align === 'right' && styles.timelineMetaRight,
        ]}
      >
        {displayLabel && !showLabelOnly && (
          <Text
            style={[styles.dateLabel, isAppliedOn && styles.dateLabelApplied]}
          >
            {displayLabel}
          </Text>
        )}
        {displayValue && (
          <Text
            style={[
              styles.dateValue,
              isAppliedOn && styles.dateValueApplied,
              showLabelOnly && !isAppliedOn && styles.dateLabel,
            ]}
          >
            {displayValue}
          </Text>
        )}
      </View>
    );
  };

  const renderSingleProgress = () => {
    // Progress fill should extend to where the marker is positioned
    let fillWidth = '0%';
    let markerLeft = '0%';

    if (application.progressLabelPosition === 'center') {
      fillWidth = '50%';
      markerLeft = '50%';
    } else if (application.progressLabelPosition === 'end') {
      fillWidth = '100%';
      markerLeft = '100%';
    } else {
      // start
      fillWidth = '0%';
      markerLeft = '0%';
    }

    // Get shadow color from status chip background color
    const shadowColor = timelineStatusStyle.backgroundColor;

    return (
      <View style={styles.singleProgress}>
        <View style={styles.singleProgressTrack} />
        <View
          style={[
            styles.singleProgressFill,
            {
              width: fillWidth as any,
              backgroundColor: STATUS_COLOR_MAP[application.status],
            },
          ]}
        />
        {/* Shadow layer behind marker */}
        <View
          style={[
            styles.singleProgressMarkerShadow,
            {
              left: markerLeft as any,
              backgroundColor: shadowColor,
            },
          ]}
        />
        <View
          style={[
            styles.singleProgressMarker,
            {
              left: markerLeft as any,
              backgroundColor: STATUS_COLOR_MAP[application.status],
              borderColor: STATUS_COLOR_MAP[application.status],
              shadowColor: shadowColor,
            },
          ]}
        >
          <Image
            source={require('../../assets/step_indicator.png')}
            style={styles.markerIcon}
          />
        </View>
      </View>
    );
  };

  return (
    <View key={application.id} style={styles.cardWrapper}>
      <LinearGradient colors={gradient} style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.headerContent}>
            <View style={styles.flagTitleRow}>
              <Image
                source={{
                  uri: `https://flagcdn.com/w80/${application.countryCode}.png`,
                }}
                style={styles.flagImage}
              />
              <Text style={styles.destinationText}>
                {application.destination}
              </Text>
              {isDraft && onDelete && (
                <>
                  <View style={{ flex: 1 }} />
                  <TouchableOpacity onPress={() => onDelete(application)}>
                    <Image
                      source={require('../../assets/trash.png')}
                      style={styles.deleteImg}
                    />
                  </TouchableOpacity>
                </>
              )}
            </View>
            <Text style={styles.visaMetaText}>
              {application.visaType} • {application.stayInfo} •{' '}
              {application.entryInfo}
            </Text>
            <Text style={styles.visaMetaText}>{application.validity}</Text>
          </View>
        </View>
        <View style={styles.cardDivider} />

        <View style={styles.applicantRow}>
          {applicantLabel && renderApplicantChip(applicantLabel)}
          {shouldShowStepSummary && application.stepSummaryLabel && (
            <View style={styles.stepSummaryBlock}>
              <Text style={styles.stepsLabel}>
                {application.stepSummaryLabel}
              </Text>
              {renderMiniStepIndicator()}
            </View>
          )}
        </View>

        {isDraft ? (
          <View style={styles.segmentFooterRow}>
            <View
              style={[
                styles.statusPill,
                { backgroundColor: timelineStatusStyle.backgroundColor },
              ]}
            >
              <Text
                style={[
                  styles.statusPillText,
                  { color: timelineStatusStyle.color },
                ]}
              >
                {application.statusChipLabel}
              </Text>
            </View>
            {application.rightDateValue && (
              <View style={styles.dateBlock}>
                <Text style={styles.dateLabel}>
                  {application.rightDateLabel}
                </Text>
                <Text style={styles.dateValue}>
                  {application.rightDateValue}
                </Text>
              </View>
            )}
          </View>
        ) : (
          <View style={styles.timelineMetaRow}>
            {application.progressLabelPosition === 'start' ? (
              <>
                <View
                  style={[
                    styles.statusPill,
                    { backgroundColor: timelineStatusStyle.backgroundColor },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusPillText,
                      { color: timelineStatusStyle.color },
                    ]}
                  >
                    {application.progressLabelText}
                  </Text>
                </View>
                <View style={styles.timelineSpacer} />
                {renderTimelineMeta(
                  application.rightDateLabel,
                  application.rightDateValue,
                  'right',
                )}
              </>
            ) : application.progressLabelPosition === 'end' ? (
              <>
                {renderTimelineMeta(
                  application.leftDateLabel,
                  application.leftDateValue,
                  'left',
                )}
                <View style={styles.timelineSpacer} />
                <View
                  style={[
                    styles.statusPill,
                    { backgroundColor: timelineStatusStyle.backgroundColor },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusPillText,
                      { color: timelineStatusStyle.color },
                    ]}
                  >
                    {application.progressLabelText}
                  </Text>
                </View>
              </>
            ) : (
              // center
              <>
                {renderTimelineMeta(
                  application.leftDateLabel,
                  application.leftDateValue,
                  'left',
                )}
                <View
                  style={[
                    styles.statusPill,
                    { backgroundColor: timelineStatusStyle.backgroundColor },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusPillText,
                      { color: timelineStatusStyle.color },
                    ]}
                  >
                    {application.progressLabelText}
                  </Text>
                </View>
                {renderTimelineMeta(
                  application.rightDateLabel,
                  application.rightDateValue,
                  'right',
                )}
              </>
            )}
          </View>
        )}

        {renderSingleProgress()}

        {isDraft && primaryCTA ? (
          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.primaryFlatButton}
            onPress={() => onCtaPress(primaryCTA, application)}
          >
            <Text style={styles.primaryFlatButtonText}>{primaryCTA.label}</Text>
          </TouchableOpacity>
        ) : (
          viewDetailsCTA && (
            <TouchableOpacity
              activeOpacity={0.85}
              style={styles.outlineButton}
              onPress={() => onCtaPress(viewDetailsCTA, application)}
            >
              <Text style={styles.outlineButtonText}>
                {viewDetailsCTA.label}
              </Text>
            </TouchableOpacity>
          )
        )}
      </LinearGradient>
      {!isDraft && application.status === 'action_required' && proceedCTA && (
        <View style={styles.actionFooter}>
          <View style={styles.actionMessage}>
            <Image
              source={require('../../assets/option_error.png')}
              style={styles.optionError}
            />
            <Text style={styles.actionMessageText}>
              {application.highlightMessage ||
                'Please complete the pending items.'}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.actionCTA}
            onPress={() => onCtaPress(proceedCTA, application)}
          >
            <Text style={styles.actionCTAText}>{proceedCTA.label}</Text>
          </TouchableOpacity>
        </View>
      )}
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
    paddingTop: ScaleFont(18),
    borderWidth: 2,
    borderColor: '#F2F2F8',
    zIndex: 1,
  },
  cardHeader: {
    paddingHorizontal: ScaleFont(18),
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(12),
  },
  headerContent: {
    flex: 1,
  },
  flagTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(10),
    marginBottom: ScaleFont(10),
  },
  flagImage: {
    width: ScaleFont(18),
    height: ScaleFont(18),
    borderRadius: ScaleFont(16),
  },
  destinationText: {
    fontSize: ScaleFont(16),
    fontFamily: Fonts.PoppinsMedium,
    color: '#00366B',
    lineHeight: ScaleFont(18),
  },
  visaMetaText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: '#00366B',
    lineHeight: ScaleFont(22),
  },
  deleteImg: {
    width: ScaleFont(16),
    height: ScaleFont(16),
    resizeMode: 'contain',
    textAlign: 'right',
  },
  cardDivider: {
    marginHorizontal: ScaleFont(18),
    height: 1,
    borderBottomWidth: 0.6,
    borderColor: '#E4E4F3',
    borderStyle: 'dashed',
    marginVertical: ScaleFont(14),
  },
  applicantRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: ScaleFont(15),
    paddingHorizontal: ScaleFont(18),
  },
  applicantChipContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(8),
  },
  applicantChip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: ScaleFont(6),
    paddingHorizontal: ScaleFont(8),
    paddingVertical: ScaleFont(6),
    borderRadius: ScaleFont(30),
    backgroundColor: '#E6F2FF',
  },
  userImg: {
    width: ScaleFont(13),
    height: ScaleFont(13),
    resizeMode: 'contain',
  },
  applicantChipText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: '#00366B',
    lineHeight: ScaleFont(14),
  },
  applicantMoreText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: '#00366B',
    lineHeight: ScaleFont(14),
  },
  stepSummaryBlock: {
    alignItems: 'flex-end',
  },
  stepsLabel: {
    fontFamily: Fonts.PoppinsRegular,
    color: '#00366B',
    fontSize: ScaleFont(10),
  },
  miniStepsRow: {
    flexDirection: 'row',
    gap: ScaleFont(4),
    marginTop: ScaleFont(6),
  },
  miniStepBar: {
    width: ScaleFont(15),
    height: ScaleFont(4),
    borderRadius: ScaleFont(2),
    backgroundColor: '#EAEAEB',
  },
  miniStepBarActive: {
    backgroundColor: '#00366B',
  },
  segmentFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: ScaleFont(12),
    paddingHorizontal: ScaleFont(18),
  },
  timelineMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: ScaleFont(12),
    paddingHorizontal: ScaleFont(18),
  },
  timelineMetaBlock: {
    flex: 1,
  },
  timelineSpacer: {
    flex: 1,
  },
  timelineMetaRight: {
    alignItems: 'flex-end',
  },
  statusPill: {
    paddingHorizontal: ScaleFont(12),
    paddingVertical: ScaleFont(4),
    borderRadius: ScaleFont(20),
  },
  statusPillText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(11),
  },
  dateBlock: {
    alignItems: 'flex-end',
  },
  dateLabel: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(10),
    color: '#07A654',
  },
  dateValue: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(10),
    color: '#07A654',
  },
  dateLabelApplied: {
    color: '#9D9FA3',
  },
  dateValueApplied: {
    color: '#9D9FA3',
  },
  singleProgress: {
    height: ScaleFont(6),
    marginBottom: ScaleFont(16),
    justifyContent: 'center',
    marginHorizontal: ScaleFont(18),
  },
  singleProgressTrack: {
    height: ScaleFont(6),
    backgroundColor: '#EAEAEB',
    borderRadius: ScaleFont(4),
  },
  singleProgressFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: ScaleFont(4),
  },
  singleProgressMarkerShadow: {
    position: 'absolute',
    width: ScaleFont(32),
    height: ScaleFont(32),
    borderRadius: ScaleFont(16), // 32/2
    // Center it exactly behind the marker
    top: -ScaleFont(10), // shadow extends more upward
    marginLeft: -ScaleFont(16), // half of 32
    zIndex: 0,
  },
  singleProgressMarker: {
    position: 'absolute',
    width: ScaleFont(24),
    height: ScaleFont(24),
    borderRadius: ScaleFont(12),
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    // Align center of marker with center of shadow
    top: -ScaleFont(6), // 24/2 = 12; shadow 32/2 = 16 → 16 - 12 = 4px diff → but visually, -6 works
    marginLeft: -ScaleFont(12), // half of 24
    zIndex: 1,
  },
  markerIcon: {
    width: ScaleFont(18),
    height: ScaleFont(18),
    resizeMode: 'contain',
  },
  outlineButton: {
    borderTopWidth: 1,
    borderColor: '#EAEAEB',
    paddingVertical: ScaleFont(14),
    alignItems: 'center',
    marginTop: ScaleFont(4),
    backgroundColor: '#E6F2FF4D',
  },
  outlineButtonText: {
    fontFamily: Fonts.PoppinsMedium,
    color: '#0087FA',
    fontSize: ScaleFont(12),
  },
  primaryFlatButton: {
    borderTopWidth: 1,
    borderColor: '#EAEAEB',
    paddingVertical: ScaleFont(14),
    alignItems: 'center',
    marginTop: ScaleFont(4),
    backgroundColor: '#E6F2FF4D',
  },
  primaryFlatButtonText: {
    fontFamily: Fonts.PoppinsMedium,
    color: '#0087FA',
    fontSize: ScaleFont(12),
  },
  actionFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8E7E7',
    borderBottomLeftRadius: ScaleFont(20),
    borderBottomRightRadius: ScaleFont(20),
    borderWidth: 1,
    borderTopWidth: 0,
    borderColor: '#F8E7E7',
    paddingTop: ScaleFont(22),
    paddingBottom: ScaleFont(8),
    paddingHorizontal: ScaleFont(16),
    marginTop: -ScaleFont(15),
    marginBottom: ScaleFont(18),
    gap: ScaleFont(25),
  },
  optionError: {
    width: ScaleFont(15),
    height: ScaleFont(15),
    resizeMode: 'contain'
  },
  actionMessage: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
    gap: ScaleFont(6),
  },
  actionMessageText: {
    fontFamily: Fonts.PoppinsRegular,
    color: '#BB0F0C',
    fontSize: ScaleFont(10),
  },
  actionCTA: {
    backgroundColor: '#0087FA',
    paddingHorizontal: ScaleFont(16),
    paddingVertical: ScaleFont(8),
    borderRadius: ScaleFont(6),
    borderStartEndRadius: ScaleFont(6),
    borderEndEndRadius: ScaleFont(6),
    borderBottomWidth: ScaleFont(3),
    borderBottomColor: '#0868cfff',
  },
  actionCTAText: {
    fontFamily: Fonts.PoppinsMedium,
    color: '#FFFFFF',
    fontSize: ScaleFont(10),
  },
});

export default ApplicationCard;
