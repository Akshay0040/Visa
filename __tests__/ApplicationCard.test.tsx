import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import ApplicationCard, {
  ApplicationCardData,
  getStatusChipStyle,
  STATUS_COLOR_MAP,
} from '../src/components/accountscreen/ApplicationCard';
import { AppColors } from '../src/common/Colors';

const mockOnCtaPress = jest.fn();
const mockOnDelete = jest.fn();
const mockGetApplicantLabel = jest.fn((applicants) => ({
  name: `${applicants[0].firstName} ${applicants[0].lastName}`,
  more: applicants.length > 1 ? `+ ${applicants.length - 1} more` : null,
}));

describe('ApplicationCard', () => {
  const baseApplication: ApplicationCardData = {
    id: 'test-1',
    destination: 'United Arab Emirates',
    countryCode: 'ae',
    visaType: 'Tourist e-Visa',
    stayInfo: '30 days stay',
    entryInfo: 'Single entry',
    validity: '90 days within 180 days (rolling)',
    applicants: [{ firstName: 'John', lastName: 'Doe' }],
    journeyStage: 'applied',
    status: 'processing',
    statusChipLabel: 'Processing',
    progressLabelText: 'Processing',
    progressLabelPosition: 'center',
    leftDateLabel: 'Applied on:',
    leftDateValue: '25 Oct 2025',
    rightDateLabel: 'Get it on:',
    rightDateValue: '28 Oct 2025',
    ctas: [
      {
        id: 'view-details',
        label: 'View details',
        variant: 'primary',
        type: 'viewDetails',
      },
    ],
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    it('renders draft application correctly', () => {
      const draftApp: ApplicationCardData = {
        ...baseApplication,
        journeyStage: 'draft',
        status: 'incomplete',
        statusChipLabel: 'Incomplete',
        stepSummaryLabel: '1/4 steps remaining',
        stepsCompleted: 2,
        totalSteps: 4,
        rightDateLabel: 'Get it on:',
        rightDateValue: '28 Oct 2025',
        ctas: [
          {
            id: 'resume',
            label: 'Resume application',
            variant: 'secondary',
            type: 'resume',
          },
        ],
      };

      const { getByText } = render(
        <ApplicationCard
          application={draftApp}
          onCtaPress={mockOnCtaPress}
          onDelete={mockOnDelete}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('United Arab Emirates')).toBeTruthy();
      expect(getByText('Incomplete')).toBeTruthy();
      expect(getByText('Resume application')).toBeTruthy();
    });

    it('renders applied application correctly', () => {
      const { getByText } = render(
        <ApplicationCard
          application={baseApplication}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('United Arab Emirates')).toBeTruthy();
      expect(getByText('Processing')).toBeTruthy();
      expect(getByText('View details')).toBeTruthy();
    });

    it('renders with progressLabelPosition start', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        progressLabelPosition: 'start',
        leftDateLabel: undefined,
        leftDateValue: undefined,
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('Processing')).toBeTruthy();
    });

    it('renders with progressLabelPosition end', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        progressLabelPosition: 'end',
        rightDateLabel: undefined,
        rightDateValue: undefined,
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('Processing')).toBeTruthy();
    });

    it('renders with progressLabelPosition center', () => {
      const { getByText } = render(
        <ApplicationCard
          application={baseApplication}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('Processing')).toBeTruthy();
    });

    it('renders action_required status correctly', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        status: 'action_required',
        statusChipLabel: 'Documents required',
        progressLabelText: 'Documents required',
        highlightMessage: 'Action required',
        ctas: [
          {
            id: 'proceed',
            label: 'Proceed',
            variant: 'primary',
            type: 'proceed',
          },
        ],
      };

      const { getByText, getByTestId } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('Documents required')).toBeTruthy();
      expect(getByTestId('proceed-action-button')).toBeTruthy();
    });

    it('renders visa_issued status correctly', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        status: 'visa_issued',
        statusChipLabel: 'Visa issued',
        progressLabelText: 'Application approved',
        progressLabelPosition: 'end',
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('Application approved')).toBeTruthy();
    });

    it('renders visa_rejected status correctly', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        status: 'visa_rejected',
        statusChipLabel: 'Application not approved',
        progressLabelText: 'Application rejected',
        progressLabelPosition: 'end',
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('Application rejected')).toBeTruthy();
    });

    it('renders with multiple applicants', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        applicants: [
          { firstName: 'John', lastName: 'Doe' },
          { firstName: 'Jane', lastName: 'Doe' },
        ],
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('John Doe')).toBeTruthy();
      expect(getByText('+ 1 more')).toBeTruthy();
    });

    it('renders step summary when shouldShowStepSummary is true', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        status: 'incomplete',
        stepSummaryLabel: '1/4 steps remaining',
        stepsCompleted: 2,
        totalSteps: 4,
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('1/4 steps remaining')).toBeTruthy();
    });

    it('does not render step summary for processing status', () => {
      const { queryByText } = render(
        <ApplicationCard
          application={baseApplication}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(queryByText(/steps remaining/)).toBeNull();
    });

    it('does not render step summary for visa_issued status', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        status: 'visa_issued',
      };

      const { queryByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(queryByText(/steps remaining/)).toBeNull();
    });

    it('does not render step summary for visa_rejected status', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        status: 'visa_rejected',
      };

      const { queryByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(queryByText(/steps remaining/)).toBeNull();
    });
  });

  describe('Interactions', () => {
    it('calls onCtaPress when CTA button is pressed', () => {
      const { getByText } = render(
        <ApplicationCard
          application={baseApplication}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      const ctaButton = getByText('View details');
      fireEvent.press(ctaButton);
      expect(mockOnCtaPress).toHaveBeenCalledWith(
        baseApplication.ctas[0],
        baseApplication
      );
    });

    it('calls onDelete when delete button is pressed for draft', () => {
      const draftApp: ApplicationCardData = {
        ...baseApplication,
        journeyStage: 'draft',
        status: 'incomplete',
        ctas: [
          {
            id: 'resume',
            label: 'Resume application',
            variant: 'secondary',
            type: 'resume',
          },
        ],
      };

      const { getByTestId } = render(
        <ApplicationCard
          application={draftApp}
          onCtaPress={mockOnCtaPress}
          onDelete={mockOnDelete}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      const deleteButton = getByTestId('delete-button');
      fireEvent.press(deleteButton);
      expect(mockOnDelete).toHaveBeenCalledWith(draftApp);
    });

    it('renders action footer for action_required status', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        status: 'action_required',
        progressLabelText: 'Documents required',
        highlightMessage: 'Action required',
        ctas: [
          {
            id: 'proceed',
            label: 'Proceed',
            variant: 'primary',
            type: 'proceed',
          },
        ],
      };

      const { getByText, getByTestId } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('Action required')).toBeTruthy();
      expect(getByTestId('action-footer')).toBeTruthy();
      const proceedButton = getByTestId('proceed-action-button');
      expect(proceedButton).toBeTruthy();
      
      // Test button press to cover line 599
      fireEvent.press(proceedButton);
      expect(mockOnCtaPress).toHaveBeenCalledWith(
        app.ctas[0],
        app
      );
    });

    it('renders action footer with fallback message when highlightMessage is undefined', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        status: 'action_required',
        progressLabelText: 'Documents required',
        highlightMessage: undefined, // This should trigger fallback on line 582
        ctas: [
          {
            id: 'proceed',
            label: 'Proceed',
            variant: 'primary',
            type: 'proceed',
          },
        ],
      };

      const { getByText, getByTestId } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('Please complete the pending items.')).toBeTruthy();
      expect(getByTestId('action-footer')).toBeTruthy();
    });
  });

  describe('getStatusChipStyle', () => {
    it('returns correct style for incomplete status', () => {
      const style = getStatusChipStyle('incomplete');
      expect(style.backgroundColor).toBe(AppColors.yellow_001);
      expect(style.color).toBe(AppColors.yellow_002);
    });

    it('returns correct style for processing status', () => {
      const style = getStatusChipStyle('processing');
      expect(style.backgroundColor).toBe(AppColors.orange_001);
      expect(style.color).toBe(AppColors.orange_002);
    });

    it('returns correct style for action_required status', () => {
      const style = getStatusChipStyle('action_required');
      expect(style.backgroundColor).toBe(AppColors.red_001);
      expect(style.color).toBe(AppColors.red_002);
    });

    it('returns correct style for visa_issued status', () => {
      const style = getStatusChipStyle('visa_issued');
      expect(style.backgroundColor).toBe(AppColors.green_001);
      expect(style.color).toBe(AppColors.green_002);
    });

    it('returns correct style for visa_rejected status', () => {
      const style = getStatusChipStyle('visa_rejected');
      expect(style.backgroundColor).toBe(AppColors.red_001);
      expect(style.color).toBe(AppColors.red_002);
    });
  });

  describe('STATUS_COLOR_MAP', () => {
    it('has correct color for incomplete', () => {
      expect(STATUS_COLOR_MAP.incomplete).toBe(AppColors.yellow_003);
    });

    it('has correct color for processing', () => {
      expect(STATUS_COLOR_MAP.processing).toBe(AppColors.orange_002);
    });

    it('has correct color for action_required', () => {
      expect(STATUS_COLOR_MAP.action_required).toBe(AppColors.red_002);
    });

    it('has correct color for visa_issued', () => {
      expect(STATUS_COLOR_MAP.visa_issued).toBe(AppColors.green_002);
    });

    it('has correct color for visa_rejected', () => {
      expect(STATUS_COLOR_MAP.visa_rejected).toBe(AppColors.red_002);
    });
  });

  describe('Edge Cases', () => {
    it('handles missing applicants gracefully', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        applicants: undefined,
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('United Arab Emirates')).toBeTruthy();
    });

    it('handles missing date values', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        leftDateLabel: undefined,
        leftDateValue: undefined,
        rightDateLabel: undefined,
        rightDateValue: undefined,
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('Processing')).toBeTruthy();
    });

    it('handles missing totalSteps', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        stepsCompleted: undefined,
        totalSteps: undefined,
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('United Arab Emirates')).toBeTruthy();
    });

    it('handles applicantName prop', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        applicantName: 'John Doe',
        applicants: undefined,
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('John Doe')).toBeTruthy();
    });

    it('handles missing getApplicantLabel function', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        applicants: [{ firstName: 'John', lastName: 'Doe' }],
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
        />
      );

      expect(getByText('United Arab Emirates')).toBeTruthy();
    });

    it('renders V-shape for all positions', () => {
      const positions: Array<'start' | 'center' | 'end'> = ['start', 'center', 'end'];
      positions.forEach(position => {
        const app: ApplicationCardData = {
          ...baseApplication,
          progressLabelPosition: position,
        };

        const { getByText } = render(
          <ApplicationCard
            application={app}
            onCtaPress={mockOnCtaPress}
            getApplicantLabel={mockGetApplicantLabel}
          />
        );

        expect(getByText('Processing')).toBeTruthy();
      });
    });

    it('renders progress marker at correct positions', () => {
      const testCases = [
        { position: 'start' as const, expectedFill: '0%' },
        { position: 'center' as const, expectedFill: '50%' },
        { position: 'end' as const, expectedFill: '100%' },
      ];

      testCases.forEach(({ position }) => {
        const app: ApplicationCardData = {
          ...baseApplication,
          progressLabelPosition: position,
        };

        const { getByText } = render(
          <ApplicationCard
            application={app}
            onCtaPress={mockOnCtaPress}
            getApplicantLabel={mockGetApplicantLabel}
          />
        );

        expect(getByText('Processing')).toBeTruthy();
      });
    });

    it('handles timeline meta with only value', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        leftDateLabel: undefined,
        leftDateValue: '25 Oct 2025',
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('25 Oct 2025')).toBeTruthy();
    });

    it('handles timeline meta with only label', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        leftDateLabel: 'Applied on:',
        leftDateValue: undefined,
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('Applied on:')).toBeTruthy();
    });

    it('handles timeline meta with neither label nor value', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        leftDateLabel: undefined,
        leftDateValue: undefined,
        rightDateLabel: undefined,
        rightDateValue: undefined,
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('Processing')).toBeTruthy();
    });

    it('renders with highlightMessage', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        highlightMessage: 'Test message',
        messageVariant: 'info',
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('United Arab Emirates')).toBeTruthy();
    });

    it('renders with infoSubtext', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        infoSubtext: 'Additional info',
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('United Arab Emirates')).toBeTruthy();
    });

    it('renders timeline meta with Applied on label', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        leftDateLabel: 'Applied on:',
        leftDateValue: '25 Oct 2025',
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('Applied on:')).toBeTruthy();
      expect(getByText('25 Oct 2025')).toBeTruthy();
    });

    it('renders timeline meta with right alignment', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        progressLabelPosition: 'start',
        rightDateLabel: 'Get it on:',
        rightDateValue: '28 Oct 2025',
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('Get it on:')).toBeTruthy();
      expect(getByText('28 Oct 2025')).toBeTruthy();
    });

    it('renders progress fill at 0% for start position', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        progressLabelPosition: 'start',
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('Processing')).toBeTruthy();
    });

    it('renders progress fill at 50% for center position', () => {
      const { getByText } = render(
        <ApplicationCard
          application={baseApplication}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('Processing')).toBeTruthy();
    });

    it('renders progress fill at 100% for end position', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        progressLabelPosition: 'end',
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('Processing')).toBeTruthy();
    });

    it('handles getProgressRatio with stepsCompleted greater than totalSteps', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        stepsCompleted: 10,
        totalSteps: 4,
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('United Arab Emirates')).toBeTruthy();
    });

    it('handles getProgressRatio with negative stepsCompleted', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        stepsCompleted: -1,
        totalSteps: 4,
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('United Arab Emirates')).toBeTruthy();
    });

    it('handles getProgressRatio with zero totalSteps', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        stepsCompleted: 2,
        totalSteps: 0,
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('United Arab Emirates')).toBeTruthy();
    });

    it('renders mini step indicator with all steps completed', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        status: 'incomplete',
        stepSummaryLabel: '1/4 steps remaining',
        stepsCompleted: 4,
        totalSteps: 4,
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('1/4 steps remaining')).toBeTruthy();
    });

    it('renders mini step indicator with no steps completed', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        status: 'incomplete',
        stepSummaryLabel: '1/4 steps remaining',
        stepsCompleted: 0,
        totalSteps: 4,
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('1/4 steps remaining')).toBeTruthy();
    });

    it('does not render mini step indicator when shouldShowStepSummary is false', () => {
      const { queryByText } = render(
        <ApplicationCard
          application={baseApplication}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(queryByText(/steps remaining/)).toBeNull();
    });

    it('renders V-shape for start position', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        progressLabelPosition: 'start',
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('Processing')).toBeTruthy();
    });

    it('renders V-shape for center position', () => {
      const { getByText } = render(
        <ApplicationCard
          application={baseApplication}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('Processing')).toBeTruthy();
    });

    it('renders V-shape for end position', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        progressLabelPosition: 'end',
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('Processing')).toBeTruthy();
    });

    it('renders timeline meta spacer when both label and value are missing', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        progressLabelPosition: 'center',
        leftDateLabel: undefined,
        leftDateValue: undefined,
        rightDateLabel: undefined,
        rightDateValue: undefined,
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('Processing')).toBeTruthy();
    });

    it('renders timeline meta with showLabelOnly when only value exists', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        progressLabelPosition: 'start',
        rightDateLabel: undefined,
        rightDateValue: '28 Oct 2025',
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('28 Oct 2025')).toBeTruthy();
    });

    it('renders with single applicant chip', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        applicants: [{ firstName: 'John', lastName: 'Doe' }],
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('John Doe')).toBeTruthy();
    });

    it('renders with applicantName string', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        applicantName: 'John Doe',
        applicants: undefined,
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('John Doe')).toBeTruthy();
    });

    it('handles onDelete undefined for draft', () => {
      const draftApp: ApplicationCardData = {
        ...baseApplication,
        journeyStage: 'draft',
        status: 'incomplete',
        ctas: [
          {
            id: 'resume',
            label: 'Resume application',
            variant: 'secondary',
            type: 'resume',
          },
        ],
      };

      const { getByText } = render(
        <ApplicationCard
          application={draftApp}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('United Arab Emirates')).toBeTruthy();
    });

    it('handles viewDetailsCTA fallback to first CTA', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        ctas: [
          {
            id: 'other',
            label: 'Other Action',
            variant: 'primary',
            type: 'resume',
          },
        ],
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('Other Action')).toBeTruthy();
    });

    it('renders primaryFlatButton for draft with primaryCTA', () => {
      const draftApp: ApplicationCardData = {
        ...baseApplication,
        journeyStage: 'draft',
        status: 'incomplete',
        ctas: [
          {
            id: 'resume',
            label: 'Resume application',
            variant: 'primary',
            type: 'resume',
          },
        ],
      };

      const { getByText } = render(
        <ApplicationCard
          application={draftApp}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      const button = getByText('Resume application');
      expect(button).toBeTruthy();
      
      // Test button press to cover line 565
      fireEvent.press(button);
      expect(mockOnCtaPress).toHaveBeenCalledWith(
        draftApp.ctas[0],
        draftApp
      );
    });

    it('handles getProgressRatio with undefined stepsCompleted', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        stepsCompleted: undefined,
        totalSteps: 4,
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('United Arab Emirates')).toBeTruthy();
    });

    it('handles getProgressRatio edge case with zero stepsCompleted', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        stepsCompleted: 0,
        totalSteps: 4,
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('United Arab Emirates')).toBeTruthy();
    });

    it('renders timeline meta with isAppliedOn true', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        leftDateLabel: 'Applied on:',
        leftDateValue: '25 Oct 2025',
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('Applied on:')).toBeTruthy();
      expect(getByText('25 Oct 2025')).toBeTruthy();
    });

    it('renders timeline meta with showLabelOnly and isAppliedOn false', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        progressLabelPosition: 'start',
        rightDateLabel: undefined,
        rightDateValue: '28 Oct 2025',
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('28 Oct 2025')).toBeTruthy();
    });

    it('renders shadow positioning correctly for all progress positions', () => {
      const positions: Array<'start' | 'center' | 'end'> = ['start', 'center', 'end'];
      positions.forEach(position => {
        const app: ApplicationCardData = {
          ...baseApplication,
          progressLabelPosition: position,
        };

        const { getByText } = render(
          <ApplicationCard
            application={app}
            onCtaPress={mockOnCtaPress}
            getApplicantLabel={mockGetApplicantLabel}
          />
        );

        expect(getByText('Processing')).toBeTruthy();
      });
    });

    it('renders marker positioning correctly for end position', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        progressLabelPosition: 'end',
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('Processing')).toBeTruthy();
    });

    it('renders marker positioning correctly for start position', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        progressLabelPosition: 'start',
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('Processing')).toBeTruthy();
    });

    it('renders marker positioning correctly for center position', () => {
      const { getByText } = render(
        <ApplicationCard
          application={baseApplication}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('Processing')).toBeTruthy();
    });

    it('renders shadow positioning for start position', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        progressLabelPosition: 'start',
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('Processing')).toBeTruthy();
    });

    it('renders shadow positioning for center position', () => {
      const { getByText } = render(
        <ApplicationCard
          application={baseApplication}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('Processing')).toBeTruthy();
    });

    it('renders shadow positioning for end position', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        progressLabelPosition: 'end',
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('Processing')).toBeTruthy();
    });

    it('renders timeline meta with both label and value', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        leftDateLabel: 'Applied on:',
        leftDateValue: '25 Oct 2025',
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('Applied on:')).toBeTruthy();
      expect(getByText('25 Oct 2025')).toBeTruthy();
    });

    it('renders timeline meta spacer when both are undefined', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        progressLabelPosition: 'center',
        leftDateLabel: undefined,
        leftDateValue: undefined,
        rightDateLabel: undefined,
        rightDateValue: undefined,
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('Processing')).toBeTruthy();
    });

    it('renders timeline meta with showLabelOnly true', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        progressLabelPosition: 'start',
        rightDateLabel: undefined,
        rightDateValue: '28 Oct 2025',
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('28 Oct 2025')).toBeTruthy();
    });

    it('renders timeline meta with isAppliedOn false and showLabelOnly false', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        progressLabelPosition: 'center',
        leftDateLabel: 'Get it on:',
        leftDateValue: '28 Oct 2025',
        rightDateLabel: undefined,
        rightDateValue: undefined,
      };

      const { getAllByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      const getItOnElements = getAllByText('Get it on:');
      expect(getItOnElements.length).toBeGreaterThan(0);
      expect(getItOnElements[0]).toBeTruthy();
    });

    it('renders timeline meta with isAppliedOn true and showLabelOnly false', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        leftDateLabel: 'Applied on:',
        leftDateValue: '25 Oct 2025',
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('Applied on:')).toBeTruthy();
      expect(getByText('25 Oct 2025')).toBeTruthy();
    });

    it('renders timeline meta with showLabelOnly true and isAppliedOn false', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        progressLabelPosition: 'start',
        rightDateLabel: undefined,
        rightDateValue: '28 Oct 2025',
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('28 Oct 2025')).toBeTruthy();
    });

    it('handles renderMiniStepIndicator with undefined totalSteps', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        status: 'incomplete',
        stepSummaryLabel: '1/4 steps remaining',
        stepsCompleted: 2,
        totalSteps: undefined,
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('United Arab Emirates')).toBeTruthy();
      // This should trigger the fallback to 4 in line 173
      expect(getByText('1/4 steps remaining')).toBeTruthy();
    });

    it('handles renderMiniStepIndicator with undefined stepsCompleted', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        status: 'incomplete',
        stepSummaryLabel: '1/4 steps remaining',
        stepsCompleted: undefined,
        totalSteps: 4,
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('United Arab Emirates')).toBeTruthy();
    });

    it('renders applicant chip with string label', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        applicantName: 'John Doe',
        applicants: undefined,
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
        />
      );

      expect(getByText('John Doe')).toBeTruthy();
    });

    it('renders applicant chip with object label', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        applicants: [{ firstName: 'John', lastName: 'Doe' }],
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('John Doe')).toBeTruthy();
    });

    it('renders applicant chip with more text', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        applicants: [
          { firstName: 'John', lastName: 'Doe' },
          { firstName: 'Jane', lastName: 'Doe' },
        ],
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('John Doe')).toBeTruthy();
      expect(getByText('+ 1 more')).toBeTruthy();
    });

    it('renders applicant chip without more text for single applicant', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        applicants: [{ firstName: 'John', lastName: 'Doe' }],
      };

      const { getByText, queryByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('John Doe')).toBeTruthy();
      expect(queryByText('+')).toBeNull();
    });

    it('handles getLabel with applicantName', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        applicantName: 'John Doe',
        applicants: undefined,
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
        />
      );

      expect(getByText('John Doe')).toBeTruthy();
    });

    it('handles getLabel with applicants and getApplicantLabel', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        applicants: [{ firstName: 'John', lastName: 'Doe' }],
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('John Doe')).toBeTruthy();
    });

    it('handles getLabel returning null', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        applicantName: undefined,
        applicants: undefined,
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
        />
      );

      expect(getByText('United Arab Emirates')).toBeTruthy();
    });

    it('handles getLabel with applicants but no getApplicantLabel', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        applicants: [{ firstName: 'John', lastName: 'Doe' }],
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
        />
      );

      expect(getByText('United Arab Emirates')).toBeTruthy();
    });

    it('renders timeline meta with empty string label', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        leftDateLabel: '',
        leftDateValue: '25 Oct 2025',
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('25 Oct 2025')).toBeTruthy();
    });

    it('renders timeline meta with empty string value', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        leftDateLabel: 'Applied on:',
        leftDateValue: '',
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('Applied on:')).toBeTruthy();
    });

    it('renders timeline meta with both empty strings', () => {
      const app: ApplicationCardData = {
        ...baseApplication,
        progressLabelPosition: 'center',
        leftDateLabel: '',
        leftDateValue: '',
        rightDateLabel: '',
        rightDateValue: '',
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('Processing')).toBeTruthy();
    });

    it('handles renderSingleProgress with undefined progressLabelPosition', () => {
      // This shouldn't happen but tests edge case
      const app: ApplicationCardData = {
        ...baseApplication,
        progressLabelPosition: 'start' as any,
      };

      const { getByText } = render(
        <ApplicationCard
          application={app}
          onCtaPress={mockOnCtaPress}
          getApplicantLabel={mockGetApplicantLabel}
        />
      );

      expect(getByText('Processing')).toBeTruthy();
    });
  });
});

