import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { Linking, Share, TouchableOpacity } from 'react-native';
import ApplicationProgressScreen from '../src/screens/ApplicationProgressScreen';

const mockGoBack = jest.fn();
const mockNavigate = jest.fn();
const mockUseRoute = jest.fn();
const mockOpenURL = jest
  .spyOn(Linking, 'openURL')
  .mockResolvedValue(undefined as any);
jest.spyOn(Share, 'share').mockResolvedValue({
  action: 'sharedAction',
});

jest.mock('@react-navigation/native', () => {
  const React = require('react');
  return {
    useNavigation: () => ({
      goBack: mockGoBack,
      navigate: mockNavigate,
    }),
    useRoute: () => mockUseRoute(),
    useFocusEffect: (callback: () => void | (() => void)) => {
      React.useEffect(() => callback(), [callback]);
    },
  };
});

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, options?: { defaultValue?: string }) =>
      options?.defaultValue ?? key,
  }),
}));

jest.mock('i18next', () => ({
  t: (key: string, options?: Record<string, any>) => {
    if (options?.defaultValue) {
      return options.defaultValue;
    }
    if (key === 'issued_by') {
      return `issued_by:${options?.issuer}:${options?.country}`;
    }
    if (key === 'get_it_on_short') {
      return `get_it_on_short:${options?.date}`;
    }
    if (key === 'sent_mail_on') {
      return `sent_mail_on:${options?.date}`;
    }
    if (key === 'visa_copy_emailed_on') {
      return `visa_copy_emailed_on:${options?.email}`;
    }
    if (key === 'business_hours') {
      return `business_hours:${options?.days}:${options?.time}`;
    }
    return key;
  },
}));

jest.mock('react-native-linear-gradient', () => {
  const React = require('react');
  const { View } = require('react-native');
  return ({ children, ...props }: any) => <View {...props}>{children}</View>;
});

jest.mock('react-native-safe-area-context', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    SafeAreaView: ({ children, ...props }: any) => (
      <View {...props}>{children}</View>
    ),
  };
});

jest.mock('react-native-vector-icons/MaterialIcons', () => 'Icon');

const mockFetch = jest.fn();
const mockConfig = jest.fn(() => ({ fetch: mockFetch }));
const mockCopyToMediaStore = jest.fn();
const blobUtilMock = {
  config: mockConfig,
  fs: {
    dirs: {
      DocumentDir: '/tmp',
    },
  },
  MediaCollection: {
    copyToMediaStore: mockCopyToMediaStore,
  },
};

jest.mock('react-native-blob-util', () => ({
  __esModule: true,
  ...blobUtilMock,
  default: blobUtilMock,
}));

jest.mock('../src/screens/applicationProgress/receiptPdf', () => ({
  downloadReceiptAsPdf: jest.fn().mockResolvedValue({
    success: true,
  }),
}));

jest.mock('../src/common/CommonToast', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return ({ visible, message }: any) =>
    visible ? <Text>{message}</Text> : null;
});

jest.mock(
  '../src/components/application/applicationComponents/ApplicationDetailsReviewModal',
  () => {
    const React = require('react');
    const { View, Text } = require('react-native');
    return ({ visible, traveler }: any) =>
      visible ? (
        <View>
          <Text>application-details-modal</Text>
          <Text>{traveler?.name}</Text>
          <Text>{traveler?.passport?.passportNumber}</Text>
        </View>
      ) : null;
  },
);

jest.mock('../src/screens/ApplicationProgressScreenComponents', () => {
  const React = require('react');
  const { View, Text, TouchableOpacity } = require('react-native');
  return {
    TrackingDetailsDocumentsCard: ({
      title,
      actionLabel,
      onPressAction,
      bannerText,
    }: any) => (
      <View>
        <Text>{title}</Text>
        <Text>{bannerText}</Text>
        <TouchableOpacity onPress={onPressAction}>
          <Text>{actionLabel}</Text>
        </TouchableOpacity>
      </View>
    ),
  };
});

jest.mock('../src/screens/applicationProgress/ApplicationTabs', () => {
  const React = require('react');
  const { View, Text, TouchableOpacity } = require('react-native');

  const TabStatus = {
    ACTION_REQUIRED: 'action required',
    IN_PROGRESS: 'in progress',
    COMPLETED: 'completed',
    REJECTED: 'rejected',
  };

  const BannerVariant = {
    PROCESSING: 'processing',
    SUCCESS: 'success',
    ACTION_REQUIRED: 'action_required',
    REJECTED: 'rejected',
  };

  const ApplicationTabs = ({ label, tabs, activeIndex, onChange }: any) => (
    <View>
      <Text>{label}</Text>
      {tabs.map((tab: string, idx: number) => (
        <TouchableOpacity key={tab} onPress={() => onChange(idx)}>
          <Text>{tab}</Text>
          {activeIndex === idx ? <Text>active:{tab}</Text> : null}
        </TouchableOpacity>
      ))}
    </View>
  );

  return { ApplicationTabs, TabStatus, BannerVariant };
});

