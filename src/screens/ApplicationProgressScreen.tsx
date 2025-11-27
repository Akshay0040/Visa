import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Platform,
} from 'react-native';
import { useNavigation, useRoute, RouteProp, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { ScaleFont } from '../common/ScaleFonts';
import { Fonts } from '../common/Fonts';
import { RootStackParamList } from '../navigations/AppNavigator';
import {
  getStatusChipStyle,
  type ApplicationStatus,
} from '../components/accountscreen/ApplicationCard';
import ApplicationProgressScreenSkeleton from '../components/skeletons/ApplicationProgressScreenSkeleton';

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
  iconwrapperColor: string;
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

// Map ProgressStatus to ApplicationStatus for getStatusChipStyle
const mapProgressStatusToApplicationStatus = (
  status: ProgressStatus,
): ApplicationStatus => {
  return status;
};

interface ApplicationProgressDetail {
  id: string;
  applicationId: string;
  status: ProgressStatus;
  countryCode: string;
  destination: string;
  visaInfo: string;
  validityLabel: string;
  alertBanner?: {
    type: 'action_required';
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
    type: 'processing' | 'visa_issued' | 'visa_rejected';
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
    visaInfo:
      'Tourist e-Visa  •  30 days stay  •  Single entry\n90 days within 180 days (rolling)',
    validityLabel: 'Validity: 60 days',
    alertBanner: undefined,
    infoBanner: {
      type: 'processing',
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
        backgroundColor: '#E6F6EE',
        iconwrapperColor: '#F0FFF1',
      },
      {
        id: 'live_chat',
        title: 'Live chat',
        subtitle: 'Chat with our virtual assistant',
        icon: require('../assets/live_chat.png'),
        backgroundColor: '#FEECEC',
        iconwrapperColor: '#F5F7FF',
      },
      {
        id: 'call',
        title: 'Call',
        subtitle: '+91 8000-123-456',
        icon: require('../assets/phone.png'),
        backgroundColor: '#EAF4FF',
        iconwrapperColor: '#EFF8FF',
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
    visaInfo:
      'Tourist e-Visa  •  30 days stay  •  Single entry\n90 days within 180 days (rolling)',
    validityLabel: 'Validity: 60 days',
    alertBanner: {
      type: 'action_required',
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
          thumbnail: require('../assets/photograph.png'),
        },
        {
          id: 'salary',
          name: 'Salary certificate.pdf',
          status: 'missing',
          detail: 'Missing info',
          thumbnail: require('../assets/doc_icon.png'),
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
        backgroundColor: '#E6F6EE',
        iconwrapperColor: '#F0FFF1',
      },
      {
        id: 'live_chat',
        title: 'Live chat',
        subtitle: 'Chat with our virtual assistant',
        icon: require('../assets/live_chat.png'),
        backgroundColor: '#FEECEC',
        iconwrapperColor: '#F5F7FF',
      },
      {
        id: 'call',
        title: 'Call',
        subtitle: '+91 8000-123-456',
        icon: require('../assets/phone.png'),
        backgroundColor: '#EAF4FF',
        iconwrapperColor: '#EFF8FF',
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
    visaInfo:
      'Tourist e-Visa  •  30 days stay  •  Single entry\n90 days within 180 days (rolling)',
    validityLabel: 'Validity: 60 days',
    hero: {
      icon: 'success',
      title: 'Congratulations!',
      description: 'Your visa is approved and ready for download.',
      gradient: ['#E3F9EF', '#FFFFFF'],
    },
    infoBanner: {
      type: 'visa_issued',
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
        backgroundColor: '#E6F6EE',
        iconwrapperColor: '#F0FFF1',
      },
      {
        id: 'live_chat',
        title: 'Live chat',
        subtitle: 'Chat with our virtual assistant',
        icon: require('../assets/live_chat.png'),
        backgroundColor: '#FEECEC',
        iconwrapperColor: '#F5F7FF',
      },
      {
        id: 'call',
        title: 'Call',
        subtitle: '+91 8000-123-456',
        icon: require('../assets/phone.png'),
        backgroundColor: '#EAF4FF',
        iconwrapperColor: '#EFF8FF',
      },
    ],
    footerLinks: ['Terms & Conditions', 'Refund Policy', 'Privacy Notice'],
    ctas: [
      { id: 'email', label: 'Email Visa', variant: 'secondary', type: 'email' },
      {
        id: 'download',
        label: 'Download Visa',
        variant: 'primary',
        type: 'download',
      },
    ],
  },
  {
    id: 'rejected',
    applicationId: 'applied-rejected',
    status: 'visa_rejected',
    countryCode: 'ae',
    destination: 'United Arab Emirates',
    visaInfo:
      'Tourist e-Visa  •  30 days stay  •  Single entry\n90 days within 180 days (rolling)',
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
      type: 'visa_rejected',
      title: 'Refund information',
      subtitle:
        'Refund (if applicable) will be processed within 7 working days.',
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
        backgroundColor: '#E6F6EE',
        iconwrapperColor: '#F0FFF1',
      },
      {
        id: 'live_chat',
        title: 'Live chat',
        subtitle: 'Chat with our virtual assistant',
        icon: require('../assets/live_chat.png'),
        backgroundColor: '#FEECEC',
        iconwrapperColor: '#F5F7FF',
      },
      {
        id: 'call',
        title: 'Call',
        subtitle: '+91 8000-123-456',
        icon: require('../assets/phone.png'),
        backgroundColor: '#EAF4FF',
        iconwrapperColor: '#EFF8FF',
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
    ],
  },
  // Additional mock data for test coverage
  {
    id: 'action-current',
    applicationId: 'applied-action-current',
    status: 'action_required',
    countryCode: 'ae',
    destination: 'United Arab Emirates',
    visaInfo: 'Tourist e-Visa  •  30 days stay  •  Single entry',
    validityLabel: 'Validity: 60 days',
    alertBanner: {
      type: 'action_required',
      title: 'Action Required',
      message: 'Please complete the pending items',
    },
    documents: {
      title: 'Documents & actions',
      items: [
        {
          id: 'passport',
          name: 'Passport copy.pdf',
          status: 'missing',
          detail: 'Missing info',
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
        date: 'Get it on 28 Oct 2025',
        status: 'current',
      },
    ],
    applicantInfo: [],
    paymentSummary: [],
    helpChannels: [],
    footerLinks: [],
  },
  {
    id: 'visa-issued-pending',
    applicationId: 'applied-issued-pending',
    status: 'visa_issued',
    countryCode: 'ae',
    destination: 'United Arab Emirates',
    visaInfo: 'Tourist e-Visa  •  30 days stay  •  Single entry',
    validityLabel: 'Validity: 60 days',
    hero: {
      icon: 'success',
      title: 'Congratulations!',
      description: 'Your visa is approved.',
      gradient: ['#E3F9EF', '#FFFFFF'],
    },
    documents: {
      title: 'Visa details',
      items: [],
    },
    timeline: [
      {
        id: 'created',
        title: 'Application created',
        date: '20 Oct 2025',
        status: 'completed',
      },
      {
        id: 'pending',
        title: 'Pending Step',
        date: 'Upcoming',
        status: 'pending',
      },
      {
        id: 'issued',
        title: 'Visa Issued',
        date: 'Sent mail on 28 Oct 2025',
        status: 'completed',
      },
    ],
    applicantInfo: [],
    paymentSummary: [],
    helpChannels: [],
    footerLinks: [],
    ctas: [
      { id: 'email', label: 'Email Visa', variant: 'secondary', type: 'email' },
      { id: 'download', label: 'Download Visa', variant: 'primary', type: 'download' },
    ],
  },
  {
    id: 'processing-getit-current',
    applicationId: 'applied-processing-getit-current',
    status: 'processing',
    countryCode: 'ae',
    destination: 'United Arab Emirates',
    visaInfo: 'Tourist e-Visa  •  30 days stay  •  Single entry',
    validityLabel: 'Validity: 60 days',
    documents: {
      title: 'Documents & actions',
      items: [],
    },
    timeline: [
      {
        id: 'processing',
        title: 'Processing',
        date: 'Get it on 28 Oct 2025',
        status: 'current',
      },
    ],
    applicantInfo: [],
    paymentSummary: [],
    helpChannels: [],
    footerLinks: [],
  },
  {
    id: 'action-getit-issue',
    applicationId: 'applied-action-getit-issue',
    status: 'action_required',
    countryCode: 'ae',
    destination: 'United Arab Emirates',
    visaInfo: 'Tourist e-Visa  •  30 days stay  •  Single entry',
    validityLabel: 'Validity: 60 days',
    documents: {
      title: 'Documents & actions',
      items: [],
    },
    timeline: [
      {
        id: 'issue',
        title: 'Documents submitted',
        date: 'Get it on 28 Oct 2025',
        status: 'issue',
      },
    ],
    applicantInfo: [],
    paymentSummary: [],
    helpChannels: [],
    footerLinks: [],
  },
  {
    id: 'hero-fallback',
    applicationId: 'applied-hero-fallback',
    status: 'processing',
    countryCode: 'ae',
    destination: 'United Arab Emirates',
    visaInfo: 'Tourist e-Visa  •  30 days stay  •  Single entry',
    validityLabel: 'Validity: 60 days',
    hero: {
      icon: 'success',
      title: 'Test Hero',
      description: 'Test description',
      gradient: ['#E3F9EF', '#FFFFFF'],
    },
    documents: {
      title: 'Documents & actions',
      items: [],
    },
    timeline: [],
    applicantInfo: [],
    paymentSummary: [],
    helpChannels: [],
    footerLinks: [],
    ctas: [
      { id: 'single', label: 'Single CTA', variant: 'secondary', type: 'contactSupport' },
    ],
  },
  {
    id: 'cta-dual',
    applicationId: 'applied-cta-dual',
    status: 'processing',
    countryCode: 'ae',
    destination: 'United Arab Emirates',
    visaInfo: 'Tourist e-Visa  •  30 days stay  •  Single entry',
    validityLabel: 'Validity: 60 days',
    documents: {
      title: 'Documents & actions',
      items: [],
    },
    timeline: [],
    applicantInfo: [],
    paymentSummary: [],
    helpChannels: [],
    footerLinks: [],
    ctas: [
      { id: 'cta1', label: 'CTA 1', variant: 'secondary', type: 'contactSupport' },
      { id: 'cta2', label: 'CTA 2', variant: 'primary', type: 'contactSupport' },
    ],
  },
  {
    id: 'completed-getit',
    applicationId: 'applied-completed-getit',
    status: 'processing',
    countryCode: 'ae',
    destination: 'United Arab Emirates',
    visaInfo: 'Tourist e-Visa  •  30 days stay  •  Single entry',
    validityLabel: 'Validity: 60 days',
    documents: {
      title: 'Documents & actions',
      items: [],
    },
    timeline: [
      {
        id: 'completed',
        title: 'Completed Step',
        date: 'Get it on 28 Oct 2025',
        status: 'completed',
      },
    ],
    applicantInfo: [],
    paymentSummary: [],
    helpChannels: [],
    footerLinks: [],
  },
  {
    id: 'visa-issued-other',
    applicationId: 'applied-issued-other',
    status: 'visa_issued',
    countryCode: 'ae',
    destination: 'United Arab Emirates',
    visaInfo: 'Tourist e-Visa  •  30 days stay  •  Single entry',
    validityLabel: 'Validity: 60 days',
    hero: {
      icon: 'success',
      title: 'Congratulations!',
      description: 'Your visa is approved.',
      gradient: ['#E3F9EF', '#FFFFFF'],
    },
    documents: {
      title: 'Visa details',
      items: [],
    },
    timeline: [
      {
        id: 'other',
        title: 'Other Step',
        date: '20 Oct 2025',
        status: 'current',
      },
      {
        id: 'issued',
        title: 'Visa Issued',
        date: 'Sent mail on 28 Oct 2025',
        status: 'completed',
      },
    ],
    applicantInfo: [],
    paymentSummary: [],
    helpChannels: [],
    footerLinks: [],
    ctas: [
      { id: 'email', label: 'Email Visa', variant: 'secondary', type: 'email' },
      { id: 'download', label: 'Download Visa', variant: 'primary', type: 'download' },
    ],
  },
  {
    id: 'rejected-secondary-only',
    applicationId: 'applied-rejected-secondary-only',
    status: 'visa_rejected',
    countryCode: 'ae',
    destination: 'United Arab Emirates',
    visaInfo: 'Tourist e-Visa  •  30 days stay  •  Single entry',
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
    documents: {
      title: 'Visa status',
      items: [],
    },
    timeline: [],
    applicantInfo: [],
    paymentSummary: [],
    helpChannels: [],
    footerLinks: [],
    ctas: [
      {
        id: 'apply-again',
        label: 'Apply again',
        variant: 'secondary',
        type: 'applyAgain',
      },
    ],
  },
];

const ApplicationProgressScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<ProgressRouteProp>();
  const applicationId = route.params?.applicationId ?? 'applied-processing';
  const [isApplicantInfoExpanded, setIsApplicantInfoExpanded] = useState(false);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      // Simulate loading for 3 seconds to show shimmer effect
      setLoading(true);
      const timer = setTimeout(() => {
        setLoading(false);
      }, 3000);
      return () => clearTimeout(timer);
    }, [applicationId])
  );

  const details = useMemo(() => {
    return (
      mockProgressDetails.find(item => item.applicationId === applicationId) ||
      mockProgressDetails[0]
    );
  }, [applicationId]);

  if (loading) {
    return <ApplicationProgressScreenSkeleton />;
  }

  const renderTimeline = () => {
    // Determine if step is action required based on status
    const isActionRequired = details.status === 'action_required';

    return (
      <View style={styles.timelineContainer}>
        {details.timeline.map((step, index) => {
          const isCompleted = step.status === 'completed';
          const isCurrent = step.status === 'current';
          const isIssue = step.status === 'issue';
          const isPending = step.status === 'pending';
          const isLast = index === details.timeline.length - 1;

          // Determine background color based on step status (use status chip background colors)
          let indicatorBgColor = '#FFFFFF';
          let borderColor = '#E0E6EF';

          if (isCompleted) {
            indicatorBgColor = '#E6F6EE'; // Visa issued background color
            borderColor = '#07A654'; // Green border for completed
          } else if (isCurrent && details.status === 'processing') {
            indicatorBgColor = '#FDF0EA'; // Processing background
            borderColor = '#E86C30'; // Orange border for processing
          } else if (isIssue) {
            if (details.status === 'visa_rejected') {
              indicatorBgColor = '#F8E7E7'; // Visa rejected background
              borderColor = '#BB0F0C'; // Red border for rejected
            } else {
              indicatorBgColor = '#F8E7E7'; // Action required background
              borderColor = '#BB0F0C'; // Red border for action required
            }
          } else if (isCurrent && isActionRequired) {
            indicatorBgColor = '#F8E7E7'; // Action required background
            borderColor = '#BB0F0C'; // Red border for action required
          } else if (isPending) {
            indicatorBgColor = '#F2F2F8'; // Pending background
            borderColor = '#E0E6EF'; // Light gray border for pending
          }

          // Get icon based on step status
          let iconSource = null;
          if (isCompleted) {
            iconSource = require('../assets/application_check.png');
          } else if (isCurrent && details.status === 'processing') {
            iconSource = require('../assets/application_clock.png');
          } else if (isIssue) {
            if (details.status === 'visa_rejected') {
              iconSource = require('../assets/cancel.png');
            } else {
              iconSource = require('../assets/option_error.png');
            }
          } else if (isCurrent && isActionRequired) {
            iconSource = require('../assets/option_error.png');
          } else if (isPending) {
            iconSource = require('../assets/hour_glass.png');
          }

          // Determine connector image: use pending_lines.png when next step uses hour_glass.png, otherwise completed_lines.png
          const nextStep =
            index < details.timeline.length - 1
              ? details.timeline[index + 1]
              : null;
          const isNextStepPending = nextStep?.status === 'pending';
          const connectorImage = isNextStepPending
            ? require('../assets/pending_lines.png')
            : require('../assets/completed_lines.png');

          // Determine timeline title color based on step status
          let titleColor = '#00366B'; // Default
          let dateColor = '#54595E'; // Default

          // Check if date contains "Get it on" - should be #07A654
          const hasGetItOnDate = step.date?.includes('Get it on');

          // For visa_issued state, use #00366B for all step labels except last one
          if (details.status === 'visa_issued') {
            if (isPending) {
              titleColor = isLast ? '#707478' : '#00366B';
              dateColor = '#9D9FA3';
            } else if (isCompleted) {
              titleColor = isLast ? '#707478' : '#00366B';
              // Keep last date text color as is, otherwise match visa_rejected
              if (isLast) {
                dateColor = '#07A654'; // Keep last date text color unchanged
              } else {
                dateColor = '#54595E'; // Match visa_rejected color
              }
            } else {
              // For other statuses in visa_issued, use #00366B except last
              titleColor = isLast ? '#707478' : '#00366B';
              dateColor = '#54595E';
            }
          } else if (isPending) {
            // Special colors for pending steps
            titleColor = '#707478';
            dateColor = '#9D9FA3';
            // Override if it's "Get it on" date
            if (hasGetItOnDate) {
              dateColor = '#07A654';
            }
          } else if (isCompleted) {
            // Only change date color to #07A654 when status is visa_issued or has "Get it on"
            if (hasGetItOnDate) {
              dateColor = '#07A654';
            }
            // titleColor stays #00366B (default)
            // dateColor is #07A654 for "Get it on", otherwise #54595E (default)
          } else if (isCurrent && details.status === 'processing') {
            const processingStyle = getStatusChipStyle('processing');
            titleColor = processingStyle.color; // #E86C30
            dateColor = processingStyle.color; // #E86C30
            // Override if it's "Get it on" date
            if (hasGetItOnDate) {
              dateColor = '#07A654';
            }
          } else if (isIssue) {
            if (details.status === 'visa_rejected') {
              // For visa rejected step (issue status), use specific colors
              titleColor = '#707478';
              dateColor = '#54595E';
            } else {
              // For action required, use same colors as completed (default)
              titleColor = '#00366B';
              dateColor = '#54595E';
            }
            // Override if it's "Get it on" date
            if (hasGetItOnDate) {
              dateColor = '#07A654';
            }
          } else if (isCurrent && isActionRequired) {
            // For action required, use same colors as completed (default)
            titleColor = '#00366B';
            dateColor = '#54595E';
            // Override if it's "Get it on" date
            if (hasGetItOnDate) {
              dateColor = '#07A654';
            }
          }

          return (
            <View key={step.id} style={styles.timelineRow}>
              <View style={styles.timelineIndicatorWrapper}>
                <View
                  style={[
                    styles.timelineIndicator,
                    {
                      backgroundColor: indicatorBgColor,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.timelineIndicatorBorder,
                      {
                        borderRightColor: borderColor,
                        borderTopColor: borderColor,
                      },
                    ]}
                  />
                  {iconSource && (
                    <Image
                      source={iconSource}
                      style={[
                        styles.timelineIcon,
                        iconSource !==
                          require('../assets/application_check.png') &&
                          styles.timelineIconLarge,
                      ]}
                      resizeMode="contain"
                    />
                  )}
                </View>
                {!isLast && (
                  <Image
                    source={connectorImage}
                    style={styles.timelineConnector}
                    resizeMode="stretch"
                  />
                )}
              </View>
              <View style={styles.timelineContent}>
                <Text style={[styles.timelineTitle, { color: titleColor }]}>
                  {step.title}
                </Text>
                {/* Hide date for action required step */}
                {!(isIssue && details.status === 'action_required') && (
                  <Text style={[styles.timelineDate, { color: dateColor }]}>
                    {step.date}
                  </Text>
                )}
                {step.helperText && (
                  <View style={styles.timelineHelperPill}>
                    <Text style={styles.timelineHelperText}>
                      {step.helperText}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          );
        })}
      </View>
    );
  };

  const renderHeroCard = () => {
    if (!details.hero) {
      return null;
    }
    // Special layout for visa_issued state - congratulations banner
    if (details.status === 'visa_issued') {
      return (
        <View style={styles.congratulationsHeroCard}>
          <Image
            source={require('../assets/congratulations_banner.png')}
            style={styles.congratulationsBanner}
            resizeMode="contain"
          />
          <View style={styles.congratulationsContent}>
            <Image
              source={require('../assets/congrats_icon.png')}
              style={styles.congratsIcon}
            />
            <Text style={styles.congratulationsTitle}>
              {details.hero.title}
            </Text>
            <Text style={styles.congratulationsSubtitle}>
              {details.hero.description}
            </Text>
          </View>
        </View>
      );
    }
    // Special layout for visa_rejected state
    if (details.status === 'visa_rejected') {
      return (
        <View style={styles.rejectedHeroCard}>
          <View style={styles.rejectedHeroIconWrapper}>
            <View style={styles.rejectedHeroIconShadow}>
              <Image
                source={require('../assets/sad_face_emoji.png')}
                style={styles.rejectedHeroIcon}
              />
            </View>
          </View>
          <View style={styles.rejectedHeroTextContainer}>
            <Text style={styles.rejectedHeroTitle}>{details.hero.title}</Text>
            <Text style={styles.rejectedHeroSubtitle}>
              {details.hero.description}
            </Text>
          </View>
        </View>
      );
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
    const isIssued = details.status === 'visa_issued';
    const isRejected = details.status === 'visa_rejected';

    // Special layout for visa_issued: show visa details card and timeline/steps card (separate cards)
    if (isIssued) {
      return (
        <>
          {/* Visa Details Card - with shadow */}
          <View style={styles.shadowCard}>
            <LinearGradient
              colors={['#E9F2F6', '#FFFFFF']}
              style={styles.headerGradient}
            >
              <View style={styles.cardHeader}>
                <View style={styles.headerContent}>
                  <View style={styles.flagTitleRow}>
                    <Image
                      source={{
                        uri: `https://flagcdn.com/w80/${details.countryCode}.png`,
                      }}
                      style={styles.flagImage}
                    />
                    <Text style={styles.destinationText}>
                      {details.destination}
                    </Text>
                  </View>
                </View>
              </View>
            </LinearGradient>
            <View style={styles.cardBody}>
              <View style={styles.cardHeader}>
                <View style={styles.headerContent}>
                  <Text style={styles.visaMetaText}>
                    {details.visaInfo.split('\n')[0]}
                  </Text>
                  {details.visaInfo.split('\n')[1] && (
                    <Text style={styles.visaMetaText}>
                      {details.visaInfo.split('\n')[1]}
                    </Text>
                  )}
                  <View style={styles.validityPill}>
                    <Text style={styles.validityText}>
                      {details.validityLabel}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Visa Details Section */}
              {details.documents && details.documents.items && (
                <>
                  <View style={styles.cardDivider} />
                  <View>
                    {details.documents.items.map((item: any) => (
                      <View key={item.id} style={styles.visaDetailRow}>
                        <Text style={styles.visaDetailLabel}>{item.name}</Text>
                        <Text style={styles.visaDetailValue}>
                          {item.detail}
                        </Text>
                      </View>
                    ))}
                    <View style={styles.visaDetailRow}>
                      <Text style={styles.visaDetailLabel}>Validity</Text>
                      <Text style={styles.visaDetailValue}>
                        60 days from issue
                      </Text>
                    </View>
                    <Text style={styles.issuerText}>
                      Issued by: GDRFA, {details.destination}
                    </Text>
                  </View>
                </>
              )}
            </View>
          </View>

          {/* Timeline/Steps Card - no shadow */}
          <View style={styles.card}>
            {renderTimeline()}
            {details.infoBanner && (
              <View style={styles.rejectedRefundBanner}>
                <Image
                  source={require('../assets/blue_option_error.png')}
                  style={styles.optionError}
                />
                <View style={styles.flexFill}>
                  <Text style={styles.rejectedRefundTitle}>
                    {details.infoBanner.title}
                  </Text>
                  {details.infoBanner.subtitle && (
                    <Text style={styles.rejectedRefundSubtitle}>
                      {details.infoBanner.subtitle}
                    </Text>
                  )}
                </View>
              </View>
            )}
          </View>
        </>
      );
    }

    // Special layout for visa_rejected state - separate cards
    if (isRejected) {
      return (
        <>
          {/* Visa Details Card - separate */}
          <View style={styles.rejectedCardWrapper}>
            <View style={styles.shadowCard}>
              <LinearGradient
                colors={['#E9F2F6', '#FFFFFF']}
                style={styles.headerGradient}
              >
                <View style={styles.cardHeader}>
                  <View style={styles.headerContent}>
                    <View style={styles.flagTitleRow}>
                      <Image
                        source={{
                          uri: `https://flagcdn.com/w80/${details.countryCode}.png`,
                        }}
                        style={styles.flagImage}
                      />
                      <Text style={styles.destinationText}>
                        {details.destination}
                      </Text>
                    </View>
                  </View>
                </View>
              </LinearGradient>
              <View style={styles.cardBody}>
                <View style={styles.cardHeader}>
                  <View style={styles.headerContent}>
                    <Text style={styles.visaMetaText}>
                      {details.visaInfo.split('\n')[0]}
                    </Text>
                    {details.visaInfo.split('\n')[1] && (
                      <Text style={styles.visaMetaText}>
                        {details.visaInfo.split('\n')[1]}
                      </Text>
                    )}
                    <View style={styles.validityPill}>
                      <Text style={styles.validityText}>
                        {details.validityLabel}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
            </View>

            {/* Reason Card Section - actionFooter style attached to card */}
            {details.reasonCard && (
              <View style={styles.rejectedActionFooter}>
                <View style={styles.rejectedActionMessage}>
                  <Image
                    source={require('../assets/option_error.png')}
                    style={styles.optionError}
                  />
                  <View style={styles.flexFill}>
                    <Text style={styles.rejectedActionReasonTitle}>
                      {details.reasonCard.title}
                    </Text>
                    <Text style={styles.rejectedActionReasonText}>
                      {details.reasonCard.description}
                    </Text>
                  </View>
                </View>
              </View>
            )}
          </View>

          {/* Timeline/Steps Card - separate, no shadow */}
          <View style={styles.card}>
            {renderTimeline()}

            {/* Refund Information Section */}
            {details.infoBanner && (
              <View style={styles.rejectedRefundBanner}>
                <Image
                  source={require('../assets/blue_option_error.png')}
                  style={styles.optionError}
                />
                <View style={styles.flexFill}>
                  <Text style={styles.rejectedRefundTitle}>
                    {details.infoBanner.title}
                  </Text>
                  {details.infoBanner.subtitle && (
                    <Text style={styles.rejectedRefundSubtitle}>
                      {details.infoBanner.subtitle}
                    </Text>
                  )}
                </View>
              </View>
            )}
          </View>
        </>
      );
    }

    const headerContent = (
      <View style={styles.cardHeaderRow}>
        <View style={styles.flagTitleRow}>
          <Image
            source={{
              uri: `https://flagcdn.com/w80/${details.countryCode}.png`,
            }}
            style={styles.flagImage}
          />
          <Text style={styles.destinationText}>{details.destination}</Text>
        </View>
      </View>
    );

    const bodyContent = (
      <>
        <Text style={styles.visaInfoText}>{details.visaInfo}</Text>
        <View style={styles.validityPill}>
          <Text style={styles.validityText}>{details.validityLabel}</Text>
        </View>
        <View style={styles.cardDivider} />
        {renderTimeline()}
      </>
    );

    if (isProcessing) {
      const gradientColors = ['#F5FBFF', '#FFFFFF'];
      return (
        <View style={[styles.shadowCard, styles.processingCard]}>
          <LinearGradient colors={gradientColors} style={styles.headerGradient}>
            <View style={styles.cardHeader}>{headerContent}</View>
          </LinearGradient>
          <View style={[styles.cardBody, styles.processingCardBody]}>
            {bodyContent}
            {details.infoBanner && (
              <View style={styles.processingInfoBanner}>
                <Image
                  source={require('../assets/info_icon.png')}
                  style={styles.processingInfoIcon}
                />
                <View style={styles.flexFill}>
                  <Text style={[styles.processingInfoTitle]}>
                    {details.infoBanner.title}
                  </Text>
                  {details.infoBanner.subtitle && (
                    <Text style={[styles.processingInfoSubtitle]}>
                      {details.infoBanner.subtitle}
                    </Text>
                  )}
                </View>
              </View>
            )}
          </View>
        </View>
      );
    }

    // Use same gradient as ApplicationCard for all cards
    return (
      <View style={styles.shadowCard}>
        <LinearGradient
          colors={['#E9F2F6', '#FFFFFF']}
          style={styles.headerGradient}
        >
          <View style={styles.cardHeader}>{headerContent}</View>
        </LinearGradient>
        <View style={styles.cardBody}>{bodyContent}</View>
      </View>
    );
  };

  const renderDocuments = () => {
    const statusStyle = getStatusChipStyle(
      mapProgressStatusToApplicationStatus(details.status),
    );
    return (
      <View style={styles.card}>
        <View style={styles.cardHeaderRow}>
          <Text style={styles.cardTitle}>{details.documents.title}</Text>
          {details.documents.statusLabel && (
            <View
              style={[
                styles.statusPill,
                { backgroundColor: statusStyle.backgroundColor },
              ]}
            >
              <Text
                style={[styles.statusPillText, { color: statusStyle.color }]}
              >
                {details.documents.statusLabel}
              </Text>
            </View>
          )}
        </View>
        <View style={styles.infoGrid}>
          {details.documents.items.map(item => (
            <View key={item.id} style={styles.documentRow}>
              <View style={styles.documentThumb}>
                {item.thumbnail ? (
                  <Image source={item.thumbnail} style={styles.documentImage} />
                ) : (
                  <Icon
                    name="document-text-outline"
                    color="#3B4A65"
                    size={16}
                  />
                )}
              </View>
              <View style={styles.documentInfo}>
                <Text style={styles.documentName}>{item.name}</Text>
                <View style={styles.documentStatus}>
                  <Image
                    source={
                      details.status === 'processing'
                        ? require('../assets/successToast.png')
                        : require('../assets/option_error.png')
                    }
                    style={styles.documentStatusImg}
                  />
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
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderApplicantInfo = () => (
    <View style={styles.card}>
      <TouchableOpacity
        activeOpacity={0.7}
        style={styles.cardHeaderRow}
        onPress={() => setIsApplicantInfoExpanded(!isApplicantInfoExpanded)}
      >
        <Text style={styles.cardTitle}>Applicant Information</Text>
        <Image
          source={
            isApplicantInfoExpanded
              ? require('../assets/keyboard_arrow_up.png')
              : require('../assets/keyboard_arrow_down.png')
          }
          style={styles.arrowIcon}
        />
      </TouchableOpacity>
      {isApplicantInfoExpanded && (
        <View style={styles.infoGrid}>
          {details.applicantInfo.map((item, index) => (
            <View key={item.label}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>{item.label}</Text>
                <Text style={styles.infoValue}>{item.value}</Text>
              </View>
              {/* Add dashed divider after "Date of birth" (index 3) */}
              {index === 3 && <View style={styles.infoDivider} />}
            </View>
          ))}
        </View>
      )}
    </View>
  );

  const renderPaymentSummary = () => (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Payment summary</Text>
      <View style={styles.infoGrid}>
        {details.paymentSummary.map(item => (
          <View key={item.label} style={styles.paymentRow}>
            <Text style={styles.paymentLabel}>{item.label}</Text>
            <Text style={styles.paymentValue}>{item.value}</Text>
          </View>
        ))}
      </View>
    </View>
  );

  const renderHelp = () => (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Need help?</Text>
      <View style={styles.helpList}>
        {details.helpChannels.map(channel => (
          <View
            key={channel.id}
            style={[
              styles.helpCard,
              { backgroundColor: channel.backgroundColor },
            ]}
          >
            <View
              style={[
                styles.helpIconWrapper,
                { backgroundColor: channel.iconwrapperColor },
              ]}
            >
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

  // Separate proceed button from other CTAs
  const stickyCTATypes: CTAButton['type'][] = ['proceed', 'applyAgain'];
  const stickyCTA = details.ctas?.find(cta =>
    stickyCTATypes.includes(cta.type),
  );
  const otherCTAs =
    details.ctas?.filter(cta => !stickyCTATypes.includes(cta.type)) || [];

  const renderCTAs = () => {
    if (!otherCTAs.length) return null;
    // Note: visa_rejected and visa_issued CTAs are handled by renderStickyProceedButton
    if (otherCTAs.length === 1) {
      const [cta] = otherCTAs;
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
        {otherCTAs.map(cta => (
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

  const renderStickyProceedButton = () => {
    // Special layout for visa_issued: show Email Visa and Download Visa buttons sticky
    if (details.status === 'visa_issued') {
      const emailCTA = details.ctas?.find(cta => cta.type === 'email');
      const downloadCTA = details.ctas?.find(cta => cta.type === 'download');

      if (emailCTA && downloadCTA) {
        return (
          <View style={styles.stickyButtonContainer}>
            <View style={styles.rejectedButtonsRow}>
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => handleCTA(emailCTA)}
                style={styles.rejectedApplyAgainButton}
              >
                <Text style={styles.rejectedApplyAgainButtonText}>
                  {emailCTA.label}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => handleCTA(downloadCTA)}
                style={styles.rejectedGetHelpButton}
              >
                <Text style={styles.rejectedGetHelpButtonText}>
                  {downloadCTA.label}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        );
      }
    }

    if (!stickyCTA) return null;

    // Special layout for visa_rejected: show both Apply again and Get help buttons
    if (details.status === 'visa_rejected') {
      return (
        <View style={styles.stickyButtonContainer}>
          <View style={styles.rejectedButtonsRow}>
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => handleCTA(stickyCTA)}
              style={styles.rejectedApplyAgainButton}
            >
              <Text style={styles.rejectedApplyAgainButtonText}>
                {stickyCTA.label}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => {
                // Handle get help action
              }}
              style={styles.rejectedGetHelpButton}
            >
              <Text style={styles.rejectedGetHelpButtonText}>Get help</Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    }

    return (
      <View style={styles.stickyButtonContainer}>
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => handleCTA(stickyCTA)}
          style={styles.stickyProceedButton}
        >
          <Text style={styles.stickyProceedButtonText}>{stickyCTA.label}</Text>
        </TouchableOpacity>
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

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {details.alertBanner && (
          <View
            style={[
              styles.alertBanner,
              details.alertBanner.type === 'action_required' &&
                styles.alertBannerActionRequired,
            ]}
          >
            <Image
              source={require('../assets/option_error.png')}
              style={styles.optionError}
            />
            <View style={styles.flexFill}>
              <Text
                style={[
                  styles.alertBannerTitle,
                  styles.alertBannerTitleActionRequired,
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
        {renderOverviewCard()}

        {/* Reason card is now inside overview card for rejected state */}
        {details.reasonCard && details.status !== 'visa_rejected' && (
          <View style={styles.reasonCard}>
            <View style={styles.reasonCardHeader}>
              <Icon name="alert-circle" size={16} color="#BB0F0C" />
              <Text style={styles.reasonCardTitle}>
                {details.reasonCard.title}
              </Text>
            </View>
            <Text style={styles.reasonDescription}>
              {details.reasonCard.description}
            </Text>
          </View>
        )}

        {/* Hide documents card for visa_rejected and visa_issued states */}
        {details.status !== 'visa_rejected' &&
          details.status !== 'visa_issued' &&
          renderDocuments()}
        {renderApplicantInfo()}
        {/* Hide payment summary card for visa_issued state */}
        {details.status !== 'visa_issued' && renderPaymentSummary()}
        {renderHelp()}

        {/* Refund info is now inside overview card for rejected state */}
        {details.infoBanner &&
          details.status !== 'processing' &&
          details.status !== 'visa_issued' &&
          details.status !== 'visa_rejected' && (
            <View
              style={[
                styles.infoBanner,
                details.infoBanner.type === 'visa_rejected' &&
                  styles.infoBannerRejected,
              ]}
            >
              <Icon name="information-circle" size={18} color="#0F5EA8" />
              <View style={styles.flexFill}>
                <Text style={styles.infoBannerTitle}>
                  {details.infoBanner.title}
                </Text>
                {details.infoBanner.subtitle && (
                  <Text style={styles.infoBannerSubtitle}>
                    {details.infoBanner.subtitle}
                  </Text>
                )}
              </View>
            </View>
          )}

        <View style={styles.footerLinksRow}>
          {details.footerLinks.map(link => (
            <TouchableOpacity key={link} style={styles.footerLink}>
              <Text style={styles.footerLinkText}>{link}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Hide CTAs for visa_rejected and visa_issued (they're now sticky) */}
        {details.status !== 'visa_rejected' &&
          details.status !== 'visa_issued' &&
          renderCTAs()}
      </ScrollView>
      {renderStickyProceedButton()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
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
    paddingTop: Platform.OS === 'ios' ? ScaleFont(25) : ScaleFont(35),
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
    alignItems: 'flex-start',
    columnGap: ScaleFont(8),
    marginBottom: ScaleFont(12),
    paddingHorizontal: ScaleFont(16),
    paddingVertical: ScaleFont(10),
    borderRadius: ScaleFont(14),
  },
  alertBannerActionRequired: {
    backgroundColor: '#F8E7E7',
  },
  optionError: {
    width: ScaleFont(14),
    height: ScaleFont(14),
    resizeMode: 'contain',
  },
  alertBannerTitle: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
  },
  alertBannerTitleActionRequired: {
    color: '#BB0F0C',
  },
  alertBannerMessage: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: '#BB0F0C',
  },
  scrollContent: {
    paddingHorizontal: ScaleFont(28),
    paddingBottom: ScaleFont(20),
  },
  shadowCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: ScaleFont(20),
    marginBottom: ScaleFont(18),
    borderWidth: ScaleFont(2),
    borderColor: '#F2F2F8',
    zIndex: 1,
    overflow: 'hidden',
    paddingBottom: ScaleFont(18),
  },
  card: {
    paddingHorizontal: ScaleFont(18),
    paddingVertical: ScaleFont(15),
    backgroundColor: '#FFFFFF',
    borderRadius: ScaleFont(20),
    marginBottom: ScaleFont(18),
    borderWidth: ScaleFont(2),
    borderColor: '#F2F2F8',
    zIndex: 1,
    overflow: 'hidden',
  },
  headerGradient: {
    borderTopLeftRadius: ScaleFont(20),
    borderTopRightRadius: ScaleFont(20),
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(12),
  },
  cardBody: {
    backgroundColor: '#FFFFFF',
    paddingTop: ScaleFont(5),
    paddingHorizontal: ScaleFont(18),
  },
  processingCardBody: {
    paddingHorizontal: ScaleFont(18),
  },
  headerContent: {
    flex: 1,
  },
  processingCard: {
    // Padding handled by cardBody
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  flagTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(10),
    paddingHorizontal: ScaleFont(18),
    paddingTop: ScaleFont(18),
  },
  destinationText: {
    fontSize: ScaleFont(16),
    fontFamily: Fonts.PoppinsMedium,
    color: '#00366B',
  },
  cardTitle: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(16),
    color: '#00366B',
  },
  flagImage: {
    width: ScaleFont(18),
    height: ScaleFont(18),
    borderRadius: ScaleFont(16),
  },
  visaInfoText: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: '#00366B',
    lineHeight: ScaleFont(18),
  },
  visaMetaText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: '#00366B',
    lineHeight: ScaleFont(22),
  },
  validityPill: {
    alignSelf: 'flex-start',
    backgroundColor: '#E6F2FF',
    borderRadius: ScaleFont(100),
    paddingHorizontal: ScaleFont(12),
    paddingVertical: ScaleFont(4),
    marginTop: ScaleFont(10),
  },
  validityText: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(10),
    color: '#00366B',
  },
  cardDivider: {
    marginHorizontal: 0,
    height: 1,
    borderBottomWidth: 0.6,
    borderColor: '#E4E4F3',
    borderStyle: 'dashed',
    marginVertical: ScaleFont(18),
  },
  visaDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: ScaleFont(12),
  },
  visaDetailLabel: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: '#707478',
    flex: 1,
  },
  visaDetailValue: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: '#00366B',
    flex: 1,
    textAlign: 'right',
  },
  issuerText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(10),
    color: '#BDBFC1',
    marginTop: ScaleFont(8),
  },
  timelineContainer: {
    gap: 0,
  },
  timelineRow: {
    flexDirection: 'row',
    gap: ScaleFont(12),
  },
  timelineIndicatorWrapper: {
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  timelineIndicator: {
    width: ScaleFont(35),
    height: ScaleFont(35),
    borderRadius: ScaleFont(18),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 0,
  },
  timelineIndicatorBorder: {
    position: 'absolute',
    width: ScaleFont(35),
    height: ScaleFont(35),
    borderRadius: ScaleFont(18),
    borderWidth: ScaleFont(2),
    borderColor: 'transparent',
    borderRightColor: '#E0E6EF',
    borderTopColor: '#E0E6EF',
    transform: [{ rotate: '-45deg' }],
  },
  timelineIcon: {
    width: ScaleFont(10),
    height: ScaleFont(10),
    resizeMode: 'contain',
  },
  timelineIconLarge: {
    width: ScaleFont(16),
    height: ScaleFont(16),
  },
  timelineConnector: {
    width: ScaleFont(3),
    height: ScaleFont(20),
    marginTop: ScaleFont(5),
    marginBottom: ScaleFont(5),
  },
  timelineContent: {
    flex: 1,
  },
  timelineTitle: {
    fontFamily: Fonts.PoppinsMedium,
    color: '#00366B',
    fontSize: ScaleFont(12),
  },
  timelineDate: {
    fontFamily: Fonts.PoppinsRegular,
    color: '#54595E',
    fontSize: ScaleFont(12),
  },
  timelineHelperPill: {
    marginTop: ScaleFont(6),
    alignSelf: 'flex-start',
    backgroundColor: '#F8E7E7',
    borderRadius: ScaleFont(20),
    paddingHorizontal: ScaleFont(12),
    paddingVertical: ScaleFont(4),
  },
  timelineHelperText: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(10),
    color: '#BB0F0C',
  },
  documentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: ScaleFont(15),
  },
  documentThumb: {
    width: ScaleFont(44),
    height: ScaleFont(44),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: ScaleFont(12),
    borderWidth: ScaleFont(1),
    borderColor: '#EAEAEB',
    borderRadius: ScaleFont(6),
    padding: ScaleFont(5),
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
    fontSize: ScaleFont(12),
  },
  documentStatus: {
    flexDirection: 'row',
    columnGap: ScaleFont(5),
    alignItems: 'flex-start',
  },
  documentStatusImg: {
    width: ScaleFont(12),
    height: ScaleFont(12),
    resizeMode: 'contain',
  },
  documentDetail: {
    fontFamily: Fonts.PoppinsRegular,
    color: '#4E5F73',
    fontSize: ScaleFont(11),
  },
  documentDetailDanger: {
    color: '#BB0F0C',
  },
  statusPill: {
    paddingHorizontal: ScaleFont(8),
    paddingVertical: ScaleFont(4),
    borderRadius: ScaleFont(20),
  },
  statusPillText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(11),
  },
  infoGrid: {
    paddingTop: ScaleFont(15),
  },
  infoRow: {
    marginBottom: ScaleFont(5),
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  infoLabel: {
    fontFamily: Fonts.PoppinsRegular,
    color: '#707478',
    fontSize: ScaleFont(14),
    flex: 1,
  },
  infoValue: {
    fontFamily: Fonts.PoppinsMedium,
    color: '#00366B',
    fontSize: ScaleFont(14),
    flex: 1,
    textAlign: 'right',
  },
  infoDivider: {
    height: 1,
    borderBottomWidth: 0.6,
    borderColor: '#E4E4F3',
    borderStyle: 'dashed',
    marginTop: ScaleFont(10),
    marginBottom: ScaleFont(20),
  },
  paymentRow: {
    marginBottom: ScaleFont(10),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  paymentLabel: {
    fontFamily: Fonts.PoppinsRegular,
    color: '#707478',
    fontSize: ScaleFont(14),
  },
  paymentValue: {
    fontFamily: Fonts.PoppinsMedium,
    color: '#00366B',
    fontSize: ScaleFont(14),
    textAlign: 'right',
  },
  helpList: {
    gap: ScaleFont(12),
    marginTop: ScaleFont(15),
  },
  helpCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(12),
    borderRadius: ScaleFont(10),
    padding: ScaleFont(14),
  },
  helpIconWrapper: {
    width: ScaleFont(32),
    height: ScaleFont(32),
    borderRadius: ScaleFont(6),
    alignItems: 'center',
    justifyContent: 'center',
  },
  helpIcon: {
    width: ScaleFont(18),
    height: ScaleFont(18),
    resizeMode: 'contain',
  },
  helpTitle: {
    fontFamily: Fonts.PoppinsRegular,
    color: '#262626',
    fontSize: ScaleFont(14),
  },
  helpSubtitle: {
    fontFamily: Fonts.PoppinsRegular,
    color: '#737373',
    fontSize: ScaleFont(12),
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(10),
    borderRadius: ScaleFont(16),
    padding: ScaleFont(14),
    marginBottom: ScaleFont(16),
  },
  infoBannerRejected: {
    backgroundColor: '#EAF4FF',
  },
  processingInfoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: ScaleFont(10),
    backgroundColor: '#E6F2FF',
    borderRadius: ScaleFont(14),
    padding: ScaleFont(12),
    marginTop: ScaleFont(16),
  },
  processingInfoIcon: {
    width: ScaleFont(18),
    height: ScaleFont(18),
    resizeMode: 'contain',
  },
  processingInfoTitle: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: '#0087FA',
  },
  processingInfoSubtitle: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: '#0087FA',
  },
  processingInfoTitleSuccess: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: '#07A654',
  },
  processingInfoSubtitleSuccess: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(11),
    color: '#07A654',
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
    backgroundColor: '#F8E7E7',
    borderRadius: ScaleFont(20),
    padding: ScaleFont(18),
    marginBottom: ScaleFont(18),
    borderWidth: 2,
    borderColor: '#F2F2F8',
  },
  reasonCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(8),
    marginBottom: ScaleFont(8),
  },
  reasonCardTitle: {
    fontFamily: Fonts.PoppinsSemiBold,
    color: '#BB0F0C',
    fontSize: ScaleFont(14),
  },
  reasonDescription: {
    fontFamily: Fonts.PoppinsRegular,
    color: '#BB0F0C',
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
    flexWrap: 'wrap',
    gap: ScaleFont(12),
  },
  footerLink: {
    paddingVertical: ScaleFont(6),
  },
  footerLinkText: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: '#0087FA',
    textDecorationLine: 'underline',
  },
  flexFill: {
    flex: 1,
  },
  stickyProceedButton: {
    backgroundColor: '#0080FF',
    paddingVertical: ScaleFont(12),
    borderRadius: ScaleFont(10),
    borderStartEndRadius: ScaleFont(10),
    borderEndEndRadius: ScaleFont(10),
    borderBottomWidth: ScaleFont(6),
    borderBottomColor: '#0868cfff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stickyProceedButtonText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(14),
    color: '#FFFFFF',
    textAlign: 'center',
  },
  stickyButtonContainer: {
    backgroundColor: '#fff',
    borderTopWidth: ScaleFont(1),
    borderTopColor: '#E6F2FF',
    paddingHorizontal: ScaleFont(28),
    paddingTop: ScaleFont(15),
    paddingBottom: ScaleFont(25),
  },
  arrowIcon: {
    width: ScaleFont(25),
    height: ScaleFont(25),
  },
  // Rejected state hero card styles
  rejectedHeroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: ScaleFont(16),
  },
  rejectedHeroIconWrapper: {
    marginRight: ScaleFont(15),
  },
  rejectedHeroIconShadow: {
    width: ScaleFont(84),
    height: ScaleFont(84),
    borderRadius: ScaleFont(40),
    backgroundColor: '#F8E7E7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rejectedHeroIcon: {
    width: ScaleFont(60),
    height: ScaleFont(60),
    resizeMode: 'contain',
  },
  rejectedHeroTextContainer: {
    flex: 1,
  },
  rejectedHeroTitle: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(16),
    color: '#BB0F0C',
    marginBottom: ScaleFont(4),
  },
  rejectedHeroSubtitle: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: '#BB0F0C',
    lineHeight: ScaleFont(20),
  },
  // Congratulations hero card styles for visa_issued
  congratulationsHeroCard: {
    position: 'relative',
    width: '100%',
    height: ScaleFont(200), 
  },
  congratulationsBanner: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover', // or 'contain' if you prefer no crop
  },
  congratulationsContent: {
    position: 'absolute',
    top: 20,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  congratsIcon: {
    width: ScaleFont(65),
    height: ScaleFont(65),
    resizeMode: 'contain',
    marginBottom: ScaleFont(12),
  },
  congratulationsTitle: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(16),
    color: '#07A654',
    marginBottom: ScaleFont(6),
  },
  congratulationsSubtitle: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: '#07A654',
    textAlign: 'center',
  },
  // Rejected card wrapper
  rejectedCardWrapper: {
    marginBottom: ScaleFont(18),
  },
  // Rejected action footer (reason card) - same style as ApplicationCard actionFooter
  rejectedActionFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8E7E7',
    borderBottomLeftRadius: ScaleFont(20),
    borderBottomRightRadius: ScaleFont(20),
    borderWidth: 1,
    borderTopWidth: 0,
    borderColor: '#F8E7E7',
    paddingTop: ScaleFont(30),
    paddingBottom: ScaleFont(12),
    paddingHorizontal: ScaleFont(16),
    marginTop: -ScaleFont(35),
    gap: ScaleFont(25),
  },
  rejectedActionMessage: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
    gap: ScaleFont(6),
  },
  rejectedActionReasonTitle: {
    fontFamily: Fonts.PoppinsMedium,
    color: '#BB0F0C',
    fontSize: ScaleFont(10),
    marginBottom: ScaleFont(2),
  },
  rejectedActionReasonText: {
    fontFamily: Fonts.PoppinsRegular,
    color: '#BB0F0C',
    fontSize: ScaleFont(10),
    lineHeight: ScaleFont(18),
  },
  // Rejected refund banner styles (within overview card)
  rejectedRefundBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: ScaleFont(10),
    backgroundColor: '#EAF4FF',
    borderRadius: ScaleFont(12),
    padding: ScaleFont(14),
    marginTop: ScaleFont(16),
  },
  rejectedRefundTitle: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: '#00366B',
    marginBottom: ScaleFont(2),
  },
  rejectedRefundSubtitle: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: '#00366B',
  },
  // Rejected buttons row styles
  rejectedButtonsRow: {
    flexDirection: 'row',
    gap: ScaleFont(12),
  },
  rejectedApplyAgainButton: {
    flex: 1,
    paddingVertical: ScaleFont(12),
    borderRadius: ScaleFont(10),
    borderWidth: ScaleFont(1),
    borderColor: '#BDBFC1',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderStartEndRadius: ScaleFont(10),
    borderEndEndRadius: ScaleFont(10),
    borderBottomWidth: ScaleFont(6),
    borderBottomColor: '#BDBFC1',
  },
  rejectedApplyAgainButtonText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(14),
    color: '#00366B',
  },
  rejectedGetHelpButton: {
    flex: 1,
    backgroundColor: '#0080FF',
    borderRadius: ScaleFont(10),
    paddingVertical: ScaleFont(12),
    borderBottomWidth: ScaleFont(6),
    borderBottomColor: '#0868cfff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rejectedGetHelpButtonText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(14),
    color: '#FFFFFF',
  },
});

export default ApplicationProgressScreen;
