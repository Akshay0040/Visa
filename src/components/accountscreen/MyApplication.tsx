import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Image,
  I18nManager,
  TextInput,
  ScrollView,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import CommonToast from '../../common/CommonToast';
import Icon from 'react-native-vector-icons/Ionicons';
import { RootStackParamList } from '../../navigations/AppNavigator';

export const getApplicationHeaderPaddingTop = (
  platformOS: typeof Platform.OS = Platform.OS,
) => (platformOS === 'ios' ? ScaleFont(30) : ScaleFont(40));

type JourneyStage = 'applied' | 'draft';
type ApplicationStatus =
  | 'incomplete'
  | 'payment_pending'
  | 'processing'
  | 'action_required'
  | 'visa_issued'
  | 'visa_rejected';

type CTAType =
  | 'resume'
  | 'pay'
  | 'viewDetails'
  | 'proceed'
  | 'downloadVisa'
  | 'sendMail'
  | 'applyAgain'
  | 'contactSupport'
  | 'downloadReceipt';

type ButtonVariant = 'primary' | 'secondary' | 'ghost';

interface CTAConfig {
  id: string;
  label: string;
  variant: ButtonVariant;
  type: CTAType;
}

interface Applicant {
  firstName: string;
  lastName: string;
}

interface ApplicationCardData {
  id: string;
  destination: string;
  countryCode: string;
  visaType: string;
  stayInfo: string;
  entryInfo: string;
  validity: string;
  applicants: Applicant[];
  journeyStage: JourneyStage;
  status: ApplicationStatus;
  statusChipLabel: string;
  statusChipVariant: 'info' | 'warning' | 'success' | 'danger';
  stepSummaryLabel: string;
  stepsCompleted: number;
  totalSteps: number;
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

const STATUS_COLOR_MAP: Record<ApplicationStatus, string> = {
  incomplete: '#F28C00',
  payment_pending: '#D44333',
  processing: '#0087FA',
  action_required: '#D44333',
  visa_issued: '#1FAB5D',
  visa_rejected: '#D44333',
};

type MyApplicationNavigation = NativeStackNavigationProp<
  RootStackParamList,
  'MyApplication'
>;

const MyApplication = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<MyApplicationNavigation>();

  const [search, setSearch] = useState('');
  const [selectedTab, setSelectedTab] = useState<JourneyStage>('applied');
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const handleToastHide = () => {
    setToastVisible(false);
  };