jest.mock('../src/screens/applicationProgress', () => {
  const React = require('react');
  const { View, Text, TouchableOpacity } = require('react-native');
  const {
    ApplicationTabs,
  } = require('../src/screens/applicationProgress/ApplicationTabs');

  return {
    ApplicationTabs,
    OrderDetailsTopCard: ({ destination, visaInfo, validityLabel }: any) => (
      <View>
        <Text>{destination}</Text>
        <Text>{visaInfo}</Text>
        <Text>{validityLabel}</Text>
      </View>
    ),
    QuickActionsRow: ({
      onPressPaymentSummary,
      onPressInsurance,
      insuranceDisabled,
    }: any) => (
      <View>
        <TouchableOpacity onPress={onPressPaymentSummary}>
          <Text>payment_summary</Text>
        </TouchableOpacity>
        {insuranceDisabled ? (
          <Text>select_insurance_disabled</Text>
        ) : (
          <TouchableOpacity onPress={onPressInsurance}>
            <Text>select_insurance</Text>
          </TouchableOpacity>
        )}
      </View>
    ),
    StatusBanner: ({
      variant,
      title,
      subtitle,
      onTalkToAgent,
      onAskAI,
    }: any) => (
      <View>
        <Text>{variant}</Text>
        <Text>{title}</Text>
        <Text>{subtitle}</Text>
        {onTalkToAgent ? (
          <TouchableOpacity onPress={onTalkToAgent}>
            <Text>talk_to_an_agent</Text>
          </TouchableOpacity>
        ) : null}
        {onAskAI ? (
          <TouchableOpacity onPress={onAskAI}>
            <Text>ask_ai</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    ),
    TrackingDetailsInProgressCard: ({
      title,
      actionLabel,
      onPressAction,
    }: any) => (
      <View>
        <Text>{title}</Text>
        <TouchableOpacity onPress={onPressAction}>
          <Text>{actionLabel}</Text>
        </TouchableOpacity>
      </View>
    ),
    TrackingDetailsVisaCard: ({
      title,
      actionLabel,
      onPressAction,
      infoTitle,
    }: any) => (
      <View>
        <Text>{title}</Text>
        <Text>{infoTitle}</Text>
        <TouchableOpacity onPress={onPressAction}>
          <Text>{actionLabel}</Text>
        </TouchableOpacity>
      </View>
    ),
    RejectedTrackingCard: ({ title, actionLabel, onPressAction }: any) => (
      <View>
        <Text>{title}</Text>
        <TouchableOpacity onPress={onPressAction}>
          <Text>{actionLabel}</Text>
        </TouchableOpacity>
      </View>
    ),
    SimpleLinkCard: ({ title, actionLabel, onPressAction }: any) => (
      <View>
        <Text>{title}</Text>
        <TouchableOpacity onPress={onPressAction}>
          <Text>{actionLabel}</Text>
        </TouchableOpacity>
      </View>
    ),
    InsuranceDetailsCard: ({ title, actionLabel, onPressAction }: any) => (
      <View>
        <Text>{title}</Text>
        <TouchableOpacity onPress={onPressAction}>
          <Text>{actionLabel}</Text>
        </TouchableOpacity>
      </View>
    ),
    NeedHelpCard: () => <Text>need_help</Text>,
    FooterLinksRow: ({ links }: any) => (
      <View>{links.map((link: string) => <Text key={link}>{link}</Text>)}</View>
    ),
    PaymentSummaryModal: ({ visible }: any) =>
      visible ? <Text>payment-summary-modal</Text> : null,
    SelectInsuranceModal: ({ visible }: any) =>
      visible ? <Text>select-insurance-modal</Text> : null,
    TrackingDetailsBottomSheet: ({ visible, steps, ctaLabel, onPressCTA }: any) =>
      visible ? (
        <View>
          <Text>tracking-details-modal</Text>
          {steps.map((step: any) => (
            <Text key={step.id}>{step.title}</Text>
          ))}
          <TouchableOpacity onPress={onPressCTA}>
            <Text>{ctaLabel}</Text>
          </TouchableOpacity>
        </View>
      ) : null,
    CongratulationsBanner: () => <Text>congratulations-banner</Text>,
    CompletedFooterButtons: ({ onEmailVisa, onDownloadVisa }: any) => (
      <View>
        <TouchableOpacity onPress={onEmailVisa}>
          <Text>email_visa</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onDownloadVisa}>
          <Text>download_visa</Text>
        </TouchableOpacity>
      </View>
    ),
  };
});

describe('ApplicationProgressScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseRoute.mockReturnValue({
      params: { applicationId: 'applied-processing' },
    });
    mockFetch.mockReturnValue({
      then: jest.fn().mockReturnThis(),
      catch: jest.fn(),
    });
  });

  it('renders the current processing screen state', () => {
    const { getByText } = render(<ApplicationProgressScreen />);

    expect(getByText('order_details')).toBeTruthy();
    expect(getByText('United Arab Emirates')).toBeTruthy();
    expect(getByText('payment_summary')).toBeTruthy();
    expect(getByText('select_insurance')).toBeTruthy();
    expect(getByText('applications')).toBeTruthy();
    expect(getByText('processing')).toBeTruthy();
    expect(getByText('visa_processing')).toBeTruthy();
    expect(getByText('applications_details')).toBeTruthy();
    expect(getByText('need_help')).toBeTruthy();
  });

  it('handles header back navigation', () => {
    const { UNSAFE_getAllByType } = render(<ApplicationProgressScreen />);

    fireEvent.press(UNSAFE_getAllByType(TouchableOpacity)[0]);

    expect(mockGoBack).toHaveBeenCalledTimes(1);
  });

  it('opens the payment summary modal from the quick action', () => {
    const { getByText } = render(<ApplicationProgressScreen />);

    fireEvent.press(getByText('payment_summary'));

    expect(getByText('payment-summary-modal')).toBeTruthy();
  });

  it('opens tracking details from the track action', () => {
    const { getAllByText, getByText } = render(<ApplicationProgressScreen />);

    fireEvent.press(getAllByText('track_visa')[0]);

    expect(getByText('tracking-details-modal')).toBeTruthy();
    expect(getByText('application_created')).toBeTruthy();
    expect(getByText('got_it')).toBeTruthy();
  });

  it('opens application details from the simple link card', () => {
    const { getAllByText, getByText } = render(<ApplicationProgressScreen />);

    fireEvent.press(getAllByText('view')[0]);

    expect(getByText('application-details-modal')).toBeTruthy();
    expect(getByText('Harsh Chaudhari')).toBeTruthy();
    expect(getByText('M7654321')).toBeTruthy();
  });

  it('switches to the completed applicant state and handles completed actions', async () => {
    const { getByText } = render(<ApplicationProgressScreen />);

    fireEvent.press(getByText('Jane Doe'));

    expect(getByText('congratulations-banner')).toBeTruthy();
    expect(getByText('visa_copy_emailed_on:john@gmail.com')).toBeTruthy();
    expect(getByText('insurance_details')).toBeTruthy();
    expect(getByText('email_visa')).toBeTruthy();
    expect(getByText('download_visa')).toBeTruthy();

    fireEvent.press(getByText('email_visa'));
    await waitFor(() => {
      expect(mockOpenURL).toHaveBeenCalledWith('mailto:support@musafir.com');
    });
  });

  it('switches to the action required applicant state', () => {
    const { getByText, getAllByText } = render(<ApplicationProgressScreen />);

    fireEvent.press(getByText('Alex Johnson'));

    expect(getAllByText('action_required').length).toBeGreaterThan(0);
    expect(
      getByText(
        'please_complete_the_pending_items_to_avoid_delay_in_processing',
      ),
    ).toBeTruthy();
    expect(getByText('get_it_on')).toBeTruthy();
  });

  it('switches to the rejected applicant state and handles support actions', async () => {
    const { getByText } = render(<ApplicationProgressScreen />);

    fireEvent.press(getByText('Raone'));

    expect(getByText('rejected')).toBeTruthy();
    expect(getByText('application_not_approved')).toBeTruthy();
    expect(getByText('talk_to_an_agent')).toBeTruthy();
    expect(getByText('ask_ai')).toBeTruthy();
    expect(getByText('select_insurance_disabled')).toBeTruthy();

    fireEvent.press(getByText('talk_to_an_agent'));
    await waitFor(() => {
      expect(mockOpenURL).toHaveBeenCalledWith('tel:+918000123456');
    });

    fireEvent.press(getByText('ask_ai'));
    expect(mockNavigate).toHaveBeenCalledWith('InspireScreen', {
      fromLauncher: false,
    });
  });
});
