import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  Platform,
  ScrollView,
  Share,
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
import ReactNativeBlobUtil from 'react-native-blob-util';

import { Fonts } from '../common/Fonts';
import { ScaleFont } from '../common/ScaleFonts';
import { Images } from '../assets/images';
import { RootStackParamList } from '../navigations/AppNavigator';

import {
  ApplicationTabs,
  CompletedFooterButtons,
  CongratulationsBanner,
  FooterLinksRow,
  InsuranceDetailsCard,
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
import { downloadReceiptAsPdf } from './applicationProgress/receiptPdf';
import { t } from 'i18next';
import { TrackingDetailsDocumentsCard } from './ApplicationProgressScreenComponents';
import { SafeAreaView } from 'react-native-safe-area-context';
import ApplicationDetailsReviewModal from '../components/application/applicationComponents/ApplicationDetailsReviewModal';
import CommonToast from '../common/CommonToast';
import { BannerVariant, TabStatus } from './applicationProgress/ApplicationTabs';
import { AppColors } from '../common/Colors';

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
  { id: 'user-1', name: 'John Smith', applicationStatus: TabStatus.IN_PROGRESS },
  { id: 'user-2', name: 'Jane Doe', applicationStatus: TabStatus.COMPLETED },
  { id: 'user-3', name: 'Alex Johnson', applicationStatus: TabStatus.ACTION_REQUIRED },
  { id: 'user-4', name: 'Raone', applicationStatus: TabStatus.REJECTED },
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

export default function ApplicationProgressScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<ProgressRouteProp>();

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
        title: '',
        subtitle: t('we_ll_notify_you_of_any_updates'),
      },
      trackingDetails: [
        { label: t('application_id'), value: '30293-234' },
        { label: t('submitted_on'), value: '25 Oct 2025' },
        { label: t('estimated_completion'), value: t('get_it_on_short', { date: '28 Oct 2025' }) },
        { label: t('current_status'), value: t('processing') },
      ],
      trackingInfoTitle:
        t('tracking_times_are_estimates_and_may_vary_due_to_embassy_processing'),
      trackingInfoSubtitle:
        t('we_ll_notify_you_if_any_additional_documents_are_required'),
      timeline: [
        { id: 'created', title: t('application_created'), date: '20 Oct 2025', status: 'completed' },
        { id: 'docs', title: t('documents_submitted'), date: '25 Oct 2025', status: 'completed' },
        { id: 'pay', title: t('payment_received'), date: '26 Oct 2025', status: 'completed' },
        { id: 'proc', title: t('processing'), date: '26 Oct 2025', status: 'current' },
        { id: 'decision', title: t('decision_pending'), date: t('upcoming'), status: 'pending' },
        { id: 'issued', title: t('visa_issued'), date: t('get_it_on_short', { date: '28 Oct 2025' }), status: 'pending' },
      ],
      helpChannels: [
        {
          id: 'live_chat',
          title: t('live_chat'),
          subtitle: t('chat_with_our_virtual_assistant'),
          icon: Images.liveChatIcon,
          backgroundColor: AppColors.blue_078,
          iconwrapperColor: AppColors.white_032,
        },
        {
          id: 'whatsapp',
          title: t('whatsapp'),
          subtitle: t('get_help_on_click'),
          icon: Images.whatsappIcon,
          backgroundColor: AppColors.green_001,
          iconwrapperColor: AppColors.green_006,
          phoneNumber: '918000123456',
        },
        {
          id: 'email',
          title: t('email'),
          subtitle: 'support@musafir.com',
          icon: Images.emailIcon,
          backgroundColor: AppColors.red_001,
          iconwrapperColor: AppColors.red_014,
          email: 'support@musafir.com',
        },
        {
          id: 'call',
          title: t('call'),
          subtitle: '+91 8000-123-456',
          icon: Images.phoneIcon,
          backgroundColor: AppColors.blue_002,
          iconwrapperColor: AppColors.blue_044,
          phoneNumber: '+918000123456',
        },
      ],
      footerLinks: [t('terms_and_conditions'), t('refund_policy'), t('privacy_notice')],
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
        title: t('visa_issued'),
        subtitle: t('your_visa_is_approved_and_ready_for_download'),
      },
      trackingDetails: [
        { label: t('application_id'), value: '30293-234' },
        { label: t('submitted_on'), value: '25 Oct 2025' },
        { label: t('issued_on'), value: '28 Oct 2025' },
        { label: t('current_status'), value: t('visa_issued') },
      ],
      trackingInfoTitle: t('visa_copy_emailed_on', { email: 'harsh@gmail.com' }),
      trackingInfoSubtitle:
        t('please_print_before_travel_contact_us_if_any_correction_is_required'),
      timeline: [
        { id: 'created', title: t('application_created'), date: '20 Oct 2025', status: 'completed' },
        { id: 'docs', title: t('documents_submitted'), date: '25 Oct 2025', status: 'completed' },
        { id: 'pay', title: t('payment_received'), date: '26 Oct 2025', status: 'completed' },
        { id: 'proc', title: t('processing'), date: '27 Oct 2025', status: 'completed' },
        { id: 'issued', title: t('visa_issued'), date: t('sent_mail_on', { date: '28 Oct 2025' }), status: 'completed' },
      ],
      helpChannels: [
        {
          id: 'live_chat',
          title: t('live_chat'),
          subtitle: t('chat_with_our_virtual_assistant'),
          icon: Images.liveChatIcon,
          backgroundColor: AppColors.blue_078,
          iconwrapperColor: AppColors.white_032,
        },
        {
          id: 'whatsapp',
          title: t('whatsapp'),
          subtitle: t('get_help_on_click'),  
          icon: Images.whatsappIcon,
          backgroundColor: AppColors.green_001,
          iconwrapperColor: AppColors.green_006,
          phoneNumber: '918000123456',
        },
        {
          id: 'email',
          title: t('email'),
          subtitle: 'support@musafir.com',
          icon: Images.emailIcon,
          backgroundColor: AppColors.red_001,
          iconwrapperColor: AppColors.red_014,
          email: 'support@musafir.com',
        },
        {
          id: 'call',
          title: t('call'),
          subtitle: '+91 8000-123-456',
          icon: Images.phoneIcon,
          backgroundColor: AppColors.blue_002,
          iconwrapperColor: AppColors.blue_044,
          phoneNumber: '+918000123456',
        },
      ],
      footerLinks: [t('terms_and_conditions'), t('refund_policy'), t('privacy_notice')],
    },
  ];

  const mockApplicationDetails = useMemo(
    () =>
      ({
        id: 'mock-1',
        name: 'Harsh Chaudhari',
        passport: {
          fullName: 'Harsh Chaudhari',
          nationality: 'Emirati',
          passportNumber: 'M7654321',
          passportExpiry: '09 Sep 2026',
          dateOfBirth: '09 Sep 1996',
        },
        documents: {
          'passport-photo': {
            name: 'passport_img-D005DEC4-B909-4D18-8A2A-C0F5DDCA2B76.JPG',
            uri: 'https://c7.alamy.com/comp/2EXWX1C/passport-sample-data-personal-page-female-international-passport-with-photo-identity-biometric-control-document-vector-template-illustration-document-legal-id-female-international-page-2EXWX1C.jpg',
            type: 'image',
          },
          'bank-statement': {
            name: 'passport_img-D005DEC4-B909-4D18-8A2A-C0F5DDCA2B76.JPG',
            uri: 'https://c7.alamy.com/comp/2EXWX1C/passport-sample-data-personal-page-female-international-passport-with-photo-identity-biometric-control-document-vector-template-illustration-document-legal-id-female-international-page-2EXWX1C.jpg',
            type: 'image',
          },
        },
        personal: {},
      }) as any,
    [t],
  );

  // Uses your existing `applicationId` param to choose between the 2 screen variants.
  const applicationId = route.params?.applicationId ?? 'applied-processing';
  const applicationType = route.params?.type! ?? '';
  const scrollViewRef = useRef<ScrollView>(null);
  const details = useMemo(() => {
    return mockScreens.find(s => s.applicationId === applicationId) ?? mockScreens[0];
  }, [applicationId]);

  // Applicants for tabs – replace with backend data when ready (e.g. useState + useEffect/useQuery).
  const applicants = useMemo(() => mockApplicants, []);
  const [activeTab, setActiveTab] = useState(() => {
    const idx = applicants.findIndex(
      a => a.id === applicationId || a.name === applicationId,
    );
    return idx >= 0 ? idx : 0;
  });

  // Sync `activeTab` only when we land on this screen with a different `applicationId` (e.g. from notification).
  // Do not include `activeTab` in deps so user can switch tabs without being forced back.
  useEffect(() => {
    if (!applicationId) return;
    const idx = applicants.findIndex(a => a.id === applicationId || a.name === applicationId);
    if (idx >= 0) {
      setActiveTab(idx);
    }
  }, [applicationId, applicants]);
  const [trackingSheetOpen, setTrackingSheetOpen] = useState(false);
  const [paymentSummaryModalOpen, setPaymentSummaryModalOpen] = useState(false);
  const [insuranceModalOpen, setInsuranceModalOpen] = useState(false);
  const [applicationDetailsModalOpen, setApplicationDetailsModalOpen] = useState(false);
  // Toast state
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>(
    'success',
  );

  const selectedApplicant = applicants[activeTab] ?? applicants[0];

  // Payment summary data used by modal and PDF receipt (replace with API data when ready).
  const paymentSummaryData = useMemo(
    () => ({
      lineItems: [
        { label: 'Adult traveler (2)', value: '₹2600 * 2 = ₹5200' },
        { label: 'Child traveler (1)', value: '₹1600' },
        { label: 'Insurance (2)', value: '₹600 * 2 = ₹1200' },
        { label: 'Government fees', value: '₹3200' },
        { label: 'Service/platform fees', value: '₹800' },
        { label: 'Taxes (5%)', value: '₹200' },
      ],
      totalValue: '₹12200',
    }),
    [],
  );

  const handleShowToast = useCallback((
    message: string,
    type: 'success' | 'error' | 'info',
  ) => {
    setToastMessage(message);
    setToastType(type);
    setToastVisible(true);
  }, []);

  const handleToastHide = () => {
    setToastVisible(false);
  };

  const handleDownloadReceipt = useCallback(async () => {
    const result = await downloadReceiptAsPdf(
      paymentSummaryData.lineItems,
      paymentSummaryData.totalValue,
      { title: t('payment_summary'), totalLabel: t('total_text') },
    );
    setPaymentSummaryModalOpen(false);
    if (result.success) {
      handleShowToast(Platform.OS === 'android' ? 'Receipt saved to Downloads.' : 'Receipt saved to your device.', 'info');   
    } else {
      console.log('Download failed', result.error ?? 'Could not create PDF.');
    }
  }, [paymentSummaryData.lineItems, paymentSummaryData.totalValue]);

  // Reset local UI state when screen refocuses (helps when navigating between variants).
  useFocusEffect(
    useCallback(() => {
      setTrackingSheetOpen(false);
      setPaymentSummaryModalOpen(false);
      setInsuranceModalOpen(false);
      return undefined;
    }, [applicationId]),
  );

  const downloadFile = () => {
    const fileUrl =
      'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf';
  
    const { config, fs } = ReactNativeBlobUtil;
  
    const uniqueId = `${Date.now()}_${Math.random()
      .toString(36)
      .substring(2, 10)}`;
  
    const fileName = `visa_${uniqueId}.pdf`;
  
    const path =
      Platform.OS === 'ios'
        ? `${fs.dirs.DocumentDir}/${fileName}`
        : undefined;
  
    config({
      fileCache: true,
      path,
    })
      .fetch('GET', fileUrl)
      .then(async res => {
        const filePath = res.path();
        const cleanPath = filePath.replace(/^file:\/\//, '');
  
        if (Platform.OS === 'android') {
          if (ReactNativeBlobUtil.MediaCollection?.copyToMediaStore) {
            try {
              await ReactNativeBlobUtil.MediaCollection.copyToMediaStore(
                {
                  name: fileName,
                  parentFolder: '',
                  mimeType: 'application/pdf',
                },
                'Download',
                cleanPath,
              );
  
              handleShowToast(
                'Receipt saved to Downloads.',
                'info',
              );
            } catch (e) {
              console.warn('copyToMediaStore', e);
              handleShowToast(
                'Download failed. Please try again.',
                'error',
              );
            }
          }
        } else {
          // iOS — Open Share Sheet
          await Share.share({
            url: `file://${filePath}`,
            title: 'Receipt',
          });
  
          // handleShowToast(
          //   'Select "Save to Files" to store the receipt.',
          //   'info',
          // );
        }
      })
      .catch(error => {
        console.log(error);
        handleShowToast(
          'Download failed. Please try again.',
          'error',
        );
      });
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={[AppColors.blue_006, AppColors.white_033, AppColors.black_051]}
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
        ref={scrollViewRef}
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
          const isProcessing = status === TabStatus.IN_PROGRESS;
          const isCompleted = status === TabStatus.COMPLETED;
          const isRejected = status === TabStatus.REJECTED;
          const isActionRequired = status === TabStatus.ACTION_REQUIRED;
          const bannerVariant: BannerVariant =
            isRejected ? BannerVariant.REJECTED : isActionRequired ? BannerVariant.ACTION_REQUIRED : isProcessing ? BannerVariant.PROCESSING : isCompleted ? BannerVariant.SUCCESS : BannerVariant.PROCESSING;
          const bannerTitle =
            isProcessing
              ? t('visa_processing')
              : isCompleted
                ? t('application_complete')
                : isActionRequired
                  ? t('action_required')
                  : isRejected
                    ? t('application_not_approved')
                    : details.statusBanner.title;
          const bannerSubtitle =
            isProcessing
              ? t('visa_is_under_process_will_be_delivered_very_soon')
              : isCompleted
                ? t('visa_has_been_issued')
                : isActionRequired
                  ? t('please_complete_the_pending_items_to_avoid_delay_in_processing')
                  : isRejected
                    ? t('unfortunately_your_visa_application_was_not_approved')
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
                    { label: t('visa_number'), value: 'AE2025-10934' },
                    { label: t('issue_date'), value: '26 Oct 2025' },
                    { label: t('expiry_date'), value: '25 Jan 2026' },
                    { label: t('validity_visa'), value: '60 days from issue' },
                  ]}
                  issuedBy={t('issued_by', { issuer: 'GDRFA', country: 'United Arab Emirates' })}
                  infoTitle={t('visa_copy_emailed_on', { email: 'john@gmail.com' })}
                  infoSubtitle={t('please_print_before_travel_contact_us_if_any_correction_is_required')}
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
                  infoTitle={''}
                  infoSubtitle={t('we_ll_notify_you_of_any_updates')}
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
                  bannerText={t('get_it_on', { date: '28 Oct 2025', time: '1pm' })}
                />
              </>
            )}
            <SimpleLinkCard title={t('applications_details')} actionLabel={t('view')} onPressAction={() => setApplicationDetailsModalOpen(true)} />
            {selectedApplicant.applicationStatus === 'completed' && (
              <View
                onLayout={(e) => {
                  if (applicationType === 'insurance') {
                    const y = e.nativeEvent.layout.y;
                    scrollViewRef.current?.scrollTo({ y, animated: true });
                  }
                }}
              >
                <InsuranceDetailsCard
                  title={t('insurance_details')}
                  actionLabel={t('download')}
                  onPressAction={downloadFile}
                  rows={[
                    { label: t('insurance_type'), value: 'Gold package' },
                    { label: t('provider'), value: 'Dubai insurance' },
                    { label: t('reference'), value: 'A432324' },
                    { label: t('status'), value: 'Completed', isStatus: true },
                  ]}
                />
              </View>
            )}
          </>
        )})()}

        <NeedHelpCard channels={details.helpChannels} />
        <FooterLinksRow links={details.footerLinks} />
      {selectedApplicant.applicationStatus === 'completed' && (
        <CompletedFooterButtons
          onEmailVisa={() => {Linking.openURL(`mailto:support@musafir.com`).catch((e) => {console.log(e);});}}
          onDownloadVisa={downloadFile}
        />
      )}
      </ScrollView>


      <PaymentSummaryModal
        visible={paymentSummaryModalOpen}
        onClose={() => setPaymentSummaryModalOpen(false)}
        lineItems={paymentSummaryData.lineItems}
        totalValue={paymentSummaryData.totalValue}
        onDownloadReceipt={handleDownloadReceipt}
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
          onDownloadPDF={downloadFile}
        />
        <CommonToast
        visible={toastVisible}
        type={toastType}
        message={toastMessage}
        onHide={handleToastHide}
      />
    </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: AppColors.white, paddingBottom: ScaleFont(60) },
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
    color: AppColors.blue_003,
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
