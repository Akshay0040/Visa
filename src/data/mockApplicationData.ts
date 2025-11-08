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
  completedFields?: number;
  screens: ScreenConfig[]; // Multiple screens within a step
  currentScreenIndex: number; // Track which screen user is on
}

export interface ApplicationConfig {
  applicationId: string;
  countryName: string;
  visaType: string;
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
    {
      id: 2,
      stepNumber: 2,
      title: 'Documents',
      description: 'Upload required supporting documents',
      progressPercentage: 0,
      isCompleted: false,
      isAvailable: true,
      stepType: 'incremental',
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
              required: true,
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
      completedFields: 0,
      currentScreenIndex: 0,
      screens: [
        {
          id: 'personal-details',
          screenType: 'upload', // custom upload UI
          title: 'Personal details',
          description: 'Your details are secure and will only be used for your visa application.',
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
              required: false,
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

    // {
    //   id: 4,
    //   stepNumber: 4,
    //   title: 'Review & submit',
    //   description: 'Review your application and submit',
    //   progressPercentage: 0,
    //   isCompleted: false,
    //   isAvailable: true,
    //   stepType: 'binary',
    //   completedFields: 0,
    //   currentScreenIndex: 0,
    //   screens: [
    //     {
    //       id: 'review-submit',
    //       screenType: 'summary',
    //       title: 'Review application',
    //       description: 'Please review all details before submitting',
    //       fields: [],
    //     },
    //   ],
    // },

    {
      id: 4,
      stepNumber: 4,
      title: "Review application",
      description: "Verify all details before submitting",
      progressPercentage: 100,
      isCompleted: false,
      isAvailable: true,
      stepType: "binary",
      completedFields: 0,
      currentScreenIndex: 0,
      screens: [
        {
          id: "application-review",
          screenType: "review",
          title: "Review application",
          description: "Visa guaranteed on 11 Oct 2025",
          itinerary: {
            country: "Germany",
            visaType: "Tourist e-Visa (30 Days)",
            dates: "09 Nov 25 to 08 Dec 25"
          },
          travelers: [
            { name: "Harsh Chaudhari" },
            // { name: "Ayisha" }
          ],
          whyChooseMusafir: [
            {
              icon: 'icon-visa-discovery.png',
              title: "One-Click Discovery",
              description: "Find visas quickly"
            },
            {
              icon: 'icon-quick-trusted.png',
              title: "Fast Reliable Processing",
              description: "Quick approvals"
            },
            {
              icon: 'icon-online-guided.png',
              title: "Digital Journey",
              description: "100% online application"
            },
            {
              icon: 'icon-transparent-pricing.png',
              title: "Clear Pricing, No Surprises",
              description: "No hidden charges"
            }
          ],

          payment: {
            currency: "₹",
            totalFare: 4200,
            breakup: [
              {
                title: "Adult traveler",
                count: 2,
                basePrice: 2600,   // used for formula display
                amount: 5200
              },
              {
                title: "Child traveler",
                count: 1,
                basePrice: 1600,
                amount: 1600
              },
              {
                title: "Government fees",
                amount: 3200
              },
              {
                title: "Service/platform fees",
                amount: 800
              },
              {
                title: "Taxes",
                percentage: 5,
                amount: 200
              }
            ]
          },
          fields: []
        }
      ]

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
  static getRequiredFieldCount(screen: ScreenConfig): number {
    if (!screen.fields) return 0;
    return screen.fields.filter(field => field.required).length;
  }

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
   * Calculate progress for the current screen based on required fields only
   * - For file/image fields: if uploaded (value exists) = complete, else incomplete
   * - For other fields: if value exists and not empty = complete
   * - Progress = (completedRequiredFields / totalRequiredFields) * 100
   */
  static calculateStepProgress(
    screen: ScreenConfig,
    formData: Record<string, any>,
  ): number {
    if (!screen.fields) {
      console.log('⚠️ No fields in screen:', screen.id);
      return 0;
    }

    const requiredFields = screen.fields.filter(f => f.required);
    console.log(`📊 Progress calculation: ${requiredFields.length} required fields found for screen ${screen.id}`);
    
    if (requiredFields.length === 0) {
      console.log('✅ No required fields - returning 100%');
      return 100; // No required fields means auto complete
    }

    let completedCount = 0;

    for (const field of requiredFields) {
      const value = formData[field.id];
      console.log(`🔍 Checking field ${field.id} (${field.fieldType}, required: ${field.required}):`, value !== undefined && value !== null ? (typeof value === 'object' ? 'object' : value) : 'missing');
      
      // For file/image fields: check if file is uploaded
      if (field.fieldType === 'file') {
        // File can be stored in different formats:
        // 1. Object with uri property: { uri: string, name: string, type: string }
        // 2. Object with passportFileUri (nested structure): { passportFileUri: string, ... }
        // 3. String URI directly: "file://..."
        // 4. Object with name and type (even without explicit uri, if it's a file object)
        if (value) {
          let isComplete = false;
          
          // Check if it's an object
          if (typeof value === 'object' && value !== null) {
            // Check for uri property (most common)
            if (value.uri) {
              isComplete = true;
            }
            // Check for passportFileUri (nested structure)
            else if (value.passportFileUri) {
              isComplete = true;
            }
            // Check for file-like structure with name and type (document uploads create { uri, name, type })
            // Also accept if it has name and type (even without uri, as long as it's a valid file object)
            else if (value.name && value.type) {
              isComplete = true;
            }
            // Fallback: if it has name OR type, consider it complete (for edge cases)
            else if (value.name || value.type) {
              isComplete = true;
            }
          } 
          // Check if it's a string URI
          else if (typeof value === 'string' && value.trim() !== '') {
            isComplete = true;
          }
          
          if (isComplete) {
            completedCount++;
            console.log(`✅ File field ${field.id} is complete:`, JSON.stringify(value));
          } else {
            console.log(`❌ File field ${field.id} is incomplete:`, JSON.stringify(value), 'Type:', typeof value);
          }
        } else {
          console.log(`❌ File field ${field.id} has no value (undefined/null/empty)`);
        }
      } 
      // For other field types: check if value exists and not empty
      else {
        // ✅ If field is not in formData (deleted when cleared), it's incomplete
        if (!(field.id in formData)) {
          console.log(`❌ Field ${field.id} is not in formData (field was cleared/deleted)`);
          // Don't increment completedCount - field is incomplete
        }
        // Check if value exists, is not null/undefined, and is not an empty string
        else if (value !== undefined && value !== null) {
          // For date fields, check if it's a valid date string
          if (field.fieldType === 'date') {
            const stringValue = String(value).trim();
            // Check if it's not empty and not a placeholder text
            const placeholderTexts = ['Select date of birth', 'Select expiry date', 'Select date', ''];
            if (stringValue !== '' && !placeholderTexts.includes(stringValue)) {
              completedCount++;
              console.log(`✅ Date field ${field.id} is complete: "${stringValue}"`);
            } else {
              console.log(`❌ Date field ${field.id} is empty or placeholder (value: "${stringValue}")`);
            }
          } else {
            // For text, email, phone, number, dropdown fields
            // Convert to string and check if it's not empty after trimming
            const stringValue = String(value).trim();
            if (stringValue !== '' && stringValue !== 'undefined' && stringValue !== 'null') {
              completedCount++;
              console.log(`✅ Field ${field.id} is complete: "${stringValue}"`);
            } else {
              console.log(`❌ Field ${field.id} is empty or invalid (value: "${stringValue}")`);
            }
          }
        } else {
          console.log(`❌ Field ${field.id} has no value (undefined or null)`);
        }
      }
    }

    const percentage = requiredFields.length > 0
      ? Math.round((completedCount / requiredFields.length) * 100)
      : 100;
    
    console.log(`📊 Progress summary: ${completedCount}/${requiredFields.length} fields complete = ${percentage}%`);
    return Math.min(Math.max(percentage, 0), 100);
  }

  /**
   * Update field completion and progress
   */
  static async updateStepFields(
    stepId: number,
    screenId: string,
    formData: Record<string, any>,
  ): Promise<number> {
    await new Promise(resolve => setTimeout(resolve, 200));

    const step = mockApplicationConfig.steps.find(s => s.id === stepId);
    if (!step) throw new Error(`Step ${stepId} not found`);

    const screen = step.screens.find(sc => sc.id === screenId);
    if (!screen) throw new Error(`Screen ${screenId} not found`);

    // Calculate progress dynamically
    const progress = this.calculateStepProgress(screen, formData);

    // Update step progress only for this screen
    step.progressPercentage = progress;

    // If this screen is 100% complete and it’s not the last one, reset to 0 when moving next
    if (progress === 100 && step.currentScreenIndex < step.screens.length - 1) {
      console.log(
        `Screen ${screenId} completed (100%). On Next → reset progress to 0%.`,
      );
    }

    console.log(`Step ${stepId} (${screenId}) progress: ${progress}%`);

    return progress;
  }

  /**
   * Move to next screen within current step
   * Progress is reset to 0% when moving to next screen (sub-screen)
   */
  static async moveToNextScreen(stepId: number): Promise<boolean> {
    await new Promise(resolve => setTimeout(resolve, 300));

    const step = mockApplicationConfig.steps.find(s => s.id === stepId);
    if (!step) return false;

    if (step.currentScreenIndex < step.screens.length - 1) {
      step.currentScreenIndex++;
      step.progressPercentage = 0; // Reset circular progress to 0% for sub-screen
      console.log(
        `Moved to screen ${step.currentScreenIndex + 1
        } of step ${stepId} — progress reset to 0%`,
      );
      return true;
    }

    return false;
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
