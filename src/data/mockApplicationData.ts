// Enhanced data models for fully dynamic application flow

export interface FieldConfig {
  id: string;
  fieldType:
    | 'text'
    | 'date'
    | 'dropdown'
    | 'file'
    | 'number'
    | 'email'
    | 'phone';
  label: string;
  placeholder?: string;
  required: boolean;
  validation?: {
    pattern?: string;
    minLength?: number;
    maxLength?: number;
    customMessage?: string;
  };
  options?: Array<{ label: string; value: string }>; // For dropdown fields
  defaultValue?: string;
  dependsOn?: string; // Field ID this depends on
  icon?: any;
  subtitle?: any;
}

export interface ScreenConfig {
  id: string;
  screenType: 'upload' | 'review' | 'form' | 'payment' | 'summary';
  title: string;
  description?: string;
  successMessage?: string;
  fields?: FieldConfig[]; // Dynamic fields for this screen
  allowSkip?: boolean;
  customValidation?: string; // Custom validation rules
  icon?: any;
}

export interface ApplicationStep {
  id: number;
  stepNumber: number; // For display order
  title: string;
  description: string;
  progressPercentage: number;
  isCompleted: boolean;
  isAvailable: boolean;
  stepType: 'binary' | 'incremental';
  totalFields?: number;
  completedFields?: number;
  screens: ScreenConfig[]; // Multiple screens within a step
  currentScreenIndex: number; // Track which screen user is on
}

export interface ApplicationConfig {
  applicationId: string;
  countryName: string;
  visaType: string;
  totalSteps: number;
  currentStepId: number;
  steps: ApplicationStep[];
  metadata?: {
    estimatedCompletionTime?: string;
    applicationFee?: number;
    processingTime?: string;
  };
}

