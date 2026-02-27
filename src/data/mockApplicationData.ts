// Enhanced data models for fully dynamic application flow
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { t, TFunction } from 'i18next';
import { Images } from '../assets/images';
import { ImageRequireSource } from 'react-native';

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
  successMessage?: string;
  instructions?: string[];
  groupId?: string;
  groupTitle?: string;
  groupIcon?: ImageRequireSource;
  groupRequirementLabel?: string;
  groupSupportText?: string;
  groupMaxSizeText?: string;
  requirementLabel?: string;
  uploadLabel?: string;
  supportText?: string;
  maxSizeText?: string;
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
  travelers?: any[];
  itinerary?: any;
  whyChooseMusafir?: any[];
  payment?: any;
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
const baseMockApplicationConfig: ApplicationConfig = {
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
              placeholder: 'Select Nationality',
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
      title: 'Travel details',
      description: 'Add your travel information',
      progressPercentage: 0,
      isCompleted: false,
      isAvailable: true,
      stepType: 'incremental',
      completedFields: 0,
      currentScreenIndex: 0,
      screens: [
        {
          id: 'travel-details-list',
          screenType: 'form',
          title: 'Travel details',
          description:
            'Your details are secure and will only be used for your visa application.',
          fields: [
            {
              id: 'travelDate',
              fieldType: 'date',
              label: 'Travel date',
              placeholder: 'Select date',
              required: true,
            },
            {
              id: 'reasonOfTravel',
              fieldType: 'dropdown',
              label: 'Reason of travel',
              placeholder: 'Select reason',
              required: false,
              options: [
                { label: 'Business', value: 'Business' },
                { label: 'Tourism', value: 'Tourism' },
                { label: 'Family visit', value: 'Family visit' },
                { label: 'Medical', value: 'Medical' },
              ],
            },
            {
              id: 'countriesToBeVisited',
              fieldType: 'text',
              label: 'Countries to be visited',
              placeholder: 'Select countries',
              required: false,
            },
            {
              id: 'travelledInternationally',
              fieldType: 'text',
              label: 'Have you travelled internationally before?',
              required: false,
            },
            {
              id: 'itineraryDetails',
              fieldType: 'text',
              label: 'Travel itinerary details',
              placeholder: 'Add a comment',
              required: false,
            },
            {
              id: 'saveForFuture',
              fieldType: 'text',
              label: 'Save details for future applications',
              required: false,
            },
          ],
        },
      ],
    },
    {
      id: 3,
      stepNumber: 3,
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
            'Your documents are protected with secure AES-256 encryption.',
          icon: Images.documentIcon,
          fields: [
            {
              id: 'passport-photo',
              fieldType: 'file',
              label: 'Photograph',
              subtitle: 'Upload your photo for identification.',
              required: true,
              icon: Images.icPhotograph,
              successMessage: 'Photo added successfully',
              instructions: [
                t('photo_instruction_1'),
                t('photo_instruction_2'),
                t('photo_instruction_3'),
                t('photo_instruction_4'),
                t('photo_instruction_5'),
              ],
            },
            {
              id: 'bank-statement',
              fieldType: 'file',
              label: 'Bank statement',
              subtitle: 'Last 3 months required.',
              required: false,
              icon: Images.icBank,
              successMessage: 'Bank statement added successfully',
            },
            {
              id: 'emirates-id-front',
              fieldType: 'file',
              label: 'Add front side of ID',
              subtitle: 'Upload the front side of your Emirates ID.',
              required: false,
              icon: Images.documentTextIcon,
              successMessage: 'Emirates ID front added successfully',
              groupId: 'emirates-id',
              groupTitle: 'Emirates ID',
              groupIcon: Images.icIdCard,
              groupRequirementLabel: 'Optional',
              groupSupportText: 'File supported .png, .jpg & jpeg',
              groupMaxSizeText: 'Max size: 1 MB each',
              requirementLabel: 'Optional',
              uploadLabel: 'Add front side of ID',
              supportText: 'File supported .png, .jpg & jpeg',
              maxSizeText: 'Max size: 1 MB each',
            },
            {
              id: 'emirates-id-back',
              fieldType: 'file',
              label: 'Add back side of ID',
              subtitle: 'Upload the back side of your Emirates ID.',
              required: false,
              icon: Images.documentTextIcon,
              successMessage: 'Emirates ID back added successfully',
              groupId: 'emirates-id',
              groupTitle: 'Emirates ID',
              groupIcon: Images.icIdCard,
              groupRequirementLabel: 'Optional',
              groupSupportText: 'File supported .png, .jpg & jpeg',
              groupMaxSizeText: 'Max size: 1 MB each',
              requirementLabel: 'Optional',
              uploadLabel: 'Add back side of ID',
              supportText: 'File supported .png, .jpg & jpeg',
              maxSizeText: 'Max size: 1 MB each',
            },
          ],
        },
      ],
    },
    {
      id: 4,
      stepNumber: 4,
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
          description:
            'Your details are secure and will only be used for your visa application.',
          icon: Images.trustIcon,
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
              icon: Images.uploadPassportIcon,
              successMessage: 'Document added successfully',
            },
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
      id: 5,
      stepNumber: 5,
      title: 'Choose your insurance',
      description: 'Add insurance to keep you secure',
      progressPercentage: 0,
      isCompleted: false,
      isAvailable: true,
      stepType: 'binary',
      completedFields: 0,
      currentScreenIndex: 0,
      screens: [
        {
          id: 'insurance',
          screenType: 'form',
          title: 'Choose your insurance',
          description:
            'Insurance helps manage risk, cover unexpected costs, & keep you secure',
          fields: [
            {
              id: 'insuranceOptionId',
              fieldType: 'text',
              label: 'Insurance option',
              required: true,
            },
          ],
        },
      ],
    },
    {
      id: 6,
      stepNumber: 6,
      title: 'Review application',
      description: 'Verify all details before submitting',
      progressPercentage: 100,
      isCompleted: false,
      isAvailable: true,
      stepType: 'binary',
      completedFields: 0,
      currentScreenIndex: 0,
      screens: [
        {
          id: 'application-review',
          screenType: 'review',
          title: 'Review application',
          description: 'Visa guaranteed on 11 Oct 2025',
          itinerary: {
            country: 'German',
            visaType: 'Tourist e-Visa (30 Days)',
            dates: '09 Nov 25 to 08 Dec 25',
          },
          travelers: [
            { name: 'Harsh Chaudhari' },
            // { name: "Ayisha" }
          ],
          whyChooseMusafir: [
            {
              icon: 'icon-visa-discovery.png',
              title: 'One-Click Discovery',
              description: 'Find visas quickly',
            },
            {
              icon: 'icon-quick-trusted.png',
              title: 'Fast Reliable Processing',
              description: 'Quick approvals',
            },
            {
              icon: 'icon-online-guided.png',
              title: 'Digital Journey',
              description: '100% online application',
            },
            {
              icon: 'icon-transparent-pricing.png',
              title: 'Clear Pricing, No Surprises',
              description: 'No hidden charges',
            },
          ],
          payment: {
            currency: '₹',
            totalFare: 4200,
            breakup: [
              {
                title: 'Adult traveler',
                count: 2,
                basePrice: 2600, // used for formula display
                amount: 5200,
              },
              {
                title: 'Child traveler',
                count: 1,
                basePrice: 1600,
                amount: 1600,
              },
              {
                title: 'Government fees',
                amount: 3200,
              },
              {
                title: 'Service/platform fees',
                amount: 800,
              },
              {
                title: 'Taxes',
                percentage: 5,
                amount: 200,
              },
            ],
          },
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

let mockApplicationConfig: ApplicationConfig = JSON.parse(
  JSON.stringify(baseMockApplicationConfig),
);

const translateApplicationConfig = (t: TFunction): ApplicationConfig => {
  const config = JSON.parse(
    JSON.stringify(baseMockApplicationConfig),
  ) as ApplicationConfig;

  config.countryName = t('country_france');
  config.visaType = t('visa_type_tourist');

  const step1 = config.steps.find(s => s.id === 1);
  if (step1) {
    step1.title = t('step_1_title');
    step1.description = t('step_1_description');

    const passportUpload = step1.screens.find(s => s.id === 'passport-upload');
    if (passportUpload) {
      passportUpload.title = t('screen_passport_upload_title');
      passportUpload.description = t('screen_passport_upload_description');
      passportUpload.successMessage = t('screen_passport_upload_success');
      passportUpload.fields?.forEach(field => {
        if (field.id === 'passport-file') {
          field.label = t('field_passport_document_label');
          if (field.validation) {
            field.validation.customMessage = t(
              'field_passport_document_validation',
            );
          }
        }
      });
    }

    const passportReview = step1.screens.find(s => s.id === 'passport-review');
    if (passportReview) {
      passportReview.title = t('screen_passport_review_title');
      passportReview.description = t('screen_passport_review_description');
      passportReview.fields?.forEach(field => {
        switch (field.id) {
          case 'fullName':
            field.label = t('field_full_name_label');
            field.placeholder = t('field_full_name_placeholder');
            if (field.validation) {
              field.validation.customMessage = t('field_full_name_validation');
            }
            break;
          case 'nationality':
            field.label = t('field_nationality_label');
            field.placeholder = t('field_nationality_placeholder');
            field.defaultValue = t('field_default_nationality');
            break;
          case 'passportNumber':
            field.label = t('field_passport_number_label');
            field.placeholder = t('field_passport_number_placeholder');
            if (field.validation) {
              field.validation.customMessage = t(
                'field_passport_number_validation',
              );
            }
            break;
          case 'passportExpiry':
            field.label = t('field_passport_expiry_label');
            field.placeholder = t('field_passport_expiry_placeholder');
            break;
          case 'dateOfBirth':
            field.label = t('field_date_of_birth_label');
            field.placeholder = t('field_date_of_birth_placeholder');
            break;
          default:
            break;
        }
      });
    }
  }

  const step2 = config.steps.find(s => s.id === 2);
  if (step2) {
    step2.title = t('step_2_title');
    step2.description = t('step_2_description');
    const travelDetails = step2.screens.find(s => s.id === 'travel-details-list');
    if (travelDetails) {
      travelDetails.title = t('screen_travel_details_list_title');
      travelDetails.description = t('travel_details_secure_note');
    }
  }

  const step3 = config.steps.find(s => s.id === 3);
  if (step3) {
    step3.title = t('step_3_title');
    step3.description = t('step_3_description');
    const documentsUpload = step3.screens.find(
      s => s.id === 'documents-upload',
    );
    if (documentsUpload) {
      documentsUpload.title = t('screen_documents_upload_title');
      documentsUpload.description = t('screen_documents_upload_description');
      documentsUpload.fields?.forEach(field => {
        if (field.id === 'passport-photo') {
          field.label = t('field_add_photo_label');
          field.subtitle = t('field_add_photo_subtitle');
          field.successMessage = t('photo_added_successfully');
        }
        if (field.id === 'bank-statement') {
          field.label = t('field_bank_statement_label');
          field.subtitle = t('field_bank_statement_subtitle');
          field.successMessage = t('bank_statement_added_successfully');
        }
      });
    }
  }

  const step4 = config.steps.find(s => s.id === 4);
  if (step4) {
    step4.title = t('step_4_title');
    step4.description = t('step_4_description');
    const personalDetails = step4.screens.find(
      s => s.id === 'personal-details',
    );
    if (personalDetails) {
      personalDetails.title = t('screen_personal_details_title');
      personalDetails.description = t('screen_personal_details_description');
      personalDetails.fields?.forEach(field => {
        if (field.id === 'email') {
          field.label = t('field_email_id_label');
        }
        if (field.id === 'id-photo') {
          field.label = t('field_emirates_id_label');
          field.successMessage = t('document_added_successfully');
        }
      });
    }
  }

  const step5 = config.steps.find(s => s.id === 5);
  if (step5) {
    step5.title = t('step_5_title');
    step5.description = t('step_5_description');
    const insurance = step5.screens.find(s => s.id === 'insurance');
    if (insurance) {
      insurance.title = t('screen_insurance_title');
      insurance.description = t('screen_insurance_description');
    }
  }

  const step6 = config.steps.find(s => s.id === 6);
  if (step6) {
    step6.title = t('step_6_title');
    step6.description = t('step_6_description');
    const applicationReview = step6.screens.find(
      s => s.id === 'application-review',
    );
    if (applicationReview) {
      applicationReview.title = t('screen_application_review_title');
      applicationReview.description = t(
        'screen_application_review_description',
      );
      if (applicationReview.itinerary) {
        applicationReview.itinerary.country = t('country_germany');
        applicationReview.itinerary.visaType = t(
          'visa_type_tourist_evisa_30_days',
        );
        applicationReview.itinerary.dates = t('visa_dates_example');
      }
      if (applicationReview.whyChooseMusafir) {
        applicationReview.whyChooseMusafir =
          applicationReview.whyChooseMusafir.map(item => {
            switch (item.icon) {
              case 'icon-visa-discovery.png':
                return {
                  ...item,
                  title: t('why_choose_one_click_discovery_title'),
                  description: t('why_choose_one_click_discovery_description'),
                };
              case 'icon-quick-trusted.png':
                return {
                  ...item,
                  title: t('why_choose_fast_processing_title'),
                  description: t('why_choose_fast_processing_description'),
                };
              case 'icon-online-guided.png':
                return {
                  ...item,
                  title: t('why_choose_digital_journey_title'),
                  description: t('why_choose_digital_journey_description'),
                };
              case 'icon-transparent-pricing.png':
                return {
                  ...item,
                  title: t('why_choose_clear_pricing_title'),
                  description: t('why_choose_clear_pricing_description'),
                };
              default:
                return item;
            }
          });
      }
      if (applicationReview.payment) {
        applicationReview.payment.breakup =
          applicationReview.payment.breakup.map((entry: any) => {
            switch (entry.title) {
              case 'Adult traveler':
                return { ...entry, title: t('payment_adult_traveler') };
              case 'Child traveler':
                return { ...entry, title: t('payment_child_traveler') };
              case 'Government fees':
                return { ...entry, title: t('payment_government_fees') };
              case 'Service/platform fees':
                return { ...entry, title: t('payment_service_platform_fees') };
              case 'Taxes':
                return { ...entry, title: t('payment_taxes') };
              default:
                return entry;
            }
          });
      }
    }
  }

  if (config.metadata) {
    if (config.metadata.estimatedCompletionTime) {
      config.metadata.estimatedCompletionTime = t(
        'metadata_estimated_completion_time',
      );
    }
    if (config.metadata.processingTime) {
      config.metadata.processingTime = t('metadata_processing_time');
    }
  }

  return config;
};

export const initializeMockApplicationConfig = (
  t: TFunction,
): ApplicationConfig => {
  mockApplicationConfig = translateApplicationConfig(t);
  return mockApplicationConfig;
};

export const useMockApplicationConfig = (): ApplicationConfig => {
  const { t } = useTranslation();
  return useMemo(() => translateApplicationConfig(t), [t]);
};

const ensureConfig = (): ApplicationConfig => {
  if (!mockApplicationConfig) {
    throw new Error('Mock application config has not been initialized.');
  }
  return mockApplicationConfig;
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
    t: TFunction,
    applicationId?: string,
  ): Promise<ApplicationConfig> {
    await new Promise<void>(resolve => setTimeout(() => resolve(), 500));
    return initializeMockApplicationConfig(t);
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
      return 0;
    }

    const requiredFields = screen.fields.filter(f => f.required);

    if (requiredFields.length === 0) {
      return 100; // No required fields means auto complete
    }

    let completedCount = 0;

    for (const field of requiredFields) {
      const value = formData[field.id];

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
          } else {
          }
        } else {
        }
      }
      // For other field types: check if value exists and not empty
      else {
        // ✅ If field is not in formData (deleted when cleared), it's incomplete
        if (!(field.id in formData)) {
          // Don't increment completedCount - field is incomplete
        }
        // Check if value exists, is not null/undefined, and is not an empty string
        else if (value !== undefined && value !== null) {
          // For date fields, check if it's a valid date string
          if (field.fieldType === 'date') {
            const stringValue = String(value).trim();
            // Check if it's not empty and not a placeholder text
            const placeholderTexts = [
              'Select date of birth',
              'Select expiry date',
              'Select date',
              'اختر تاريخ الميلاد',
              'اختر تاريخ الانتهاء',
              'اختر التاريخ',
              '',
            ];
            if (stringValue !== '' && !placeholderTexts.includes(stringValue)) {
              completedCount++;
            } else {
            }
          } else {
            // For text, email, phone, number, dropdown fields
            // Convert to string and check if it's not empty after trimming
            const stringValue = String(value).trim();
            if (
              stringValue !== '' &&
              stringValue !== 'undefined' &&
              stringValue !== 'null'
            ) {
              completedCount++;
            } else {
            }
          }
        } else {
        }
      }
    }

    const percentage =
      requiredFields.length > 0
        ? Math.round((completedCount / requiredFields.length) * 100)
        : 100;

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
    await new Promise<void>(resolve => setTimeout(() => resolve(), 200));

    const config = ensureConfig();
    const step = config.steps.find(s => s.id === stepId);
    if (!step) throw new Error(`Step ${stepId} not found`);

    const screen = step.screens.find(sc => sc.id === screenId);
    if (!screen) throw new Error(`Screen ${screenId} not found`);

    // Calculate progress dynamically
    const progress = this.calculateStepProgress(screen, formData);

    // Update step progress only for this screen
    step.progressPercentage = progress;

    // If this screen is 100% complete and it’s not the last one, reset to 0 when moving next
    if (progress === 100 && step.currentScreenIndex < step.screens.length - 1) {
    }

    return progress;
  }

  /**
   * Move to next screen within current step
   * Progress is reset to 0% when moving to next screen (sub-screen)
   */
  static async moveToNextScreen(stepId: number): Promise<boolean> {
    await new Promise<void>(resolve => setTimeout(() => resolve(), 300));

    const config = ensureConfig();
    const step = config.steps.find(s => s.id === stepId);
    if (!step) return false;

    if (step.currentScreenIndex < step.screens.length - 1) {
      step.currentScreenIndex++;
      step.progressPercentage = 0; // Reset circular progress to 0% for sub-screen

      return true;
    }

    return false;
  }

  /**
   * Move to previous screen within current step
   */
  static async moveToPreviousScreen(stepId: number): Promise<boolean> {
    await new Promise<void>(resolve => setTimeout(() => resolve(), 300));

    const config = ensureConfig();
    const step = config.steps.find(s => s.id === stepId);
    if (!step) return false;

    if (step.currentScreenIndex > 0) {
      step.currentScreenIndex--;

      return true;
    }

    return false;
  }

  /**
   * Complete current step and move to next
   */
  static async completeStepAndMoveNext(): Promise<ApplicationStep | null> {
    await new Promise<void>(resolve => setTimeout(() => resolve(), 500));

    const config = ensureConfig();
    const currentStep = this.getCurrentStep(config);
    if (!currentStep) return null;

    // Mark current step as completed
    currentStep.isCompleted = true;
    currentStep.progressPercentage = 100;

    // Find next available step
    const nextStep = config.steps.find(
      s => s.stepNumber === currentStep.stepNumber + 1 && s.isAvailable,
    );

    if (nextStep) {
      config.currentStepId = nextStep.id;

      return nextStep;
    }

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
    await new Promise<void>(resolve => setTimeout(() => resolve(), 300));
  }

  /**
   * Validate field based on its configuration
   */
  static validateField(field: FieldConfig, value: any): string | null {
    if (field.required && (!value || value.toString().trim() === '')) {
      return `${field.label} is required`;
    }

    // ✅ File-type restriction logic
    if (field.fieldType === 'file' && value) {
      // Extract file name or mime type
      const fileName = value?.name || '';
      const fileType = value?.type || '';

      // Skip this rule for the photo field (passport-photo)
      const isPhotoField =
        field.id === 'passport-photo' ||
        field.id === 'photo' ||
        field.label.toLowerCase().includes('photo');

      if (!isPhotoField) {
        const isPDF =
          fileType?.toLowerCase().includes('pdf') ||
          fileName?.toLowerCase().endsWith('.pdf');

        if (!isPDF) {
          return (
            field.validation?.customMessage ||
            `${field.label} must be a PDF file`
          );
        }
      }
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