  const mockApplications = useMemo<ApplicationCardData[]>(
    () => [
      {
        id: 'draft-uae',
        destination: 'United Arab Emirates',
        countryCode: 'ae',
        visaType: 'Tourist e-Visa',
        stayInfo: '30 days stay',
        entryInfo: 'Single entry',
        validity: '90 days within 180 days (rolling)',
        applicants: [{ firstName: 'John', lastName: 'Doe' }],
        journeyStage: 'draft',
        status: 'incomplete',
        statusChipLabel: 'Incomplete',
        statusChipVariant: 'warning',
        stepSummaryLabel: '1/4 steps remaining',
        stepsCompleted: 1,
        totalSteps: 4,
        progressLabelText: 'Incomplete',
        progressLabelPosition: 'start',
        rightDateLabel: 'Get it on:',
        rightDateValue: '28 Oct 2025',
        highlightMessage:
          'Resume your application to continue from where you left off.',
        messageVariant: 'warning',
        ctas: [
          {
            id: 'resume',
            label: 'Resume application',
            variant: 'secondary',
            type: 'resume',
          },
        ],
      },
      {
        id: 'draft-india',
        destination: 'India',
        countryCode: 'in',
        visaType: 'Tourist e-Visa',
        stayInfo: '30 days stay',
        entryInfo: 'Single entry',
        validity: '90 days within 180 days (rolling)',
        applicants: [
          { firstName: 'John', lastName: 'Doe' },
          { firstName: 'Jane', lastName: 'Rao' },
          { firstName: 'Amir', lastName: 'Shah' },
        ],
        journeyStage: 'draft',
        status: 'incomplete',
        statusChipLabel: 'Incomplete',
        statusChipVariant: 'warning',
        stepSummaryLabel: '1/4 steps remaining',
        stepsCompleted: 3,
        totalSteps: 4,
        progressLabelText: 'Incomplete',
        progressLabelPosition: 'start',
        rightDateLabel: 'Get it on:',
        rightDateValue: '28 Oct 2025',
        highlightMessage: 'Complete payment to move this application forward.',
        messageVariant: 'warning',
        ctas: [
          {
            id: 'pay',
            label: 'Pay Now ₹2100',
            variant: 'primary',
            type: 'pay',
          },
        ],
      },
      {
        id: 'applied-action',
        destination: 'United Arab Emirates',
        countryCode: 'ae',
        visaType: 'Tourist e-Visa',
        stayInfo: '30 days stay',
        entryInfo: 'Single entry',
        validity: '90 days within 180 days (rolling)',
        applicants: [
          { firstName: 'John', lastName: 'Doe' },
          { firstName: 'Rita', lastName: 'Fernandes' },
        ],
        journeyStage: 'applied',
        status: 'action_required',
        statusChipLabel: 'Documents required',
        statusChipVariant: 'danger',
        stepSummaryLabel: '1/4 steps remaining',
        stepsCompleted: 2,
        totalSteps: 4,
        progressLabelText: 'Action required',
        progressLabelPosition: 'start',
        rightDateLabel: 'Get it on:',
        rightDateValue: 'Provide details to get the date',
        highlightMessage:
          'Please complete the pending items to avoid delay in processing.',
        messageVariant: 'danger',
        infoSubtext: 'Passport bio page re-upload pending.',
        ctas: [
          {
            id: 'proceed',
            label: 'Proceed',
            variant: 'primary',
            type: 'proceed',
          },
          {
            id: 'view-details-action',
            label: 'View details',
            variant: 'secondary',
            type: 'viewDetails',
          },
        ],
      },
      {
        id: 'applied-processing',
        destination: 'United Arab Emirates',
        countryCode: 'ae',
        visaType: 'Tourist e-Visa',
        stayInfo: '30 days stay',
        entryInfo: 'Single entry',
        validity: '90 days within 180 days (rolling)',
        applicants: [{ firstName: 'John', lastName: 'Doe' }],
        journeyStage: 'applied',
        status: 'processing',
        statusChipLabel: 'Payment received',
        statusChipVariant: 'success',
        stepSummaryLabel: 'Application submitted',
        stepsCompleted: 3,
        totalSteps: 5,
        progressLabelText: 'Processing',
        progressLabelPosition: 'center',
        leftDateLabel: 'Applied on:',
        leftDateValue: '20 Oct 2025',
        rightDateLabel: 'Get it on:',
        rightDateValue: '30 Oct 2025',
        highlightMessage: 'Visa officers are reviewing your application.',
        messageVariant: 'info',
        ctas: [
          {
            id: 'view-details-processing',
            label: 'View details',
            variant: 'primary',
            type: 'viewDetails',
          },
        ],
      },
      {
        id: 'applied-issued',
        destination: 'United Arab Emirates',
        countryCode: 'ae',
        visaType: 'Tourist e-Visa',
        stayInfo: '30 days stay',
        entryInfo: 'Single entry',
        validity: '90 days within 180 days (rolling)',
        applicants: [{ firstName: 'John', lastName: 'Doe' }],
        journeyStage: 'applied',
        status: 'visa_issued',
        statusChipLabel: 'Visa issued',
        statusChipVariant: 'success',
        stepSummaryLabel: 'All steps completed',
        stepsCompleted: 5,
        totalSteps: 5,
        progressLabelText: 'Visa issued',
        progressLabelPosition: 'end',
        leftDateLabel: 'Applied on:',
        leftDateValue: '25 Oct 2025',
        highlightMessage: 'Your visa is ready to download and share.',
        messageVariant: 'success',
        ctas: [
          {
            id: 'view-details-issued',
            label: 'View details',
            variant: 'primary',
            type: 'viewDetails',
          },
        ],
      },
      {
        id: 'applied-rejected',
        destination: 'United Arab Emirates',
        countryCode: 'ae',
        visaType: 'Tourist e-Visa',
        stayInfo: '30 days stay',
        entryInfo: 'Single entry',
        validity: '90 days within 180 days (rolling)',
        applicants: [{ firstName: 'John', lastName: 'Doe' }],
        journeyStage: 'applied',
        status: 'visa_rejected',
        statusChipLabel: 'Application not approved',
        statusChipVariant: 'danger',
        stepSummaryLabel: 'Application closed',
        stepsCompleted: 4,
        totalSteps: 5,
        progressLabelText: 'Visa rejected',
        progressLabelPosition: 'end',
        leftDateLabel: 'Applied on:',
        leftDateValue: '18 Oct 2025',
        highlightMessage:
          'We are sorry! Unfortunately, your visa application was not approved.',
        messageVariant: 'danger',
        infoSubtext: 'You can reapply anytime with updated documents.',
        ctas: [
          {
            id: 'view-details-rejected',
            label: 'View details',
            variant: 'primary',
            type: 'viewDetails',
          },
        ],
      },
    ],
    [],
  );

