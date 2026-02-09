import React, { useCallback, useMemo, useState } from 'react';
import {
  Image,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  RouteProp,
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import LinearGradient from 'react-native-linear-gradient';

import { Fonts } from '../common/Fonts';
import { ScaleFont } from '../common/ScaleFonts';
import { Images } from '../assets/images';
import { RootStackParamList } from '../navigations/AppNavigator';

import {
  ApplicationTabs,
  CompletedFooterButtons,
  CongratulationsBanner,
  FooterLinksRow,
  type TimelineStep,
  NeedHelpCard,
  OrderDetailsTopCard,
  PaymentSummaryModal,
  QuickActionsRow,
  RejectedTrackingCard,
  SelectInsuranceModal,
  SimpleLinkCard,
  StatusBanner,
  TrackingDetailsBottomSheet,
  TrackingDetailsInProgressCard,
  TrackingDetailsVisaCard,
} from './applicationProgress';
import { t } from 'i18next';
import { TrackingDetailsDocumentsCard } from './ApplicationProgressScreenComponents';
import { SafeAreaView } from 'react-native-safe-area-context';
import ApplicationDetailsReviewModal from '../components/application/applicationComponents/ApplicationDetailsReviewModal';

type NavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'ApplicationProgress'
>;
type ProgressRouteProp = RouteProp<RootStackParamList, 'ApplicationProgress'>;

type ScreenVariant = 'processing' | 'issued';

/** Application status per user – values will come from backend. */
export type ApplicationStatus =
  | 'in progress'
  | 'completed'
  | 'rejected'
  | 'action required';

/** User/applicant item for tabs – replace mock list with API response later. */
export type ApplicantItem = {
  id: string;
  name: string;
  applicationStatus: ApplicationStatus;
};

/** Mock applicants for tabs – replace with backend data (e.g. from useQuery). */
const mockApplicants: ApplicantItem[] = [
  { id: 'user-1', name: 'John Smith', applicationStatus: 'in progress' },
  { id: 'user-2', name: 'Jane Doe', applicationStatus: 'completed' },
  { id: 'user-3', name: 'Alex Johnson', applicationStatus: 'action required' },
  { id: 'user-4', name: 'Raone', applicationStatus: 'rejected' },
];

function getApplicantTabLabel(applicant: ApplicantItem): string {
  return applicant.name;
}

type ScreenData = {
  applicationId: string;
  variant: ScreenVariant;
  countryCode: string;
  destination: string;
  visaInfo: string;
  validityLabel: string;
  timeline: TimelineStep[];
  helpChannels: Parameters<typeof NeedHelpCard>[0]['channels'];
  footerLinks: string[];
  statusBanner: { variant: 'processing' | 'success'; title: string; subtitle: string };
  trackingDetails: Array<{ label: string; value: string }>;
  trackingInfoTitle?: string;
  trackingInfoSubtitle?: string;
};

const mockScreens: ScreenData[] = [
  {
    applicationId: 'applied-processing',
    variant: 'processing',
    countryCode: 'ae',
    destination: 'United Arab Emirates',
    visaInfo:
      'Tourist e-Visa  •  30 days stay  •  Single entry\n90 days within 180 days (rolling)',
    validityLabel: 'Validity: 60 days',
    statusBanner: {
      variant: 'processing',
      title: 'Your application is being processed.',
      subtitle: "We'll notify you of any updates.",
    },
    trackingDetails: [
      { label: 'Application ID', value: '30293-234' },
      { label: 'Submitted on', value: '25 Oct 2025' },
      { label: 'Estimated completion', value: 'Get it on 28 Oct 2025' },
      { label: 'Current status', value: 'Processing' },
    ],
    trackingInfoTitle:
      'Tracking times are estimates and may vary due to embassy processing.',
    trackingInfoSubtitle:
      'We’ll notify you if any additional documents are required.',
    timeline: [
      { id: 'created', title: 'Application created', date: '20 Oct 2025', status: 'completed' },
      { id: 'docs', title: 'Documents submitted', date: '25 Oct 2025', status: 'completed' },
      { id: 'pay', title: 'Payment received', date: '26 Oct 2025', status: 'completed' },
      { id: 'proc', title: 'Processing', date: '26 Oct 2025', status: 'current' },
      { id: 'decision', title: 'Decision pending', date: 'Upcoming', status: 'pending' },
      { id: 'issued', title: 'Visa issued', date: 'Get it on 28 Oct 2025', status: 'pending' },
    ],
    helpChannels: [
      {
        id: 'live_chat',
        title: 'Live chat',
        subtitle: 'Chat with our virtual assistant',
        icon: Images.liveChatIcon,
        backgroundColor: '#E8ECFF',
        iconwrapperColor: '#F4F6FF',
      },
      {
        id: 'whatsapp',
        title: 'WhatsApp',
        subtitle: 'Get help on click',
        icon: Images.whatsappIcon,
        backgroundColor: '#E6F6EE',
        iconwrapperColor: '#F0FFF1',
        phoneNumber: '918000123456',
      },
      {
        id: 'email',
        title: 'Email',
        subtitle: 'support@musafir.com',
        icon: Images.emailIcon,
        backgroundColor: '#F8E7E7',
        iconwrapperColor: '#FFF5F5',
        email: 'support@musafir.com',
      },
      {
        id: 'call',
        title: 'Call',
        subtitle: '+91 8000-123-456',
        icon: Images.phoneIcon,
        backgroundColor: '#E6F2FF',
        iconwrapperColor: '#EFF8FF',
        phoneNumber: '+918000123456',
      },
    ],
    footerLinks: ['Terms & Conditions', 'Refund Policy', 'Privacy Notice'],
  },
  {
    applicationId: 'applied-issued',
    variant: 'issued',
    countryCode: 'ae',
    destination: 'United Arab Emirates',
    visaInfo:
      'Tourist e-Visa  •  30 days stay  •  Single entry\n90 days within 180 days (rolling)',
    validityLabel: 'Validity: 60 days',
    statusBanner: {
      variant: 'success',
      title: 'Visa issued',
      subtitle: 'Your visa is approved and ready for download.',
    },
    trackingDetails: [
      { label: 'Application ID', value: '30293-234' },
      { label: 'Submitted on', value: '25 Oct 2025' },
      { label: 'Issued on', value: '28 Oct 2025' },
      { label: 'Current status', value: 'Visa issued' },
    ],
    trackingInfoTitle: 'Visa copy mailed on harsh@gmail.com',
    trackingInfoSubtitle:
      'Please print before travel. Contact us if any correction is required.',
    timeline: [
      { id: 'created', title: 'Application created', date: '20 Oct 2025', status: 'completed' },
      { id: 'docs', title: 'Documents submitted', date: '25 Oct 2025', status: 'completed' },
      { id: 'pay', title: 'Payment received', date: '26 Oct 2025', status: 'completed' },
      { id: 'proc', title: 'Processing', date: '27 Oct 2025', status: 'completed' },
      { id: 'issued', title: 'Visa issued', date: 'Sent mail on 28 Oct 2025', status: 'completed' },
    ],
    helpChannels: [
      {
        id: 'live_chat',
        title: 'Live chat',
        subtitle: 'Chat with our virtual assistant',
        icon: Images.liveChatIcon,
        backgroundColor: '#E8ECFF',
        iconwrapperColor: '#F4F6FF',
      },
      {
        id: 'whatsapp',
        title: 'WhatsApp',
        subtitle: 'Get help on click',
        icon: Images.whatsappIcon,
        backgroundColor: '#E6F6EE',
        iconwrapperColor: '#F0FFF1',
        phoneNumber: '918000123456',
      },
      {
        id: 'email',
        title: 'Email',
        subtitle: 'support@musafir.com',
        icon: Images.emailIcon,
        backgroundColor: '#F8E7E7',
        iconwrapperColor: '#FFF5F5',
        email: 'support@musafir.com',
      },
      {
        id: 'call',
        title: 'Call',
        subtitle: '+91 8000-123-456',
        icon: Images.phoneIcon,
        backgroundColor: '#E6F2FF',
        iconwrapperColor: '#EFF8FF',
        phoneNumber: '+918000123456',
      },
    ],
    footerLinks: ['Terms & Conditions', 'Refund Policy', 'Privacy Notice'],
  },
];

 const mockApplicationDetails: any = {
  "id": "mock-1",
  "name": "Harsh Chaudhari",
  "passport": {
      "fullName": "Harsh Chaudhari",
      "nationality": "Emirati",
      "passportNumber": "M7654321",
      "passportExpiry": "09 Sep 2026",
      "dateOfBirth": "09 Sep 1996"
  },
  "documents": {
      "passport-photo": {
          "name": "passport_img-D005DEC4-B909-4D18-8A2A-C0F5DDCA2B76.JPG",
          "uri": "https://c7.alamy.com/comp/2EXWX1C/passport-sample-data-personal-page-female-international-passport-with-photo-identity-biometric-control-document-vector-template-illustration-document-legal-id-female-international-page-2EXWX1C.jpg",
          "type": "image"
      },
      "bank-statement": {
          "name": "passport_img-D005DEC4-B909-4D18-8A2A-C0F5DDCA2B76.JPG",
          "uri": "https://c7.alamy.com/comp/2EXWX1C/passport-sample-data-personal-page-female-international-passport-with-photo-identity-biometric-control-document-vector-template-illustration-document-legal-id-female-international-page-2EXWX1C.jpg",
          "type": "image"
      }
  },
  "personal": {}
}

export default function ApplicationProgressScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<ProgressRouteProp>();

  // Uses your existing `applicationId` param to choose between the 2 screen variants.
  const applicationId = route.params?.applicationId ?? 'applied-processing';

  const details = useMemo(() => {
    return mockScreens.find(s => s.applicationId === applicationId) ?? mockScreens[0];
  }, [applicationId]);

  // Applicants for tabs – replace with backend data when ready (e.g. useState + useEffect/useQuery).
  const applicants = useMemo(() => mockApplicants, []);

  const [activeTab, setActiveTab] = useState(0);
  const [trackingSheetOpen, setTrackingSheetOpen] = useState(false);
  const [paymentSummaryModalOpen, setPaymentSummaryModalOpen] = useState(false);
  const [insuranceModalOpen, setInsuranceModalOpen] = useState(false);
  const [applicationDetailsModalOpen, setApplicationDetailsModalOpen] = useState(false);

  const selectedApplicant = applicants[activeTab] ?? applicants[0];

  // Reset local UI state when screen refocuses (helps when navigating between variants).
  useFocusEffect(
    useCallback(() => {
      setActiveTab(0);
      setTrackingSheetOpen(false);
      setPaymentSummaryModalOpen(false);
      setInsuranceModalOpen(false);
      return undefined;
    }, [applicationId]),
  );

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#E9F2F6', 'rgba(230,242,255,0.6)', 'rgba(230,242,255,0)']}
        style={styles.topShadow}
      />
      <View style={{backgroundColor: 'transparent'}}>

      <View style={styles.header}>
        <TouchableOpacity
          accessibilityRole="button"
          onPress={() => navigation.goBack()}
        >
          <Image source={Images.arrowLeftIcon} style={styles.backIcon} />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>{t('order_details')}</Text>
        </View>
        <View style={{ width: ScaleFont(24) }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <OrderDetailsTopCard
          countryCode={details.countryCode}
          destination={details.destination}
          visaInfo={details.visaInfo}
          validityLabel={details.validityLabel}
        />

        <QuickActionsRow
          onPressPaymentSummary={() => setPaymentSummaryModalOpen(true)}
          onPressInsurance={() => setInsuranceModalOpen(true)}
          insuranceDisabled={selectedApplicant.applicationStatus === 'rejected'}
        />

        <ApplicationTabs
          label={t('applications')}
          tabs={applicants.map(getApplicantTabLabel)}
          tabStatuses={applicants.map(a => a.applicationStatus)}
          activeIndex={activeTab}
          onChange={setActiveTab}
        />

        {(() => {
          const status = selectedApplicant.applicationStatus;
          const isProcessing = status === 'in progress';
          const isCompleted = status === 'completed';
          const isRejected = status === 'rejected';
          const isActionRequired = status === 'action required';
          const bannerVariant: 'processing' | 'success' | 'action_required' | 'rejected' =
            isRejected ? 'rejected' : isActionRequired ? 'action_required' : isProcessing ? 'processing' : isCompleted ? 'success' : 'processing';
          const bannerTitle =
            isProcessing
              ? 'Visa processing'
              : isCompleted
                ? 'Application completed.'
                : isActionRequired
                  ? 'Action Required'
                  : isRejected
                    ? 'Application not approved'
                    : details.statusBanner.title;
          const bannerSubtitle =
            isProcessing
              ? 'Visa is under process will be delivered very soon'
              : isCompleted
                ? 'Visa has been issued.'
                : isActionRequired
                  ? 'Please complete the pending items to avoid delay in processing'
                  : isRejected
                    ? 'Unfortunately, your visa application was not approved.'
                    : details.statusBanner.subtitle;

          return(
          <>
            {isCompleted ? (
              <>
                <CongratulationsBanner />
                <TrackingDetailsVisaCard
                  title={t('tracking_details')}
                  actionLabel={t('track_visa')}
                  onPressAction={() => setTrackingSheetOpen(true)}
                  rows={[
                    { label: 'Visa Number', value: 'AE2025-10934' },
                    { label: 'Issue Date', value: '26 Oct 2025' },
                    { label: 'Expiry Date', value: '25 Jan 2026' },
                    { label: 'Validity', value: '60 days from issue' },
                  ]}
                  issuedBy="Issued by: GDRFA, United Arab Emirates"
                  infoTitle="Visa copy mailed on john@gmail.com"
                  infoSubtitle="Please print before travel. Contact us if any correction is required."
                />
              </>
            ) : isProcessing ? (
              <>
                <StatusBanner
                  variant="processing"
                  title={bannerTitle}
                  subtitle={bannerSubtitle}
                />
                <TrackingDetailsInProgressCard
                  title={t('tracking_details')}
                  actionLabel={t('track_visa')}
                  onPressAction={() => setTrackingSheetOpen(true)}
                  infoTitle="Your application is being processed."
                  infoSubtitle="We'll notify you of any updates."
                />
              </>
            ) : isRejected ? (
              <>
                <StatusBanner
                  variant="rejected"
                  title={bannerTitle}
                  subtitle={bannerSubtitle}
                  onTalkToAgent={() => Linking.openURL('tel:+918000123456')}
                  onAskAI={() => navigation.navigate('InspireScreen', { fromLauncher: false })}
                />
                <RejectedTrackingCard
                  title={t('tracking_details')}
                  actionLabel={t('track_visa')}
                  onPressAction={() => setTrackingSheetOpen(true)}
                  reasonDescription="Travel history not sufficient."
                />
              </>
            ) : (
              <>
                <StatusBanner
                  variant={bannerVariant}
                  title={bannerTitle}
                  subtitle={bannerSubtitle}
                />
                <TrackingDetailsDocumentsCard
                  title={t('tracking_details')}
                  actionLabel={t('track_visa')}
                  onPressAction={() => setTrackingSheetOpen(true)}
                  items={[
                    {
                      id: 'passport',
                      title: 'Passport copy.pdf',
                      reason: 'Reason for this\nin 2 liner',
                      actions: ['edit'],
                    },
                    {
                      id: 'photo',
                      title: 'Photograph.jpg',
                      reason: 'Reason for this\nin 2 liner',
                      actions: ['view', 'edit'],
                    },
                    {
                      id: 'salary',
                      title: 'Salary certificate.pdf',
                      reason: 'Reason for this\nin 2 liner',
                      actions: ['view', 'edit'],
                    },
                  ]}
                  bannerText="Get it on 28 Oct 2025. If you submit documents before 25 Oct 2025, 1pm IST."
                />
              </>
            )}
            <SimpleLinkCard title={t('applications_details')} actionLabel="View" onPressAction={() => setApplicationDetailsModalOpen(true)} />
          </>
        )})()}

        <NeedHelpCard channels={details.helpChannels} />
        <FooterLinksRow links={details.footerLinks} />
      {selectedApplicant.applicationStatus === 'completed' && (
        <CompletedFooterButtons
          onEmailVisa={() => {}}
          onDownloadVisa={() => {}}
        />
      )}
      </ScrollView>


      <PaymentSummaryModal
        visible={paymentSummaryModalOpen}
        onClose={() => setPaymentSummaryModalOpen(false)}
        onDownloadReceipt={() => setPaymentSummaryModalOpen(false)}
      />

      <SelectInsuranceModal
        visible={insuranceModalOpen}
        onClose={() => setInsuranceModalOpen(false)}
        defaultSelectedId={undefined}
        onContinue={() => setInsuranceModalOpen(false)}
      />

      <TrackingDetailsBottomSheet
        visible={trackingSheetOpen}
        onClose={() => setTrackingSheetOpen(false)}
        steps={details.timeline}
        infoTitle={details.trackingInfoTitle}
        infoSubtitle={details.trackingInfoSubtitle}
        ctaLabel={t('got_it')}
        onPressCTA={() => setTrackingSheetOpen(false)}
      />

        <ApplicationDetailsReviewModal
          visible={applicationDetailsModalOpen}
          onClose={() => setApplicationDetailsModalOpen(false)}
          itinerary={{country: 'United Arab Emirates', visaType: 'Tourist e-Visa', dates: '09 Sep 2026', reason: 'Business'}}
          insuranceType="Medical Insurance"
          onEditSection={()=>{}}
          traveler={mockApplicationDetails}
          allowEdit={false}
        />
    </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF', paddingBottom: ScaleFont(60) },
  topShadow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: ScaleFont(200),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: ScaleFont(28),
    paddingTop: Platform.OS === 'ios' ? ScaleFont(25) : ScaleFont(35),
    paddingBottom: ScaleFont(16),
    backgroundColor: 'transparent',
    zIndex: 2,
  },
  headerTitleContainer: { flex: 1, alignItems: 'center' },
  backIcon: { width: ScaleFont(24), height: ScaleFont(24), resizeMode: 'contain' },
  headerTitle: {
    fontFamily: Fonts.PoppinsSemiBold,
    color: '#00366B',
    fontSize: ScaleFont(16),
  },
  scrollContent: {
    paddingTop: ScaleFont(6),
    paddingBottom: ScaleFont(28),
  },
  scrollContentWithFooter: {
    paddingBottom: ScaleFont(100),
  },
});
