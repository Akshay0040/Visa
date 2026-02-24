import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import ApplicationCardSkeleton from '../skeletons/ApplicationCardSkeleton';
import { Images } from '../../assets/images';
import { AppColors } from '../../common/Colors';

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
  incomplete: AppColors.yellow_003,
  processing: AppColors.orange_002,
  action_required: AppColors.red_002,
  visa_issued: AppColors.green_002,
  visa_rejected: AppColors.red_002,
};

export const getStatusChipStyle = (status: ApplicationStatus) => {
  const statusStyleMap: Record<
    ApplicationStatus,
    { backgroundColor: string; color: string }
  > = {
    incomplete: { backgroundColor: AppColors.yellow_001, color: AppColors.yellow_002 },
    action_required: { backgroundColor: AppColors.red_001, color: AppColors.red_002 },
    processing: { backgroundColor: AppColors.orange_001, color: AppColors.orange_002 },
    visa_issued: { backgroundColor: AppColors.green_001, color: AppColors.green_002 },
    visa_rejected: { backgroundColor: AppColors.red_001, color: AppColors.red_002 },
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
  loading?: boolean;
}

const ApplicationCard: React.FC<ApplicationCardProps> = ({
  application,
  onCtaPress,
  onDelete,
  getApplicantLabel,
  loading = false,
}) => {
  if (loading) {
    return <ApplicationCardSkeleton />;
  }
  const gradient = [AppColors.blue_006, AppColors.white];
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

  const renderApplicantChip = (
    label: string | { name: string; more: string | null; singleName: string },
  ) => {
    if (typeof label === 'string') {
      return (
        <View style={styles.applicantChip}>
          <Image
            source={Images.applicationUserIcon}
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
            source={Images.applicationUserIcon}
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

  const renderVShape = (backgroundColor: string, position: 'start' | 'center' | 'end') => {
    const vShapeWidth = ScaleFont(24);
    const vShapeHeight = ScaleFont(8);
    const vDipDepth = ScaleFont(10);
    const overlapHeight = ScaleFont(8); // Overlap to eliminate gap - matches marginTop
    const cornerRadius = ScaleFont(2); // Radius for rounded edges
    
    // Create V-shape path (pointing downward like speech bubble tail)
    // Start well above (negative) to overlap with pill bottom
    const leftX = 0;
    const rightX = vShapeWidth;
    const topY = -overlapHeight; // Start above to overlap with pill bottom
    const bottomY = topY + vShapeHeight;
    const dipCenterX = vShapeWidth / 2; // V-dip always centered in the shape
    const dipBottomY = bottomY + vDipDepth;
    const curveControlOffset = vShapeWidth / 3;
    
    // Add rounded corners to the top edges
    const path = `
      M${leftX + cornerRadius},${topY}
      L${rightX - cornerRadius},${topY}
      Q${rightX},${topY} ${rightX},${topY + cornerRadius}
      L${rightX},${bottomY - cornerRadius}
      Q${rightX},${bottomY} ${rightX - cornerRadius},${bottomY}
      Q${dipCenterX + curveControlOffset},${bottomY} ${dipCenterX},${dipBottomY}
      Q${dipCenterX - curveControlOffset},${bottomY} ${leftX + cornerRadius},${bottomY}
      Q${leftX},${bottomY} ${leftX},${bottomY - cornerRadius}
      L${leftX},${topY + cornerRadius}
      Q${leftX},${topY} ${leftX + cornerRadius},${topY}
      Z
    `;
    
    return (
      <View style={[
        styles.vShapeContainer,
        position === 'start' && styles.vShapeStart,
        position === 'center' && styles.vShapeCenter,
        position === 'end' && styles.vShapeEnd,
      ]}>
        <Svg height={vShapeHeight + vDipDepth + overlapHeight} width={vShapeWidth}>
          <Path d={path} fill={backgroundColor} />
        </Svg>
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
    let markerLeft: any = '0%';
    let markerMarginLeft = -ScaleFont(12); // Default: center the marker
    const markerHalfWidth = ScaleFont(12); // half of 24px marker

    if (application.progressLabelPosition === 'center') {
      fillWidth = '50%';
      markerLeft = '50%';
      markerMarginLeft = -ScaleFont(12); // Center marker at 50%
    } else if (application.progressLabelPosition === 'end') {
      fillWidth = '100%';
      markerLeft = undefined; // Use right instead
      markerMarginLeft = 0; // No margin when using right
    } else {
      // start
      fillWidth = '0%';
      markerLeft = 0; // Start at left edge
      markerMarginLeft = 0; // No margin, left edge aligns with progress start
    }

    // Get shadow color from status chip background color
    const shadowColor = timelineStatusStyle.backgroundColor;
    // Shadow should always be centered behind the marker
    let shadowLeft: any;
    let shadowMarginLeft = -ScaleFont(16); // half of 32px shadow to center it

    if (application.progressLabelPosition === 'center') {
      shadowLeft = '50%';
      shadowMarginLeft = -ScaleFont(16);
    } else if (application.progressLabelPosition === 'end') {
      // Marker is at right: 0, so its center is 12px from right
      // Shadow center should be at same position: 12px from right
      shadowLeft = undefined; // Use right instead
      shadowMarginLeft = 0; // Will use right positioning
    } else {
      // start - Marker is at left: 0, so its center is 12px from left
      // Shadow center should be at same position: 12px from left
      shadowLeft = ScaleFont(12);
      shadowMarginLeft = -ScaleFont(16);
    }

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
              ...(shadowLeft !== undefined 
                ? { left: shadowLeft, marginLeft: shadowMarginLeft }
                : { right: ScaleFont(12), marginRight: -ScaleFont(16) }),
              backgroundColor: shadowColor,
            },
          ]}
        />
        <View
          style={[
            styles.singleProgressMarker,
            {
              ...(markerLeft !== undefined ? { left: markerLeft } : { right: 0 }),
              marginLeft: markerMarginLeft,
              backgroundColor: STATUS_COLOR_MAP[application.status],
              borderColor: STATUS_COLOR_MAP[application.status],
              shadowColor: shadowColor,
            },
          ]}
        >
          <Image
            source={Images.stepIndicatorIcon}
            style={styles.markerIcon}
          />
        </View>
      </View>
    );
  };

  return (
    <View key={application.id} style={styles.cardWrapper}>
      <View style={styles.card}>
        <LinearGradient colors={gradient} style={styles.headerGradient}>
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
                    <TouchableOpacity 
                      testID="delete-button"
                      onPress={() => onDelete(application)}
                    >
                      <Image
                        source={Images.trashIcon}
                        style={styles.deleteImg}
                      />
                    </TouchableOpacity>
                  </>
                )}
              </View>
            </View>
          </View>
        </LinearGradient>
        <View style={styles.cardBody}>
          <View style={styles.cardHeader}>
            <View style={styles.headerContent}>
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
            <View style={styles.statusPillWrapper}>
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
              {renderVShape(timelineStatusStyle.backgroundColor, 'start')}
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
                <View style={styles.statusPillWrapper}>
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
                  {renderVShape(timelineStatusStyle.backgroundColor, 'start')}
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
                <View style={styles.statusPillWrapper}>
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
                  {renderVShape(timelineStatusStyle.backgroundColor, 'end')}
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
                <View style={styles.statusPillWrapper}>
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
                  {renderVShape(timelineStatusStyle.backgroundColor, 'center')}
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
        </View>
      </View>
      {!isDraft && application.status === 'action_required' && proceedCTA && (
        <View style={styles.actionFooter} testID="action-footer">
          <View style={styles.actionMessage}>
            <Image
              source={Images.optionErrorIcon}
              style={styles.optionError}
            />
            <Text style={styles.actionMessageText}>
              {application.highlightMessage ||
                'Please complete the pending items.'}
            </Text>
          </View>
          <TouchableOpacity
            testID="proceed-action-button"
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
    borderWidth: 2,
    borderColor: AppColors.blue_007,
    backgroundColor: AppColors.white,
    zIndex: 1,
    overflow: 'hidden',
  },
  headerGradient: {
    borderTopLeftRadius: ScaleFont(20),
    borderTopRightRadius: ScaleFont(20),
  },
  cardHeader: {
    paddingHorizontal: ScaleFont(18),
    paddingTop: ScaleFont(18),
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(12),
  },
  cardBody: {
    backgroundColor: AppColors.white,
  },
  headerContent: {
    flex: 1,
  },
  flagTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(10),
  },
  flagImage: {
    width: ScaleFont(18),
    height: ScaleFont(18),
    borderRadius: ScaleFont(16),
  },
  destinationText: {
    fontSize: ScaleFont(16),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.blue_003,
    lineHeight: ScaleFont(18),
  },
  visaMetaText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.blue_003,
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
    borderColor: AppColors.blue_008,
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
    backgroundColor: AppColors.blue_002,
  },
  userImg: {
    width: ScaleFont(13),
    height: ScaleFont(13),
    resizeMode: 'contain',
  },
  applicantChipText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: AppColors.blue_003,
    lineHeight: ScaleFont(14),
  },
  applicantMoreText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: AppColors.blue_003,
    lineHeight: ScaleFont(14),
  },
  stepSummaryBlock: {
    alignItems: 'flex-end',
  },
  stepsLabel: {
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.blue_003,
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
    backgroundColor: AppColors.black_003,
  },
  miniStepBarActive: {
    backgroundColor: AppColors.blue_003,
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
  statusPillWrapper: {
    position: 'relative',
    alignSelf: 'flex-start',
    overflow: 'visible',
    marginBottom: 0,
    paddingBottom: 0,
  },
  statusPill: {
    paddingHorizontal: ScaleFont(12),
    paddingVertical: ScaleFont(4),
    borderRadius: ScaleFont(20),
    position: 'relative',
    zIndex: 1,
  },
  statusPillText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(11),
  },
  vShapeContainer: {
    position: 'absolute',
    top: '100%',
    zIndex: 0,
    marginTop: -ScaleFont(8),
    marginBottom: 0,
  },
  vShapeStart: {
    left: ScaleFont(8),
  },
  vShapeCenter: {
    left: '50%',
    transform: [{ translateX: -ScaleFont(12) }], // Half of vShapeWidth (24/2)
  },
  vShapeEnd: {
    right: ScaleFont(8),
  },
  dateBlock: {
    alignItems: 'flex-end',
  },
  dateLabel: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(10),
    color: AppColors.green_002,
  },
  dateValue: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(10),
    color: AppColors.green_002,
  },
  dateLabelApplied: {
    color: AppColors.black_004,
  },
  dateValueApplied: {
    color: AppColors.black_004,
  },
  singleProgress: {
    height: ScaleFont(6),
    marginBottom: ScaleFont(16),
    justifyContent: 'center',
    marginHorizontal: ScaleFont(18),
  },
  singleProgressTrack: {
    height: ScaleFont(6),
    backgroundColor: AppColors.black_003,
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
    zIndex: 0,
  },
  singleProgressMarker: {
    position: 'absolute',
    width: ScaleFont(24),
    height: ScaleFont(24),
    borderRadius: ScaleFont(12),
    backgroundColor: AppColors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    // Align center of marker with center of shadow
    top: -ScaleFont(6), // 24/2 = 12; shadow 32/2 = 16 → 16 - 12 = 4px diff → but visually, -6 works
    zIndex: 1,
  },
  markerIcon: {
    width: ScaleFont(18),
    height: ScaleFont(18),
    resizeMode: 'contain',
  },
  outlineButton: {
    borderTopWidth: 1,
    borderColor: AppColors.black_003,
    paddingVertical: ScaleFont(14),
    alignItems: 'center',
    marginTop: ScaleFont(4),
    backgroundColor: AppColors.blue_009,
  },
  outlineButtonText: {
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.blue_001,
    fontSize: ScaleFont(12),
  },
  primaryFlatButton: {
    borderTopWidth: 1,
    borderColor: AppColors.black_003,
    paddingVertical: ScaleFont(14),
    alignItems: 'center',
    marginTop: ScaleFont(4),
    backgroundColor: AppColors.blue_009,
  },
  primaryFlatButtonText: {
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.blue_001,
    fontSize: ScaleFont(12),
  },
  actionFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: AppColors.red_001,
    borderBottomLeftRadius: ScaleFont(20),
    borderBottomRightRadius: ScaleFont(20),
    borderWidth: 1,
    borderTopWidth: 0,
    borderColor: AppColors.red_001,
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
    color: AppColors.red_002,
    fontSize: ScaleFont(10),
  },
  actionCTA: {
    backgroundColor: AppColors.blue_001,
    paddingHorizontal: ScaleFont(16),
    paddingVertical: ScaleFont(8),
    borderRadius: ScaleFont(6),
    borderStartEndRadius: ScaleFont(6),
    borderEndEndRadius: ScaleFont(6),
    borderBottomWidth: ScaleFont(3),
    borderBottomColor: AppColors.blue_010,
  },
  actionCTAText: {
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.white,
    fontSize: ScaleFont(10),
  },
});

export default ApplicationCard;