  const draftApplications = useMemo(
    () => mockApplications.filter(app => app.journeyStage === 'draft'),
    [mockApplications],
  );
  const appliedApplications = useMemo(
    () => mockApplications.filter(app => app.journeyStage === 'applied'),
    [mockApplications],
  );

  const filterBySearch = useCallback(
    (items: ApplicationCardData[]) => {
      if (!search.trim()) {
        return items;
      }
      const query = search.trim().toLowerCase();
      return items.filter(item => {
        const applicantNames = item.applicants
          .map(applicant => `${applicant.firstName} ${applicant.lastName}`)
          .join(' ')
          .toLowerCase();
        return (
          item.destination.toLowerCase().includes(query) ||
          applicantNames.includes(query)
        );
      });
    },
    [search],
  );

  const visibleApplications = useMemo(() => {
    const pool =
      selectedTab === 'applied' ? appliedApplications : draftApplications;
    return filterBySearch(pool);
  }, [selectedTab, appliedApplications, draftApplications, filterBySearch]);

  const getApplicantLabel = (applicants: Applicant[]) => {
    if (applicants.length === 1) {
      const [applicant] = applicants;
      return `${applicant.firstName} ${applicant.lastName}`;
    }
    const [first, ...rest] = applicants;
    return `${first.firstName} ${first.lastName} + ${rest.length} more`;
  };

  const handleHistoryNavigation = () => {
    // @ts-ignore - navigation type handled by stack
    navigation.navigate('History');
  };

  const navigateToProgressScreen = (application: ApplicationCardData) => {
    navigation.navigate('ApplicationProgress', {
      applicationId: application.id,
    });
  };

  const handleCtaPress = (cta: CTAConfig, application: ApplicationCardData) => {
    if (cta.type === 'viewDetails' || cta.type === 'proceed') {
      navigateToProgressScreen(application);
      return;
    }
    let message = '';
    switch (cta.type) {
      case 'resume':
        message = 'Loading your saved application...';
        break;
      case 'pay':
        message = 'Redirecting you to the payment gateway.';
        break;
      case 'downloadVisa':
        message = 'Preparing your visa PDF.';
        break;
      case 'sendMail':
        message = 'We will email the visa shortly.';
        break;
      case 'applyAgain':
        message = 'Starting a fresh application with pre-filled data.';
        break;
      case 'contactSupport':
        message = 'Connecting you to our support team.';
        break;
      case 'downloadReceipt':
        message = 'Preparing your payment receipt.';
        break;
      default:
        message = `Action triggered for ${application.destination}.`;
    }
    setToastMessage(message);
    setToastVisible(true);
  };

  const handleDeleteDraft = (application: ApplicationCardData) => {
    setToastMessage(`${application.destination} draft removed.`);
    setToastVisible(true);
  };