// Enhanced mock data with dynamic screens and fields
export const mockApplicationConfig: ApplicationConfig = {
  applicationId: 'APP-2025-001',
  countryName: 'France',
  visaType: 'Tourist Visa',
  totalSteps: 6,
  currentStepId: 1,
  steps: [
    {
      id: 1,
      stepNumber: 1,
      title: 'Passport verification',
      description: 'Upload and verify your passport details',
      progressPercentage: 0,
      isCompleted: false,
      isAvailable: true,
      stepType: 'incremental',
      totalFields: 6, // 1 file upload + 5 review fields
      completedFields: 0,
      currentScreenIndex: 0,
      screens: [
        {
          id: 'passport-upload',
          screenType: 'upload',
          title: 'Add passport',
          description: 'Upload your passport for verification',
          successMessage: 'Passport uploaded successfully',
          fields: [
            {
              id: 'passport-file',
              fieldType: 'file',
              label: 'Passport document',
              required: true,
              validation: {
                customMessage:
                  'Please upload a valid passport document (JPG, PNG, or PDF)',
              },
            },
          ],
        },
        {
          id: 'passport-review',
          screenType: 'review',
          title: 'Review passport details',
          description: 'Verify and edit extracted passport details',
          fields: [
            {
              id: 'fullName',
              fieldType: 'text',
              label: 'Full name',
              placeholder: 'Enter full name as per passport',
              required: true,
              defaultValue: 'Harsh Chaudhari',
              validation: {
                minLength: 2,
                customMessage: 'Full name must be at least 2 characters',
              },
            },
            {
              id: 'nationality',
              fieldType: 'dropdown',
              label: 'Nationality',
              placeholder: 'Select nationality',
              required: true,
              defaultValue: 'Emirati',
            },
            {
              id: 'passportNumber',
              fieldType: 'text',
              label: 'Passport number',
              placeholder: 'Enter passport number',
              required: true,
              defaultValue: 'M7654321',
              validation: {
                pattern: '^[A-Z0-9]{6,9}$',
                customMessage: 'Invalid passport number format',
              },
            },
            {
              id: 'passportExpiry',
              fieldType: 'date',
              label: 'Passport expiry',
              placeholder: 'Select expiry date',
              required: true,
              defaultValue: '09 Sep 2026',
            },
            {
              id: 'dateOfBirth',
              fieldType: 'date',
              label: 'Date of birth',
              placeholder: 'Select date of birth',
              required: true,
              defaultValue: '09 Sep 1996',
            },
          ],
        },
      ],
    },
    // {
    //     id: 2,
    //     stepNumber: 2,
    //     title: "Personal details",
    //     description: "Provide your personal information",
    //     progressPercentage: 0,
    //     isCompleted: false,
    //     isAvailable: true,
    //     stepType: 'incremental',
    //     totalFields: 8,
    //     completedFields: 0,
    //     currentScreenIndex: 0,
    //     screens: [
    //         {
    //             id: 'personal-info',
    //             screenType: 'form',
    //             title: 'Personal information',
    //             description: 'Fill in your personal details',
    //             fields: [
    //                 {
    //                     id: 'email',
    //                     fieldType: 'email',
    //                     label: 'Email address',
    //                     placeholder: 'Enter email address',
    //                     required: true,
    //                     validation: {
    //                         pattern: '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$',
    //                         customMessage: 'Please enter a valid email address'
    //                     }
    //                 },
    //                 {
    //                     id: 'phone',
    //                     fieldType: 'phone',
    //                     label: 'Phone number',
    //                     placeholder: 'Enter phone number',
    //                     required: true
    //                 },
    //                 {
    //                     id: 'address',
    //                     fieldType: 'text',
    //                     label: 'Current address',
    //                     placeholder: 'Enter your current address',
    //                     required: true,
    //                     validation: {
    //                         minLength: 10,
    //                         customMessage: 'Address must be at least 10 characters'
    //                     }
    //                 },
    //                 {
    //                     id: 'city',
    //                     fieldType: 'text',
    //                     label: 'City',
    //                     placeholder: 'Enter city',
    //                     required: true
    //                 },
    //                 {
    //                     id: 'country',
    //                     fieldType: 'dropdown',
    //                     label: 'Country of residence',
    //                     placeholder: 'Select country',
    //                     required: true
    //                 },
    //                 {
    //                     id: 'occupation',
    //                     fieldType: 'text',
    //                     label: 'Occupation',
    //                     placeholder: 'Enter your occupation',
    //                     required: true
    //                 },
    //                 {
    //                     id: 'maritalStatus',
    //                     fieldType: 'dropdown',
    //                     label: 'Marital status',
    //                     placeholder: 'Select marital status',
    //                     required: true,
    //                     options: [
    //                         { label: 'Single', value: 'single' },
    //                         { label: 'Married', value: 'married' },
    //                         { label: 'Divorced', value: 'divorced' },
    //                         { label: 'Widowed', value: 'widowed' }
    //                     ]
    //                 },
    //                 {
    //                     id: 'emergencyContact',
    //                     fieldType: 'phone',
    //                     label: 'Emergency contact',
    //                     placeholder: 'Enter emergency contact number',
    //                     required: false
    //                 }
    //             ]
    //         }
    //     ]
    // },
    {
      id: 2,
      stepNumber: 2,
      title: 'Documents',
      description: 'Upload required supporting documents',
      progressPercentage: 0,
      isCompleted: false,
      isAvailable: true,
      stepType: 'incremental',
      totalFields: 3,
      completedFields: 0,
      currentScreenIndex: 0,
      screens: [
        {
          id: 'documents-upload',
          screenType: 'upload',
          title: 'Add documents',
          description:
            'Upload your required documents securely to proceed with your visa application.',
          icon: require('../assets/doc_icon.png'),
          fields: [
            {
              id: 'passport-photo',
              fieldType: 'file',
              label: 'Add photo',
              subtitle: 'Upload your photo for identification.',
              required: false,
              icon: require('../assets/upload_passport.png'),
            },
            {
              id: 'bank-statement',
              fieldType: 'file',
              label: 'Add bank statement',
              subtitle: 'Last 3 months required.',
              required: true,
              icon: require('../assets/bank_icon.png'),
            },
          ],
        },
      ],
    },
    {
      id: 3,
      stepNumber: 3,
      title: 'Personal Documents',
      description: 'Upload personal verification documents',
      progressPercentage: 0,
      isCompleted: false,
      isAvailable: true,
      stepType: 'incremental',
      totalFields: 3, // email + 3 uploads
      completedFields: 0,
      currentScreenIndex: 0,
      screens: [
        {
          id: 'personal-details',
          screenType: 'upload', // custom upload UI
          title: 'Personal details',
          description:
            'Your details are secure and will only be used for your visa application.',
          icon: require('../assets/trust_icon.png'),
          fields: [
            {
              id: 'email',
              fieldType: 'email',
              label: 'Email ID',
              required: true,
              defaultValue: 'test@email.com',
            },
            {
              id: 'id-photo',
              fieldType: 'file',
              label: 'Emirates ID',
              required: true,
              icon: require('../assets/upload_passport.png'),
            },
            // {
            //   id: "address-proof",
            //   fieldType: "file",
            //   label: "Address proof",
            //   required: true,
            //   icon: require("../assets/bank_icon.png")
            // },
            // {
            //     id: "extra-proof",
            //     fieldType: "file",
            //     label: "Additional proof",
            //     required: false,
            //     icon: require("../assets/bank_icon.png")
            // }
          ],
        },
      ],
    },

    {
      id: 4,
      stepNumber: 4,
      title: 'Review & submit',
      description: 'Review your application and submit',
      progressPercentage: 0,
      isCompleted: false,
      isAvailable: true,
      stepType: 'binary',
      totalFields: 1,
      completedFields: 0,
      currentScreenIndex: 0,
      screens: [
        {
          id: 'review-submit',
          screenType: 'summary',
          title: 'Review application',
          description: 'Please review all details before submitting',
          fields: [],
        },
      ],
    },
  ],
  metadata: {
    estimatedCompletionTime: '15-20 minutes',
    applicationFee: 80,
    processingTime: '5-7 business days',
  },
};

