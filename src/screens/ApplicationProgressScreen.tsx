import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Platform,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { ScaleFont } from '../common/ScaleFonts';
import { Fonts } from '../common/Fonts';
import { RootStackParamList } from '../navigations/AppNavigator';

type NavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'ApplicationProgress'
>;

type ProgressRouteProp = RouteProp<RootStackParamList, 'ApplicationProgress'>;

type TimelineStatus = 'completed' | 'current' | 'pending' | 'issue';

interface TimelineStep {
  id: string;
  title: string;
  date?: string;
  helperText?: string;
  status: TimelineStatus;
}

type DocumentStatus = 'submitted' | 'missing';

interface DocumentItem {
  id: string;
  name: string;
  status: DocumentStatus;
  detail: string;
  thumbnail?: any;
}

interface ApplicantInfoBlock {
  label: string;
  value: string;
}

interface HelpChannel {
  id: string;
  title: string;
  subtitle: string;
  icon: any;
  backgroundColor: string;
}

interface CTAButton {
  id: string;
  label: string;
  variant: 'primary' | 'secondary';
  type: 'email' | 'download' | 'applyAgain' | 'contactSupport' | 'proceed';
}

type ProgressStatus =
  | 'processing'
  | 'action_required'
  | 'visa_issued'
  | 'visa_rejected';

interface ApplicationProgressDetail {
  id: string;
  applicationId: string;
  status: ProgressStatus;
  countryCode: string;
  destination: string;
  visaInfo: string;
  validityLabel: string;
  alertBanner?: {
    type: 'info' | 'danger';
    title: string;
    message: string;
  };
  hero?: {
    icon: 'success' | 'error';
    title: string;
    description: string;
    gradient: string[];
  };
  reasonCard?: {
    title: string;
    description: string;
  };
  infoBanner?: {
    type: 'info' | 'success';
    title: string;
    subtitle?: string;
  };
  documents: {
    title: string;
    statusLabel?: string;
    items: DocumentItem[];
  };
  timeline: TimelineStep[];
  applicantInfo: ApplicantInfoBlock[];
  paymentSummary: ApplicantInfoBlock[];
  helpChannels: HelpChannel[];
  footerLinks: string[];
  ctas?: CTAButton[];
}

const PAYMENT_METHOD_PLACEHOLDER = 'Visa credit card';

