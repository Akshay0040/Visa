import React, { useCallback, useEffect, useMemo, useState } from 'react';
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
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import CommonToast from '../../common/CommonToast';
import ApplicationCard, {
  type ApplicationCardData,
  type Applicant,
  type CTAConfig,
} from './ApplicationCard';
import { RootStackParamList } from '../../navigations/AppNavigator';
import MyApplicationSkeleton from '../skeletons/MyApplicationSkeleton';
import { Images } from '../../assets/images';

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
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      // Simulate loading for 3 seconds to show shimmer effect
      setLoading(true);
      const timer = setTimeout(() => {
        setLoading(false);
      }, 3000);
      return () => clearTimeout(timer);
    }, [])
  );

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
        stepSummaryLabel: '1/4 steps remaining',
        stepsCompleted: 2,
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
        stepSummaryLabel: '1/4 steps remaining',
        stepsCompleted: 2,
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
        applicants: [{ firstName: 'John', lastName: 'Doe' }],
        journeyStage: 'applied',
        status: 'action_required',
        statusChipLabel: 'Documents required',
        stepSummaryLabel: '1/4 steps remaining',
        stepsCompleted: 2,
        totalSteps: 4,
        progressLabelText: 'Documents required',
        progressLabelPosition: 'start',
        rightDateLabel: 'Get it on:',
        rightDateValue: '28 Oct 2025',
        highlightMessage:
          'Please complete the pending items to avoid delay in processing',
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
        progressLabelText: 'Processing',
        progressLabelPosition: 'center',
        leftDateLabel: 'Applied on:',
        leftDateValue: '25 Oct 2025',
        rightDateLabel: 'Get it on:',
        rightDateValue: '28 Oct 2025',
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
        progressLabelText: 'Application rejected',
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
        progressLabelText: 'Application approved',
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
      return {
        name: `${applicant.firstName} ${applicant.lastName}`,
        more: null,
      };
    }
    const [first, ...rest] = applicants;
    return {
      name: `${first.firstName} ${first.lastName}`,
      more: `+ ${rest.length} more`,
    };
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

  const issuedCount = appliedApplications.filter(app => app.status === 'visa_issued').length;

  if (loading) {
    return <MyApplicationSkeleton />;
  }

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
            source={Images.arrowLeftIcon}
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
                ? `Applied (${issuedCount})`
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
          visibleApplications.map(application => (
            <ApplicationCard
              key={application.id}
              application={application}
              onCtaPress={handleCtaPress}
              onDelete={
                application.journeyStage === 'draft'
                  ? handleDeleteDraft
                  : undefined
              }
              getApplicantLabel={getApplicantLabel}
            />
          ))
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
    paddingBottom: ScaleFont(10),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: ScaleFont(16),
    backgroundColor: 'transparent',
    zIndex: 2,
    paddingHorizontal: ScaleFont(28),
    paddingTop: Platform.OS === 'ios' ? ScaleFont(25) : ScaleFont(35),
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
    marginBottom: ScaleFont(25),
    borderBottomWidth: 1,
    borderColor: '#E1E6EE',
    paddingHorizontal: ScaleFont(28),
    justifyContent: 'flex-start',
    gap: ScaleFont(25),
    // Ensure children can absolutely position relative to this row
    position: 'relative',
  },
  tabButton: {
    paddingVertical: ScaleFont(5),
    alignItems: 'center',
    // Required for absolute child to position relative to this button
    position: 'relative',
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
    height: ScaleFont(2),
    backgroundColor: 'transparent',
    // No marginTop — we'll position absolutely
    position: 'absolute',
    bottom: -StyleSheet.hairlineWidth, // Sit ON the border (border is drawn inside the container)
    left: 0,
    right: 0,
  },
  tabIndicatorActive: {
    backgroundColor: '#0087FA',
  },
  scrollArea: {
    paddingBottom: ScaleFont(10),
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
