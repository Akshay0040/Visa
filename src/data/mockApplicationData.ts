// Mock data for application steps - will be replaced with API data later
export interface ApplicationStep {
  id: number;
  title: string;
  description: string;
  progressPercentage: number; // Required completion percentage for this step (e.g., 100% for binary steps)
  isCompleted: boolean;
  isAvailable: boolean;
  componentType: 'passport' | 'personalDetails' | 'documents' | 'payment' | 'review';
  stepType: 'binary' | 'incremental'; // Binary: 0% or 100%, Incremental: 0-100%
  totalFields?: number; // For incremental steps, total number of required fields
  completedFields?: number; // For incremental steps, number of completed fields
}

export interface ApplicationConfig {
  countryName: string;
  totalSteps: number;
  currentStep: number;
  steps: ApplicationStep[];
}

// Mock data - this will be replaced with API call later
export const mockApplicationConfig: ApplicationConfig = {
  countryName: "France",
  totalSteps: 5, // Total steps dynamically fetched from backend
  currentStep: 1,
  steps: [
    {
      id: 1,
      title: "Add passport",
      description: "Upload your passport for verification",
      progressPercentage: 0, // Current progress (0% initially)
      isCompleted: false,
      isAvailable: true,
      componentType: 'passport',
      stepType: 'binary', // Binary step: 0% or 100%
      totalFields: 1,
      completedFields: 0
    },
    {
      id: 2,
      title: "Personal Details",
      description: "Fill in your personal information",
      progressPercentage: 0, // Current progress (0% initially)
      isCompleted: false,
      isAvailable: true,
      componentType: 'personalDetails',
      stepType: 'incremental', // Multi-input step: incremental progress (0-100%)
      totalFields: 5, // Email, Phone, Marital Status, Occupation, Address
      completedFields: 0
    },
    {
      id: 3,
      title: "Documents",
      description: "Upload required documents",
      progressPercentage: 0, // Current progress (0% initially)
      isCompleted: false,
      isAvailable: true,
      componentType: 'documents',
      stepType: 'incremental', // Multi-input step: incremental progress (0-100%)
      totalFields: 3, // Passport, Photo, Additional documents
      completedFields: 0
    },
    {
      id: 4,
      title: "Payment",
      description: "Complete payment process",
      progressPercentage: 0, // Current progress (0% initially)
      isCompleted: false,
      isAvailable: true,
      componentType: 'payment',
      stepType: 'binary', // Binary step: 0% or 100%
      totalFields: 1,
      completedFields: 0
    },
    {
      id: 5,
      title: "Review",
      description: "Review and submit application",
      progressPercentage: 0, // Current progress (0% initially)
      isCompleted: false,
      isAvailable: true,
      componentType: 'review',
      stepType: 'binary', // Binary step: 0% or 100%
      totalFields: 1,
      completedFields: 0
    }
  ]
};

// Mock API service - will be replaced with real API later
export class ApplicationService {
  static async getApplicationConfig(): Promise<ApplicationConfig> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Return mock data
    return mockApplicationConfig;
  }

  static async updateStepProgress(stepId: number, progressPercentage: number): Promise<void> {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 300));
    
    console.log(`Step ${stepId} progress updated to ${progressPercentage}%`);
  }

  static async completeStep(stepId: number): Promise<void> {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));
    
    console.log(`Step ${stepId} completed`);
  }

  /**
   * Calculate progress percentage based on step type and completed fields
   * @param step - The application step
   * @param completedFields - Number of completed fields
   * @returns Progress percentage (0-100)
   */
  static calculateStepProgress(step: ApplicationStep, completedFields: number): number {
    if (step.stepType === 'binary') {
      // Binary steps: 0% or 100%
      return completedFields >= step.totalFields! ? 100 : 0;
    } else {
      // Incremental steps: calculate percentage based on completed fields
      const percentage = Math.round((completedFields / step.totalFields!) * 100);
      return Math.min(percentage, 100); // Cap at 100%
    }
  }

  /**
   * Update completed fields for a step and recalculate progress
   * @param stepId - Step ID
   * @param completedFields - Number of completed fields
   * @returns Updated progress percentage
   */
  static async updateStepFields(stepId: number, completedFields: number): Promise<number> {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 200));
    
    const step = mockApplicationConfig.steps.find(s => s.id === stepId);
    if (!step) {
      throw new Error(`Step ${stepId} not found`);
    }

    // Update completed fields
    step.completedFields = completedFields;
    
    // Calculate and update progress
    const progressPercentage = this.calculateStepProgress(step, completedFields);
    step.progressPercentage = progressPercentage;
    
    console.log(`Step ${stepId}: ${completedFields}/${step.totalFields} fields completed (${progressPercentage}%)`);
    
    return progressPercentage;
  }

  /**
   * Get step configuration for a specific step
   * @param stepId - Step ID
   * @returns Step configuration or null if not found
   */
  static getStepConfig(stepId: number): ApplicationStep | null {
    return mockApplicationConfig.steps.find(s => s.id === stepId) || null;
  }
}