  const getCardGradient = (application: ApplicationCardData) => {
    if (application.status === 'action_required') {
      return ['#FFF4F4', '#FFFFFF'];
    }
    if (application.journeyStage === 'draft') {
      return ['#F4F9FF', '#FFFFFF'];
    }
    if (application.status === 'processing') {
      return ['#F2F7FF', '#FFFFFF'];
    }
    if (application.status === 'visa_rejected') {
      return ['#FFF4F6', '#FFFFFF'];
    }
    if (application.status === 'visa_issued') {
      return ['#F1FBF4', '#FFFFFF'];
    }
    return ['#F7FBFF', '#FFFFFF'];
  };

  const getProgressRatio = (application: ApplicationCardData) => {
    if (!application.totalSteps) {
      return 0;
    }
    return Math.min(
      1,
      Math.max(0, application.stepsCompleted / application.totalSteps),
    );
  };

  const getStatusChipStyle = (
    variant: ApplicationCardData['statusChipVariant'],
  ) => {
    const stylesMap = {
      info: { backgroundColor: '#EAF4FF', color: '#0F5EA8' },
      warning: { backgroundColor: '#FFF4E5', color: '#A15C00' },
      success: { backgroundColor: '#E9F7EF', color: '#1E7C4D' },
      danger: { backgroundColor: '#FEECEC', color: '#B12626' },
    };
    return stylesMap[variant];
  };

  const renderApplicantChip = (label: string) => (
    <View style={styles.applicantChip}>
      <Image source={require('../../assets/application_user.png')} style={styles.userImg} />
      <Text style={styles.applicantChipText}>{label}</Text>
    </View>
  );