// Enhanced Application Service
export class ApplicationService {
  /**
   * Fetch application configuration from backend
   */
  static async getApplicationConfig(
    applicationId?: string,
  ): Promise<ApplicationConfig> {
    await new Promise(resolve => setTimeout(resolve, 500));
    return mockApplicationConfig;
  }

  /**
   * Get current step data
   */
  static getCurrentStep(config: ApplicationConfig): ApplicationStep | null {
    return config.steps.find(step => step.id === config.currentStepId) || null;
  }

  /**
   * Get current screen within a step
   */
  static getCurrentScreen(step: ApplicationStep): ScreenConfig | null {
    return step.screens[step.currentScreenIndex] || null;
  }

  /**
   * Calculate progress for the entire step based on all screens and fields
   */
  static calculateStepProgress(
    step: ApplicationStep,
    completedFields: number,
  ): number {
    if (step.stepType === 'binary') {
      return completedFields >= step.totalFields! ? 100 : 0;
    } else {
      const percentage = Math.round(
        (completedFields / step.totalFields!) * 100,
      );
      return Math.min(percentage, 100);
    }
  }

  /**
   * Update field completion and progress
   */
  static async updateStepFields(
    stepId: number,
    completedFields: number,
  ): Promise<number> {
    await new Promise(resolve => setTimeout(resolve, 200));

    const step = mockApplicationConfig.steps.find(s => s.id === stepId);
    if (!step) {
      throw new Error(`Step ${stepId} not found`);
    }

    step.completedFields = completedFields;
    const progressPercentage = this.calculateStepProgress(
      step,
      completedFields,
    );
    step.progressPercentage = progressPercentage;

    console.log(
      `Step ${stepId}: ${completedFields}/${step.totalFields} fields completed (${progressPercentage}%)`,
    );

    return progressPercentage;
  }

  /**
   * Move to next screen within current step
   */
  static async moveToNextScreen(stepId: number): Promise<boolean> {
    await new Promise(resolve => setTimeout(resolve, 300));

    const step = mockApplicationConfig.steps.find(s => s.id === stepId);
    if (!step) return false;

    if (step.currentScreenIndex < step.screens.length - 1) {
      step.currentScreenIndex++;
      console.log(
        `Moved to screen ${step.currentScreenIndex + 1} of step ${stepId}`,
      );
      return true;
    }

    return false; // No more screens in this step
  }

  /**
   * Move to previous screen within current step
   */
  static async moveToPreviousScreen(stepId: number): Promise<boolean> {
    await new Promise(resolve => setTimeout(resolve, 300));

    const step = mockApplicationConfig.steps.find(s => s.id === stepId);
    if (!step) return false;

    if (step.currentScreenIndex > 0) {
      step.currentScreenIndex--;
      console.log(
        `Moved back to screen ${step.currentScreenIndex + 1} of step ${stepId}`,
      );
      return true;
    }

    return false;
  }

  /**
   * Complete current step and move to next
   */
  static async completeStepAndMoveNext(): Promise<ApplicationStep | null> {
    await new Promise(resolve => setTimeout(resolve, 500));

    const currentStep = this.getCurrentStep(mockApplicationConfig);
    if (!currentStep) return null;

    // Mark current step as completed
    currentStep.isCompleted = true;
    currentStep.progressPercentage = 100;

    // Find next available step
    const nextStep = mockApplicationConfig.steps.find(
      s => s.stepNumber === currentStep.stepNumber + 1 && s.isAvailable,
    );

    if (nextStep) {
      mockApplicationConfig.currentStepId = nextStep.id;
      console.log(
        `Completed step ${currentStep.id}, moving to step ${nextStep.id}`,
      );
      return nextStep;
    }

    console.log('Application completed - no more steps');
    return null;
  }

  /**
   * Save form data for a specific screen
   */
  static async saveScreenData(
    stepId: number,
    screenId: string,
    data: Record<string, any>,
  ): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 300));
    console.log(`Saving data for screen ${screenId} in step ${stepId}:`, data);
  }

  /**
   * Validate field based on its configuration
   */
  static validateField(field: FieldConfig, value: any): string | null {
    if (field.required && (!value || value.toString().trim() === '')) {
      return `${field.label} is required`;
    }

    if (field.validation && value) {
      const { pattern, minLength, maxLength, customMessage } = field.validation;

      if (pattern && !new RegExp(pattern).test(value)) {
        return customMessage || `Invalid ${field.label} format`;
      }

      if (minLength && value.length < minLength) {
        return (
          customMessage ||
          `${field.label} must be at least ${minLength} characters`
        );
      }

      if (maxLength && value.length > maxLength) {
        return (
          customMessage ||
          `${field.label} must be no more than ${maxLength} characters`
        );
      }
    }

    return null;
  }

  /**
   * Check if current screen is complete
   */
  static isScreenComplete(
    screen: ScreenConfig,
    formData: Record<string, any>,
  ): boolean {
    if (!screen.fields) return true;

    return screen.fields
      .filter(field => field.required)
      .every(field => {
        const value = formData[field.id];
        return value && value.toString().trim() !== '';
      });
  }
}