const mockProgressDetails: ApplicationProgressDetail[] = [
  {
    id: 'processing',
    applicationId: 'applied-processing',
    status: 'processing',
    countryCode: 'ae',
    destination: 'United Arab Emirates',
    visaInfo: 'Tourist e-Visa  •  30 days stay  •  Single entry\n90 days within 180 days (rolling)',
    validityLabel: 'Validity: 60 days',
    alertBanner: undefined,
    infoBanner: {
      type: 'info',
      title: 'Your application is being processed.',
      subtitle: "We'll notify you of any updates.",
    },
    documents: {
      title: 'Documents & actions',
      items: [
        {
          id: 'passport',
          name: 'Passport copy.pdf',
          status: 'submitted',
          detail: 'Submitted 25 Oct 2025',
          thumbnail: require('../assets/sample_stamp.png'),
        },
        {
          id: 'photo',
          name: 'Photograph.jpg',
          status: 'submitted',
          detail: 'Submitted 25 Oct 2025',
          thumbnail: require('../assets/sample_visa.jpg'),
        },
        {
          id: 'salary',
          name: 'Salary certificate.pdf',
          status: 'submitted',
          detail: 'Submitted 25 Oct 2025',
          thumbnail: require('../assets/sample_country_img.jpg'),
        },
      ],
    },
    timeline: [
      {
        id: 'created',
        title: 'Application created',
        date: '20 Oct 2025',
        status: 'completed',
      },
      {
        id: 'documents',
        title: 'Documents submitted',
        date: '25 Oct 2025',
        status: 'completed',
      },
      {
        id: 'payment',
        title: 'Payment received',
        date: '26 Oct 2025',
        status: 'completed',
      },
      {
        id: 'processing',
        title: 'Processing',
        date: '26 Oct 2025',
        status: 'current',
      },
      {
        id: 'decision',
        title: 'Decision Pending',
        date: 'Upcoming',
        status: 'pending',
      },
      {
        id: 'issued',
        title: 'Visa Issued',
        date: 'Get it on 28 Oct 2025',
        status: 'pending',
      },
    ],
    applicantInfo: [
      { label: 'Full name', value: 'Jane smith' },
      { label: 'Email address', value: 'jane.smith@email.com' },
      { label: 'Phone', value: '+971 50 123 4567' },
      { label: 'Date of birth', value: '12 Apr 1990' },
      { label: 'Purpose', value: 'Tourism' },
      { label: 'Expected arrival', value: '10 Nov 2025' },
      { label: 'Duration', value: '30 days' },
    ],
    paymentSummary: [
      { label: 'Payment ID', value: '30293-234' },
      { label: 'Paid on', value: '26 Oct 2025' },
      { label: 'Amount', value: 'AED 385' },
      { label: 'Payment method', value: PAYMENT_METHOD_PLACEHOLDER },
    ],
    helpChannels: [
      {
        id: 'whatsapp',
        title: 'WhatsApp',
        subtitle: 'Get instant help',
        icon: require('../assets/whatsapp.png'),
        backgroundColor: '#E7F7EE',
      },
      {
        id: 'email',
        title: 'Email',
        subtitle: 'support@musafir.com',
        icon: require('../assets/email.png'),
        backgroundColor: '#FEECEC',
      },
      {
        id: 'call',
        title: 'Call',
        subtitle: '+91 8000-123-456',
        icon: require('../assets/phone.png'),
        backgroundColor: '#EAF4FF',
      },
    ],
    footerLinks: ['Terms & Conditions', 'Refund Policy', 'Privacy Notice'],
  },
  {
    id: 'action-required',
    applicationId: 'applied-action',
    status: 'action_required',
    countryCode: 'ae',
    destination: 'United Arab Emirates',
    visaInfo: 'Tourist e-Visa  •  30 days stay  •  Single entry\n90 days within 180 days (rolling)',
    validityLabel: 'Validity: 60 days',
    alertBanner: {
      type: 'danger',
      title: 'Action Required',
      message: 'Please complete the pending items to avoid delay in processing',
    },
    infoBanner: undefined,
    documents: {
      title: 'Documents & actions',
      statusLabel: 'Action needed',
      items: [
        {
          id: 'passport',
          name: 'Passport copy.pdf',
          status: 'missing',
          detail: 'Missing info',
          thumbnail: require('../assets/passport.png'),
        },
        {
          id: 'photo',
          name: 'Photograph.jpg',
          status: 'missing',
          detail: 'Missing info',
          thumbnail: require('../assets/sample_visa.jpg'),
        },
        {
          id: 'salary',
          name: 'Salary certificate.pdf',
          status: 'missing',
          detail: 'Missing info',
          thumbnail: require('../assets/sample_country_img.jpg'),
        },
      ],
    },
    timeline: [
      {
        id: 'created',
        title: 'Application created',
        date: '20 Oct 2025',
        status: 'completed',
      },
      {
        id: 'documents',
        title: 'Documents submitted',
        date: '20 Oct 2025',
        helperText: 'Action needed',
        status: 'issue',
      },
      {
        id: 'payment',
        title: 'Payment received',
        date: '26 Oct 2025',
        status: 'completed',
      },
      {
        id: 'processing',
        title: 'Processing',
        date: 'Upcoming',
        status: 'pending',
      },
      {
        id: 'decision',
        title: 'Decision Pending',
        date: 'Upcoming',
        status: 'pending',
      },
      {
        id: 'issued',
        title: 'Visa Issued',
        date: 'Get it on 28 Oct 2025',
        status: 'pending',
      },
    ],
    applicantInfo: [
      { label: 'Full name', value: 'Jane smith' },
      { label: 'Email address', value: 'jane.smith@email.com' },
      { label: 'Phone', value: '+971 50 123 4567' },
      { label: 'Date of birth', value: '12 Apr 1990' },
      { label: 'Purpose', value: 'Tourism' },
      { label: 'Expected arrival', value: '10 Nov 2025' },
      { label: 'Duration', value: '30 days' },
    ],
    paymentSummary: [
      { label: 'Payment ID', value: '30293-234' },
      { label: 'Paid on', value: '26 Oct 2025' },
      { label: 'Amount', value: 'AED 385' },
      { label: 'Payment method', value: PAYMENT_METHOD_PLACEHOLDER },
    ],
    helpChannels: [
      {
        id: 'whatsapp',
        title: 'WhatsApp',
        subtitle: 'Get instant help',
        icon: require('../assets/whatsapp.png'),
        backgroundColor: '#E7F7EE',
      },
      {
        id: 'email',
        title: 'Email',
        subtitle: 'support@musafir.com',
        icon: require('../assets/email.png'),
        backgroundColor: '#FEECEC',
      },
      {
        id: 'call',
        title: 'Call',
        subtitle: '+91 8000-123-456',
        icon: require('../assets/phone.png'),
        backgroundColor: '#EAF4FF',
      },
    ],
    footerLinks: ['Terms & Conditions', 'Refund Policy', 'Privacy Notice'],
    ctas: [
      {
        id: 'proceed',
        label: 'Proceed to complete application',
        variant: 'primary',
        type: 'proceed',
      },
    ],
  },
  {
    id: 'issued',
    applicationId: 'applied-issued',
    status: 'visa_issued',
    countryCode: 'ae',
    destination: 'United Arab Emirates',
    visaInfo: 'Tourist e-Visa  •  30 days stay  •  Single entry\n90 days within 180 days (rolling)',
    validityLabel: 'Validity: 60 days',
    hero: {
      icon: 'success',
      title: 'Congratulations!',
      description: 'Your visa is approved and ready for download.',
      gradient: ['#E3F9EF', '#FFFFFF'],
    },
    infoBanner: {
      type: 'success',
      title: 'Visa copy mailed on harsh@gmail.com',
      subtitle:
        'Please print before travel. Contact us if any correction is required.',
    },
    documents: {
      title: 'Visa details',
      items: [
        {
          id: 'visa-number',
          name: 'Visa Number',
          status: 'submitted',
          detail: 'AE2025-10934',
        },
        {
          id: 'issue-date',
          name: 'Issue Date',
          status: 'submitted',
          detail: '26 Oct 2025',
        },
        {
          id: 'expiry-date',
          name: 'Expiry Date',
          status: 'submitted',
          detail: '25 Jan 2026',
        },
      ],
    },
    timeline: [
      {
        id: 'created',
        title: 'Application created',
        date: '20 Oct 2025',
        status: 'completed',
      },
      {
        id: 'documents',
        title: 'Documents submitted',
        date: '20 Oct 2025',
        status: 'completed',
      },
      {
        id: 'payment',
        title: 'Payment received',
        date: '20 Oct 2025',
        status: 'completed',
      },
      {
        id: 'processing',
        title: 'Processing',
        date: '20 Oct 2025',
        status: 'completed',
      },
      {
        id: 'issued',
        title: 'Visa Issued',
        date: 'Sent mail on 28 Oct 2025',
        status: 'completed',
      },
    ],
    applicantInfo: [
      { label: 'Full name', value: 'Jane smith' },
      { label: 'Email address', value: 'jane.smith@email.com' },
      { label: 'Phone', value: '+971 50 123 4567' },
      { label: 'Date of birth', value: '12 Apr 1990' },
      { label: 'Purpose', value: 'Tourism' },
      { label: 'Expected arrival', value: '10 Nov 2025' },
      { label: 'Duration', value: '30 days' },
    ],
    paymentSummary: [
      { label: 'Payment ID', value: '30293-234' },
      { label: 'Paid on', value: '26 Oct 2025' },
      { label: 'Amount', value: 'AED 385' },
      { label: 'Payment method', value: PAYMENT_METHOD_PLACEHOLDER },
    ],
    helpChannels: [
      {
        id: 'whatsapp',
        title: 'WhatsApp',
        subtitle: 'Get instant help',
        icon: require('../assets/whatsapp.png'),
        backgroundColor: '#E7F7EE',
      },
      {
        id: 'email',
        title: 'Email',
        subtitle: 'support@musafir.com',
        icon: require('../assets/email.png'),
        backgroundColor: '#FEECEC',
      },
      {
        id: 'call',
        title: 'Call',
        subtitle: '+91 8000-123-456',
        icon: require('../assets/phone.png'),
        backgroundColor: '#EAF4FF',
      },
    ],
    footerLinks: ['Terms & Conditions', 'Refund Policy', 'Privacy Notice'],
    ctas: [
      { id: 'email', label: 'Email Visa', variant: 'secondary', type: 'email' },
      { id: 'download', label: 'Download Visa', variant: 'primary', type: 'download' },
    ],
  },
  {
    id: 'rejected',
    applicationId: 'applied-rejected',
    status: 'visa_rejected',
    countryCode: 'ae',
    destination: 'United Arab Emirates',
    visaInfo: 'Tourist e-Visa  •  30 days stay  •  Single entry\n90 days within 180 days (rolling)',
    validityLabel: 'Validity: 60 days',
    hero: {
      icon: 'error',
      title: 'Application not approved',
      description: 'Unfortunately, your visa application was not approved.',
      gradient: ['#FFECEF', '#FFFFFF'],
    },
    reasonCard: {
      title: 'Reason',
      description: 'Travel history not sufficient.',
    },
    infoBanner: {
      type: 'info',
      title: 'Refund information',
      subtitle: 'Refund (if applicable) will be processed within 7 working days.',
    },
    documents: {
      title: 'Visa status',
      items: [
        {
          id: 'rejected-row',
          name: 'Visa rejected',
          status: 'submitted',
          detail: '26 Oct 2025',
        },
      ],
    },
    timeline: [
      {
        id: 'created',
        title: 'Application created',
        date: '20 Oct 2025',
        status: 'completed',
      },
      {
        id: 'documents',
        title: 'Documents submitted',
        date: '20 Oct 2025',
        status: 'completed',
      },
      {
        id: 'payment',
        title: 'Payment received',
        date: '20 Oct 2025',
        status: 'completed',
      },
      {
        id: 'processing',
        title: 'Processing',
        date: '20 Oct 2025',
        status: 'completed',
      },
      {
        id: 'rejected-status',
        title: 'Visa rejected',
        date: '26 Oct 2025',
        status: 'issue',
      },
    ],
    applicantInfo: [
      { label: 'Full name', value: 'Jane smith' },
      { label: 'Email address', value: 'jane.smith@email.com' },
      { label: 'Phone', value: '+971 50 123 4567' },
      { label: 'Date of birth', value: '12 Apr 1990' },
      { label: 'Purpose', value: 'Tourism' },
      { label: 'Expected arrival', value: '10 Nov 2025' },
      { label: 'Duration', value: '30 days' },
    ],
    paymentSummary: [
      { label: 'Payment ID', value: '30293-234' },
      { label: 'Paid on', value: '26 Oct 2025' },
      { label: 'Amount', value: 'AED 385' },
      { label: 'Payment method', value: PAYMENT_METHOD_PLACEHOLDER },
    ],
    helpChannels: [
      {
        id: 'whatsapp',
        title: 'WhatsApp',
        subtitle: 'Get instant help',
        icon: require('../assets/whatsapp.png'),
        backgroundColor: '#E7F7EE',
      },
      {
        id: 'email',
        title: 'Email',
        subtitle: 'support@musafir.com',
        icon: require('../assets/email.png'),
        backgroundColor: '#FEECEC',
      },
      {
        id: 'call',
        title: 'Call',
        subtitle: '+91 8000-123-456',
        icon: require('../assets/phone.png'),
        backgroundColor: '#EAF4FF',
      },
    ],
    footerLinks: ['Terms & Conditions', 'Refund Policy', 'Privacy Notice'],
    ctas: [
      {
        id: 'apply-again',
        label: 'Apply again',
        variant: 'primary',
        type: 'applyAgain',
      },
      {
        id: 'contact-support',
        label: 'Contact support',
        variant: 'secondary',
        type: 'contactSupport',
      },
    ],
  },
];

const ApplicationProgressScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<ProgressRouteProp>();
  const applicationId = route.params?.applicationId ?? 'applied-processing';

  const details = useMemo(() => {
    return (
      mockProgressDetails.find(item => item.applicationId === applicationId) ||
      mockProgressDetails[0]
    );
  }, [applicationId]);

  const renderTimeline = () => (
    <View style={styles.timelineContainer}>
      {details.timeline.map((step, index) => (
        <View key={step.id} style={styles.timelineRow}>
          <View style={styles.timelineIndicatorWrapper}>
            <View
              style={[
                styles.timelineIndicator,
                step.status === 'completed' && styles.timelineIndicatorCompleted,
                step.status === 'current' && styles.timelineIndicatorCurrent,
                step.status === 'issue' && styles.timelineIndicatorIssue,
              ]}
            >
              {step.status === 'completed' && (
                <Icon name="checkmark" size={ScaleFont(10)} color="#fff" />
              )}
              {step.status === 'issue' && (
                <Icon name="alert" size={ScaleFont(10)} color="#fff" />
              )}
            </View>
            {index !== details.timeline.length - 1 && (
              <View style={styles.timelineConnector} />
            )}
          </View>
          <View style={styles.timelineContent}>
            <Text style={styles.timelineTitle}>{step.title}</Text>
            <Text style={styles.timelineDate}>{step.date}</Text>
            {step.helperText && (
              <View style={styles.timelineHelperPill}>
                <Text style={styles.timelineHelperText}>{step.helperText}</Text>
              </View>
            )}
          </View>
        </View>
      ))}
    </View>
  );

  const renderHeroCard = () => {
    if (!details.hero) {
      return null;
    }
    return (
      <LinearGradient colors={details.hero.gradient} style={styles.heroCard}>
        <View style={styles.heroIconWrapper}>
          <Image
            source={
              details.hero.icon === 'success'
                ? require('../assets/successToast.png')
                : require('../assets/errorToast.png')
            }
            style={styles.heroIcon}
          />
        </View>
        <Text style={styles.heroTitle}>{details.hero.title}</Text>
        <Text style={styles.heroSubtitle}>{details.hero.description}</Text>
      </LinearGradient>
    );
  };

  const renderOverviewCard = () => {
    const isProcessing = details.status === 'processing';
    const content = (
      <>
        <View style={styles.cardHeaderRow}>
          <View style={styles.flagWrapper}>
            <Image
              source={{
                uri: `https://flagcdn.com/w80/${details.countryCode}.png`,
              }}
              style={styles.flagImage}
            />
          </View>
          <View style={styles.flexFill}>
            <Text style={styles.cardTitle}>{details.destination}</Text>
            <Text style={styles.visaInfoText}>{details.visaInfo}</Text>
          </View>
        </View>
        <View style={styles.validityPill}>
          <Text style={styles.validityText}>{details.validityLabel}</Text>
        </View>
        <View style={styles.cardDivider} />
        {renderTimeline()}
      </>
    );

    const isIssued = details.status === 'visa_issued';

    if (isProcessing || isIssued) {
      return (
        <LinearGradient
          colors={isIssued ? ['#F1FBF4', '#FFFFFF'] : ['#F5FBFF', '#FFFFFF']}
          style={[styles.card, styles.processingCard]}
        >
          {content}
          {details.infoBanner && (
            <View style={styles.processingInfoBanner}>
              <Icon
                name={isIssued ? 'checkmark-circle' : 'information-circle'}
                size={18}
                color={isIssued ? '#1FAB5D' : '#0F5EA8'}
              />
              <View style={styles.flexFill}>
                <Text
                  style={[
                    styles.processingInfoTitle,
                    isIssued && styles.processingInfoTitleSuccess,
                  ]}
                >
                  {details.infoBanner.title}
                </Text>
                {details.infoBanner.subtitle && (
                  <Text
                    style={[
                      styles.processingInfoSubtitle,
                      isIssued && styles.processingInfoSubtitleSuccess,
                    ]}
                  >
                    {details.infoBanner.subtitle}
                  </Text>
                )}
              </View>
            </View>
          )}
        </LinearGradient>
      );
    }

    return <View style={styles.card}>{content}</View>;
  };

  const renderDocuments = () => (
    <View style={styles.card}>
      <View style={styles.cardHeaderRow}>
        <Text style={styles.cardTitle}>{details.documents.title}</Text>
        {details.documents.statusLabel && (
          <View style={styles.statusChipDanger}>
            <Text style={styles.statusChipDangerText}>
              {details.documents.statusLabel}
            </Text>
          </View>
        )}
      </View>
      {details.documents.items.map(item => (
        <View key={item.id} style={styles.documentRow}>
          <View style={styles.documentThumb}>
            {item.thumbnail ? (
              <Image source={item.thumbnail} style={styles.documentImage} />
            ) : (
              <Icon name="document-text-outline" color="#3B4A65" size={16} />
            )}
          </View>
          <View style={styles.documentInfo}>
            <Text style={styles.documentName}>{item.name}</Text>
            <Text
              style={[
                styles.documentDetail,
                item.status === 'missing' && styles.documentDetailDanger,
              ]}
            >
              {item.detail}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );

  const renderApplicantInfo = () => (
    <View style={styles.card}>
      <TouchableOpacity activeOpacity={0.7} style={styles.cardHeaderRow}>
        <Text style={styles.cardTitle}>Applicant Information</Text>
        <Icon name="chevron-up" size={16} color="#00366B" />
      </TouchableOpacity>
      <View style={styles.infoGrid}>
        {details.applicantInfo.map(item => (
          <View key={item.label} style={styles.infoRow}>
            <Text style={styles.infoLabel}>{item.label}</Text>
            <Text style={styles.infoValue}>{item.value}</Text>
          </View>
        ))}
      </View>
    </View>
  );

  const renderPaymentSummary = () => (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Payment summary</Text>
      {details.paymentSummary.map(item => (
        <View key={item.label} style={styles.infoRow}>
          <Text style={styles.infoLabel}>{item.label}</Text>
          <Text style={styles.infoValue}>{item.value}</Text>
        </View>
      ))}
    </View>
  );

  const renderHelp = () => (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Need help?</Text>
      <View style={styles.helpList}>
        {details.helpChannels.map(channel => (
          <View
            key={channel.id}
            style={[styles.helpCard, { backgroundColor: channel.backgroundColor }]}
          >
            <View style={styles.helpIconWrapper}>
              <Image source={channel.icon} style={styles.helpIcon} />
            </View>
            <View style={styles.flexFill}>
              <Text style={styles.helpTitle}>{channel.title}</Text>
              <Text style={styles.helpSubtitle}>{channel.subtitle}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );

  const handleCTA = (_cta: CTAButton) => {
    // Placeholder action for mock data
  };

  const renderCTAs = () => {
    if (!details.ctas || !details.ctas.length) return null;
    // For rejected state, show only the primary "Apply again" button
    if (details.status === 'visa_rejected') {
      const primaryCTA = details.ctas.find(cta => cta.variant === 'primary') || details.ctas[0];
      return (
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => handleCTA(primaryCTA)}
          style={[styles.fullWidthCTA, styles.primaryCTA]}
        >
          <Text style={[styles.fullWidthCTAText, styles.primaryCTAText]}>
            {primaryCTA.label}
          </Text>
        </TouchableOpacity>
      );
    }
    if (details.ctas.length === 1) {
      const [cta] = details.ctas;
      return (
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => handleCTA(cta)}
          style={[
            styles.fullWidthCTA,
            cta.variant === 'primary' ? styles.primaryCTA : styles.secondaryCTA,
          ]}
        >
          <Text
            style={[
              styles.fullWidthCTAText,
              cta.variant === 'primary'
                ? styles.primaryCTAText
                : styles.secondaryCTAText,
            ]}
          >
            {cta.label}
          </Text>
        </TouchableOpacity>
      );
    }
    return (
      <View style={styles.dualCTAContainer}>
        {details.ctas.map(cta => (
          <TouchableOpacity
            key={cta.id}
            activeOpacity={0.9}
            onPress={() => handleCTA(cta)}
            style={[
              styles.dualCTAButton,
              cta.variant === 'primary'
                ? styles.primaryCTA
                : styles.secondaryCTA,
            ]}
          >
            <Text
              style={[
                styles.fullWidthCTAText,
                cta.variant === 'primary'
                  ? styles.primaryCTAText
                  : styles.secondaryCTAText,
              ]}
            >
              {cta.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#E9F2F6', 'rgba(230,242,255,0.6)', 'rgba(230,242,255,0)']}
        style={styles.topShadow}
      />
      <View style={styles.header}>
        <TouchableOpacity
          accessibilityRole="button"
          onPress={() => navigation.goBack()}
        >
          <Image
            source={require('../assets/arrow_left.png')}
            style={styles.backIcon}
          />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>Application progress</Text>
        </View>
        <View style={{ width: ScaleFont(24) }} />
      </View>

      {details.alertBanner && (
        <View
          style={[
            styles.alertBanner,
            details.alertBanner.type === 'danger'
              ? styles.alertBannerDanger
              : styles.alertBannerInfo,
          ]}
        >
          <Icon
            name="alert-circle"
            size={16}
            color={details.alertBanner.type === 'danger' ? '#B12626' : '#0F5EA8'}
          />
            <View style={styles.flexFill}>
            <Text
              style={[
                styles.alertBannerTitle,
                details.alertBanner.type === 'danger'
                  ? styles.alertBannerTitleDanger
                  : styles.alertBannerTitleInfo,
              ]}
            >
              {details.alertBanner.title}
            </Text>
            <Text style={styles.alertBannerMessage}>
              {details.alertBanner.message}
            </Text>
          </View>
        </View>
      )}

      {renderHeroCard()}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {renderOverviewCard()}

        {details.reasonCard && (
          <View style={styles.reasonCard}>
            <View style={styles.reasonCardHeader}>
              <Icon name="alert-circle" size={16} color="#B12626" />
              <Text style={styles.reasonCardTitle}>{details.reasonCard.title}</Text>
            </View>
            <Text style={styles.reasonDescription}>
              {details.reasonCard.description}
            </Text>
          </View>
        )}

        {renderDocuments()}
        {renderApplicantInfo()}
        {renderPaymentSummary()}
        {renderHelp()}

        {details.infoBanner && details.status !== 'processing' && details.status !== 'visa_issued' && (
          <View
            style={[
              styles.infoBanner,
              details.infoBanner.type === 'success'
                ? styles.infoBannerSuccess
                : styles.infoBannerInfo,
            ]}
          >
            <Icon
              name={
                details.infoBanner.type === 'success'
                  ? 'checkmark-circle'
                  : 'information-circle'
              }
              size={18}
              color={
                details.infoBanner.type === 'success' ? '#1FAB5D' : '#0F5EA8'
              }
            />
            <View style={styles.flexFill}>
              <Text style={styles.infoBannerTitle}>{details.infoBanner.title}</Text>
              {details.infoBanner.subtitle && (
                <Text style={styles.infoBannerSubtitle}>
                  {details.infoBanner.subtitle}
                </Text>
              )}
            </View>
          </View>
        )}

      </ScrollView>
      <View style={styles.bottomSafeArea}>
        <View style={styles.footerLinksRow}>
          {details.footerLinks.map(link => (
            <TouchableOpacity key={link} style={styles.footerLink}>
              <Text style={styles.footerLinkText}>{link}</Text>
            </TouchableOpacity>
          ))}
        </View>
        {renderCTAs()}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFD',
  },
  topShadow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: ScaleFont(120),
    zIndex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: ScaleFont(28),
    paddingTop: ScaleFont(Platform.OS === 'ios' ? 50 : 40),
    paddingBottom: ScaleFont(16),
    backgroundColor: 'transparent',
    zIndex: 2,
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  backIcon: {
    width: ScaleFont(24),
    height: ScaleFont(24),
    resizeMode: 'contain',
  },
  headerTitle: {
    fontFamily: Fonts.PoppinsSemiBold,
    color: '#00366B',
    fontSize: ScaleFont(16),
  },
  heroCard: {
    marginHorizontal: ScaleFont(28),
    marginBottom: ScaleFont(16),
    borderRadius: ScaleFont(20),
    paddingVertical: ScaleFont(24),
    alignItems: 'center',
    shadowColor: '#0F18281A',
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 5,
  },
  heroIconWrapper: {
    marginBottom: ScaleFont(12),
  },
  heroIcon: {
    width: ScaleFont(48),
    height: ScaleFont(48),
    resizeMode: 'contain',
  },
  heroTitle: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(18),
    color: '#0D3F24',
  },
  heroSubtitle: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: '#4C5D70',
    textAlign: 'center',
    paddingHorizontal: ScaleFont(30),
    marginTop: ScaleFont(6),
  },
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(10),
    marginHorizontal: ScaleFont(28),
    marginBottom: ScaleFont(12),
    padding: ScaleFont(16),
    borderRadius: ScaleFont(16),
  },
  alertBannerDanger: {
    backgroundColor: '#FEECEC',
  },
  alertBannerInfo: {
    backgroundColor: '#EAF4FF',
  },
  alertBannerTitle: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(13),
  },
  alertBannerTitleDanger: {
    color: '#B12626',
  },
  alertBannerTitleInfo: {
    color: '#0F5EA8',
  },
  alertBannerMessage: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: '#4D5C71',
  },
  scrollContent: {
    paddingHorizontal: ScaleFont(28),
    paddingBottom: ScaleFont(20),
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: ScaleFont(20),
    padding: ScaleFont(18),
    marginBottom: ScaleFont(18),
    shadowColor: '#0F18281A',
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 3,
  },
  processingCard: {
    padding: ScaleFont(20),
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: ScaleFont(14),
  },
  cardTitle: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(14),
    color: '#00366B',
  },
  flagWrapper: {
    width: ScaleFont(44),
    height: ScaleFont(44),
    borderRadius: ScaleFont(16),
    backgroundColor: '#EFF4FA',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: ScaleFont(12),
  },
  flagImage: {
    width: ScaleFont(32),
    height: ScaleFont(32),
    borderRadius: ScaleFont(16),
  },
  visaInfoText: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: '#4E5F73',
    lineHeight: ScaleFont(18),
  },
  validityPill: {
    alignSelf: 'flex-start',
    backgroundColor: '#EEF4FF',
    borderRadius: ScaleFont(10),
    paddingHorizontal: ScaleFont(12),
    paddingVertical: ScaleFont(4),
  },
  validityText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(10),
    color: '#083F7A',
  },
  cardDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#E5E9EF',
    marginVertical: ScaleFont(16),
  },
  timelineContainer: {
    gap: ScaleFont(12),
  },
  timelineRow: {
    flexDirection: 'row',
    gap: ScaleFont(12),
  },
  timelineIndicatorWrapper: {
    alignItems: 'center',
  },
  timelineIndicator: {
    width: ScaleFont(18),
    height: ScaleFont(18),
    borderRadius: ScaleFont(9),
    borderWidth: ScaleFont(2),
    borderColor: '#E0E6EF',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  timelineIndicatorCompleted: {
    backgroundColor: '#1FAB5D',
    borderColor: '#1FAB5D',
  },
  timelineIndicatorCurrent: {
    borderColor: '#F28C00',
  },
  timelineIndicatorIssue: {
    backgroundColor: '#D44333',
    borderColor: '#D44333',
  },
  timelineConnector: {
    width: StyleSheet.hairlineWidth,
    flex: 1,
    backgroundColor: '#E0E6EF',
    marginTop: ScaleFont(4),
  },
  timelineContent: {
    flex: 1,
  },
  timelineTitle: {
    fontFamily: Fonts.PoppinsMedium,
    color: '#00366B',
    fontSize: ScaleFont(13),
  },
  timelineDate: {
    fontFamily: Fonts.PoppinsRegular,
    color: '#677487',
    fontSize: ScaleFont(11),
  },
  timelineHelperPill: {
    marginTop: ScaleFont(6),
    alignSelf: 'flex-start',
    backgroundColor: '#FEECEC',
    borderRadius: ScaleFont(12),
    paddingHorizontal: ScaleFont(10),
    paddingVertical: ScaleFont(2),
  },
  timelineHelperText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(10),
    color: '#B12626',
  },
  documentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: ScaleFont(10),
  },
  documentThumb: {
    width: ScaleFont(44),
    height: ScaleFont(44),
    borderRadius: ScaleFont(12),
    backgroundColor: '#EFF3FA',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: ScaleFont(12),
  },
  documentImage: {
    width: '100%',
    height: '100%',
    borderRadius: ScaleFont(12),
  },
  documentInfo: {
    flex: 1,
  },
  documentName: {
    fontFamily: Fonts.PoppinsMedium,
    color: '#00366B',
    fontSize: ScaleFont(13),
  },
  documentDetail: {
    fontFamily: Fonts.PoppinsRegular,
    color: '#4E5F73',
    fontSize: ScaleFont(11),
  },
  documentDetailDanger: {
    color: '#B12626',
  },
  statusChipDanger: {
    backgroundColor: '#FEECEC',
    paddingHorizontal: ScaleFont(12),
    paddingVertical: ScaleFont(4),
    borderRadius: ScaleFont(16),
  },
  statusChipDangerText: {
    fontFamily: Fonts.PoppinsMedium,
    color: '#B12626',
    fontSize: ScaleFont(11),
  },
  infoGrid: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#EBEFF5',
    paddingTop: ScaleFont(10),
  },
  infoRow: {
    marginBottom: ScaleFont(10),
  },
  infoLabel: {
    fontFamily: Fonts.PoppinsRegular,
    color: '#7B8794',
    fontSize: ScaleFont(11),
  },
  infoValue: {
    fontFamily: Fonts.PoppinsMedium,
    color: '#00366B',
    fontSize: ScaleFont(12),
  },
  helpList: {
    gap: ScaleFont(12),
  },
  helpCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(12),
    borderRadius: ScaleFont(14),
    padding: ScaleFont(14),
  },
  helpIconWrapper: {
    width: ScaleFont(32),
    height: ScaleFont(32),
    borderRadius: ScaleFont(16),
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  helpIcon: {
    width: ScaleFont(18),
    height: ScaleFont(18),
    resizeMode: 'contain',
  },
  helpTitle: {
    fontFamily: Fonts.PoppinsMedium,
    color: '#00366B',
    fontSize: ScaleFont(13),
  },
  helpSubtitle: {
    fontFamily: Fonts.PoppinsRegular,
    color: '#5A6A81',
    fontSize: ScaleFont(11),
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(10),
    borderRadius: ScaleFont(16),
    padding: ScaleFont(14),
    marginBottom: ScaleFont(16),
  },
  infoBannerInfo: {
    backgroundColor: '#EAF4FF',
  },
  infoBannerSuccess: {
    backgroundColor: '#E7F7EE',
  },
  processingInfoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(10),
    backgroundColor: '#EAF4FF',
    borderRadius: ScaleFont(14),
    padding: ScaleFont(12),
    marginTop: ScaleFont(16),
  },
  processingInfoTitle: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: '#00366B',
  },
  processingInfoSubtitle: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(11),
    color: '#536070',
  },
  processingInfoTitleSuccess: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: '#1FAB5D',
  },
  processingInfoSubtitleSuccess: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(11),
    color: '#2C8252',
  },
  infoBannerTitle: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: '#00366B',
  },
  infoBannerSubtitle: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(11),
    color: '#536070',
  },
  reasonCard: {
    backgroundColor: '#FEECEC',
    borderRadius: ScaleFont(20),
    padding: ScaleFont(18),
    marginBottom: ScaleFont(18),
    borderWidth: 1,
    borderColor: '#F8CACA',
  },
  reasonCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(8),
    marginBottom: ScaleFont(8),
  },
  reasonCardTitle: {
    fontFamily: Fonts.PoppinsSemiBold,
    color: '#B12626',
    fontSize: ScaleFont(14),
  },
  reasonDescription: {
    fontFamily: Fonts.PoppinsRegular,
    color: '#B12626',
    fontSize: ScaleFont(12),
    lineHeight: ScaleFont(18),
  },
  fullWidthCTA: {
    borderRadius: ScaleFont(14),
    paddingVertical: ScaleFont(14),
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: ScaleFont(14),
  },
  primaryCTA: {
    backgroundColor: '#0087FA',
  },
  secondaryCTA: {
    borderWidth: 1,
    borderColor: '#B9C5D6',
    backgroundColor: '#FFFFFF',
  },
  fullWidthCTAText: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(14),
  },
  primaryCTAText: {
    color: '#FFFFFF',
  },
  secondaryCTAText: {
    color: '#00366B',
  },
  dualCTAContainer: {
    flexDirection: 'row',
    gap: ScaleFont(12),
    marginBottom: ScaleFont(14),
  },
  dualCTAButton: {
    flex: 1,
    borderRadius: ScaleFont(14),
    paddingVertical: ScaleFont(14),
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerLinksRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: ScaleFont(12),
    marginBottom: ScaleFont(12),
  },
  footerLink: {
    paddingVertical: ScaleFont(6),
  },
  footerLinkText: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(11),
    color: '#0F5EA8',
  },
  flexFill: {
    flex: 1,
  },
  bottomSafeArea: {
    paddingTop: ScaleFont(8),
    paddingBottom: ScaleFont(12),
    paddingHorizontal: ScaleFont(28),
    backgroundColor: '#F8FAFD',
  },
});

export default ApplicationProgressScreen;