  const renderMiniStepIndicator = (application: ApplicationCardData) => (
    <View style={styles.miniStepsRow}>
      {Array.from({ length: application.totalSteps || 4 }).map((_, index) => {
        const isCompleted = index < application.stepsCompleted;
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

  const renderTimelineMeta = (
    label?: string,
    value?: string,
    align: 'left' | 'right' = 'left',
  ) => {
    if (!label || !value) {
      return <View style={styles.timelineSpacer} />;
    }
    return (
      <View
        style={[
          styles.timelineMetaBlock,
          align === 'right' && styles.timelineMetaRight,
        ]}
      >
        <Text style={styles.dateLabel}>{label}</Text>
        <Text style={styles.dateValue}>{value}</Text>
      </View>
    );
  };

  const renderSingleProgress = (application: ApplicationCardData) => {
    const ratio = getProgressRatio(application) * 100;
    const markerLeft = `${ratio}%`;
    return (
      <View style={styles.singleProgress}>
        <View style={styles.singleProgressTrack} />
        <View
          style={[
            styles.singleProgressFill,
            {
              width: `${ratio}%`,
              backgroundColor: STATUS_COLOR_MAP[application.status],
            },
          ]}
        />
        <View
          style={[
            styles.singleProgressMarker,
            {
              left: markerLeft,
              backgroundColor: STATUS_COLOR_MAP[application.status],
              borderColor: STATUS_COLOR_MAP[application.status]
            },
          ]}
        >
          <Image
            source={
              // application.status === 'visa_issued'
              //   ? require('../../assets/successToast.png')
              //   : application.status === 'visa_rejected'
              //   ? require('../../assets/errorToast.png')
                // : 
                require('../../assets/step_indicator.png')
            }
            style={styles.markerIcon}
          />
        </View>
      </View>
    );
  };

  const renderNonDraftCard = (application: ApplicationCardData) => {
    const gradient = getCardGradient(application);
    const viewDetailsCTA =
      application.ctas.find(cta => cta.type === 'viewDetails') ||
      application.ctas[0];
    const proceedCTA = application.ctas.find(cta => cta.type === 'proceed');
    const timelineStatusStyle = getStatusChipStyle(
      application.statusChipVariant,
    );
    return (
      <View key={application.id} style={styles.cardWrapper}>
        <LinearGradient colors={gradient} style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.headerContent}>
              <View style={styles.flagTitleRow}>
                <View>
                  <Image
                    source={{
                      uri: `https://flagcdn.com/w80/${application.countryCode}.png`,
                    }}
                    style={styles.flagImage}
                  />
                </View>
                <Text style={styles.destinationText}>
                  {application.destination}
                </Text>
              </View>
              <Text style={styles.visaMetaText}>
                {application.visaType} • {application.stayInfo} •{' '}
                {application.entryInfo}
              </Text>
              <Text style={styles.visaMetaText}>{application.validity}</Text>
            </View>
            <View style={styles.iconSpacer} />
          </View>
          <View style={styles.cardDivider} />
          <View style={styles.applicantRow}>
            {renderApplicantChip(getApplicantLabel(application.applicants))}
            <View style={styles.stepSummaryBlock}>
              <Text style={styles.stepsLabel}>
                {application.stepSummaryLabel}
              </Text>
              {renderMiniStepIndicator(application)}
            </View>
          </View>

          <View style={styles.timelineMetaRow}>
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
          </View>
          {renderSingleProgress(application)}

          {viewDetailsCTA && (
            <TouchableOpacity
              activeOpacity={0.85}
              style={styles.outlineButton}
              onPress={() => handleCtaPress(viewDetailsCTA, application)}
            >
              <Text style={styles.outlineButtonText}>
                {viewDetailsCTA.label}
              </Text>
            </TouchableOpacity>
          )}
        </LinearGradient>
        {application.status === 'action_required' && proceedCTA && (
          <View style={styles.actionFooter}>
            <View style={styles.actionMessage}>
              <Icon name="alert-circle" size={16} color="#B12626" />
              <Text style={styles.actionMessageText}>
                {application.highlightMessage ||
                  'Please complete the pending items.'}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.actionCTA}
              onPress={() => handleCtaPress(proceedCTA, application)}
            >
              <Text style={styles.actionCTAText}>{proceedCTA.label}</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  const renderDraftCard = (application: ApplicationCardData) => {
    const gradient = getCardGradient(application);
    const primaryCTA = application.ctas[0];
    const chipStyle = getStatusChipStyle(application.statusChipVariant);

    return (
      <View key={application.id} style={styles.cardWrapper}>
        <LinearGradient colors={gradient} style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.headerContent}>
              <View style={styles.flagTitleRow}>
                <View>
                  <Image
                    source={{
                      uri: `https://flagcdn.com/w80/${application.countryCode}.png`,
                    }}
                    style={styles.flagImage}
                  />
                </View>
                <Text style={styles.destinationText}>
                  {application.destination}
                </Text>
                <View style={{ flex: 1 }} />
                <TouchableOpacity
                  onPress={() => handleDeleteDraft(application)}
                >
                  <Image
                    source={require('../../assets/trash.png')}
                    style={styles.deleteImg}
                  />
                </TouchableOpacity>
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
            {renderApplicantChip(getApplicantLabel(application.applicants))}
            <View style={styles.stepSummaryBlock}>
              <Text style={styles.stepsLabel}>
                {application.stepSummaryLabel}
              </Text>
              {renderMiniStepIndicator(application)}
            </View>
          </View>

          <View style={styles.segmentFooterRow}>
            <View
              style={[
                styles.statusPill,
                { backgroundColor: chipStyle.backgroundColor },
              ]}
            >
              <Text style={[styles.statusPillText, { color: chipStyle.color }]}>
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

          {renderSingleProgress(application)}

          {primaryCTA && (
            <TouchableOpacity
              activeOpacity={0.85}
              style={styles.primaryFlatButton}
              onPress={() => handleCtaPress(primaryCTA, application)}
            >
              <Text style={styles.primaryFlatButtonText}>
                {primaryCTA.label}
              </Text>
            </TouchableOpacity>
          )}
        </LinearGradient>
      </View>
    );
  };

  const renderApplicationCard = (application: ApplicationCardData) =>
    application.journeyStage === 'draft'
      ? renderDraftCard(application)
      : renderNonDraftCard(application);

  return (
    <View style={styles.container}>
      {/* Top Shadow */}
      <LinearGradient
        colors={['#E9F2F6', 'rgba(230,242,255,0.6)', 'rgba(230,242,255,0)']}
        style={styles.topShadow}
      />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          testID="back-button"
          onPress={() => navigation.goBack()}
        >
          <Image
            testID="language-back-icon"
            source={require('../../assets/arrow_left.png')}
            style={[
              styles.icon,
              I18nManager.isRTL && { transform: [{ scaleX: -1 }] },
            ]}
          />
        </TouchableOpacity>

        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>{t('my_applications')}</Text>
        </View>

        <TouchableOpacity
          accessibilityRole="button"
          onPress={handleHistoryNavigation}
        >
          <Image
            source={require('../../assets/history.png')}
            style={styles.historyIcon}
          />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder={t('search_by_country_or_applicant_name')}
          placeholderTextColor="#B5B5B5"
          value={search}
          onChangeText={setSearch}
        />
        <Image
          source={require('../../assets/search.png')}
          style={styles.searchIcon}
        />
      </View>

      {/* Tabs */}
      <View style={styles.tabRow}>
        {(['applied', 'draft'] as JourneyStage[]).map(tab => (
          <TouchableOpacity
            key={tab}
            activeOpacity={0.85}
            style={styles.tabButton}
            onPress={() => setSelectedTab(tab)}
          >
            <Text
              style={[
                styles.tabButtonText,
                selectedTab === tab && styles.tabButtonTextActive,
              ]}
            >
              {tab === 'applied'
                ? `Applied (${appliedApplications.length})`
                : `Draft (${draftApplications.length})`}
            </Text>
            <View
              style={[
                styles.tabIndicator,
                selectedTab === tab && styles.tabIndicatorActive,
              ]}
            />
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollArea}
      >
        {visibleApplications.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateTitle}>No applications found</Text>
            <Text style={styles.emptyStateText}>
              Try a different country or applicant name.
            </Text>
          </View>
        ) : (
          visibleApplications.map(renderApplicationCard)
        )}
      </ScrollView>

      <CommonToast
        visible={toastVisible}
        message={toastMessage}
        onHide={handleToastHide}
      />
    </View>
  );
};

export default MyApplication;

// ===================== styles ===========================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingVertical: ScaleFont(10),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: getApplicationHeaderPaddingTop(),
    paddingBottom: ScaleFont(16),
    backgroundColor: 'transparent',
    zIndex: 2,
    paddingHorizontal: ScaleFont(28),
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: ScaleFont(16),
    textAlign: 'center',
    fontFamily: Fonts.PoppinsMedium,
    color: '#00366B',
  },
  topShadow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: ScaleFont(120),
    zIndex: 1,
  },
  icon: {
    width: ScaleFont(24),
    height: ScaleFont(24),
    resizeMode: 'contain',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: ScaleFont(20),
    paddingHorizontal: ScaleFont(12),
    paddingVertical: Platform.OS === 'ios' ? ScaleFont(15) : ScaleFont(5),
    borderRadius: ScaleFont(14),
    borderWidth: ScaleFont(2),
    borderColor: '#F2F2F8',
    backgroundColor: 'transparent',
    zIndex: 2,
    marginHorizontal: ScaleFont(28),
  },
  searchIcon: {
    width: ScaleFont(16),
    height: ScaleFont(16),
    resizeMode: 'contain',
  },
  searchInput: {
    flex: 1,
    fontSize: ScaleFont(12),
    color: '#00366B',
    fontFamily: Fonts.PoppinsRegular,
  },
  tabRow: {
    flexDirection: 'row',
    marginBottom: ScaleFont(16),
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: '#E1E6EE',
  },
  tabButton: {
    flex: 1,
    paddingVertical: ScaleFont(10),
    alignItems: 'center',
  },
  tabButtonText: {
    fontFamily: Fonts.PoppinsMedium,
    color: '#00366B',
    fontSize: ScaleFont(14),
  },
  tabButtonTextActive: {
    color: '#0087FA',
    fontFamily: Fonts.PoppinsRegular,
  },
  tabIndicator: {
    width: ScaleFont(80),
    height: ScaleFont(2),
    borderRadius: ScaleFont(2),
    backgroundColor: 'transparent',
    marginTop: ScaleFont(6),
  },
  tabIndicatorActive: {
    backgroundColor: '#0087FA',
  },
  scrollArea: {
    paddingBottom: ScaleFont(60),
  },
  cardWrapper: {
    marginBottom: ScaleFont(18),
    paddingHorizontal: ScaleFont(28),
  },
  card: {
    borderRadius: ScaleFont(20),
    paddingVertical: ScaleFont(18),
    borderWidth: 2,
    borderColor: '#F2F2F8',
  },
  cardHeader: {
    paddingHorizontal: ScaleFont(18),
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(12),
  },
  deleteImg: {
    width: ScaleFont(18),
    height: ScaleFont(18),
    resizeMode: 'contain',
    textAlign: 'right',
  },
  flagImage: {
    width: ScaleFont(20),
    height: ScaleFont(20),
    borderRadius: ScaleFont(16),
  },
  headerContent: {
    flex: 1,
  },
  flagTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(10),
    marginBottom: ScaleFont(10)
  },
  destinationText: {
    fontSize: ScaleFont(16),
    fontFamily: Fonts.PoppinsMedium,
    color: '#00366B',
  },
  visaMetaText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: '#00366B',
    lineHeight: ScaleFont(20)
  },
  iconSpacer: {
    width: ScaleFont(30),
    height: ScaleFont(30),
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
    marginBottom: ScaleFont(12),
    paddingHorizontal: ScaleFont(18),
  },
  stepSummaryBlock: {
    alignItems: 'flex-end',
  },
  applicantChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(6),
    paddingHorizontal: ScaleFont(12),
    paddingVertical: ScaleFont(6),
    borderRadius: ScaleFont(30),
    backgroundColor: '#E6F2FF',
  },
  userImg: {
    width: ScaleFont(15),
    height: ScaleFont(15),
    resizeMode: 'contain'
  },
  applicantChipText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: '#00366B',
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
  singleProgressMarker: {
    position: 'absolute',
    top: -ScaleFont(6),
    width: ScaleFont(24),
    height: ScaleFont(24),
    borderRadius: ScaleFont(12),
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    marginLeft: -ScaleFont(12),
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
    backgroundColor: '#E6F2FF4D'
  },
  outlineButtonText: {
    fontFamily: Fonts.PoppinsSemiBold,
    color: '#0F5EA8',
    fontSize: ScaleFont(13),
  },
  actionFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FDEAEA',
    borderBottomLeftRadius: ScaleFont(20),
    borderBottomRightRadius: ScaleFont(20),
    borderWidth: 1,
    borderTopWidth: 0,
    borderColor: '#F8CACA',
    paddingVertical: ScaleFont(12),
    paddingHorizontal: ScaleFont(16),
    marginTop: -ScaleFont(8),
    marginBottom: ScaleFont(18),
    gap: ScaleFont(12),
  },
  actionMessage: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: ScaleFont(6),
  },
  actionMessageText: {
    fontFamily: Fonts.PoppinsRegular,
    color: '#B12626',
    fontSize: ScaleFont(11),
  },
  actionCTA: {
    backgroundColor: '#0087FA',
    paddingHorizontal: ScaleFont(16),
    paddingVertical: ScaleFont(10),
    borderRadius: ScaleFont(12),
  },
  actionCTAText: {
    fontFamily: Fonts.PoppinsSemiBold,
    color: '#FFFFFF',
    fontSize: ScaleFont(12),
  },
  primaryFlatButton: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: '#DCE7FF',
    paddingVertical: ScaleFont(14),
    alignItems: 'center',
    marginTop: ScaleFont(4),
  },
  primaryFlatButtonText: {
    fontFamily: Fonts.PoppinsSemiBold,
    color: '#0B5FE8',
    fontSize: ScaleFont(13),
  },
  historyButton: {
    width: ScaleFont(40),
    height: ScaleFont(40),
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyIcon: {
    width: ScaleFont(22),
    height: ScaleFont(22),
    resizeMode: 'contain',
  },
  emptyState: {
    paddingVertical: ScaleFont(60),
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyStateTitle: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(14),
    color: '#00366B',
    marginBottom: ScaleFont(8),
  },
  emptyStateText: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: '#7B8794',
  },
});
