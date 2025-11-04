import ApiService from './ApiService';
import { useApiLanguage } from '../hooks/useApiLanguage';

export interface VisaSku {
  skuId: string;
  visaPurpose: string; // e.g., "Tourist", "Business"
  processingSpeed: string; // e.g., "Standard", "Express"
  stayDuration: string; // e.g., "Up to 14 days"
  entryType: string; // e.g., "Single", "Multiple"
  validityPeriod: string; // e.g., "30 days"
  stayWindow: string; // e.g., "90 days within 180 days (rolling)"
  getInDays: number; // Processing days
  getInDate?: string; // Calculated date string
  totalFees: number; // Price in number format
  totalFeesFormatted: string; // Formatted price with currency
  currencySymbol?: string;
  isDefault?: boolean; // Default SKU for destination
  processingTime?: number; // Processing time in days (for fastest badge)
}

export interface VisaSkuResponse {
  context?: {
    statusCode: number;
  };
  response: VisaSku[];
}

/**
 * Fetch all visa SKUs for a destination country
 * This will be used for comparison
 */
export const fetchVisaSkus = async (
  countryCode: string,
  language: string = 'en-US'
): Promise<VisaSku[]> => {
  try {
    const response = await ApiService.request<VisaSkuResponse>(
      `countries/visaSkus?EntityId=68df7149872198361965b962&IsoCode2=${countryCode}&Language=${language}`,
      {},
      'GET',
      true // Skip language append since we're adding it manually
    );

    if (
      response?.context?.statusCode === 200 &&
      Array.isArray(response?.response)
    ) {
      // Calculate getInDate for each SKU
      const today = new Date();
      const skusWithDates = response.response.map((sku) => {
        const getInDate = new Date(today);
        getInDate.setDate(getInDate.getDate() + sku.getInDays);
        const formattedDate = getInDate.toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        });

        return {
          ...sku,
          getInDate: `${sku.getInDays} days on ${formattedDate}`,
        };
      });

      return skusWithDates;
    }

    // Fallback to mock data if API fails
    return getMockVisaSkus(countryCode);
  } catch (error) {
    console.error('❌ Error fetching visa SKUs:', error);
    // Return mock data as fallback
    return getMockVisaSkus(countryCode);
  }
};

/**
 * Mock data fallback - This should match the structure expected from the API
 */
const getMockVisaSkus = (countryCode: string): VisaSku[] => {
  const today = new Date();
  
  // Calculate dates for mock data
  const calculateGetInDate = (days: number) => {
    const date = new Date(today);
    date.setDate(date.getDate() + days);
    return `${days} days on ${date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })}`;
  };

  // Mock SKUs for German visa (as per the image)
  if (countryCode?.toUpperCase() === 'DE') {
    return [
      {
        skuId: 'tourist-standard-1',
        visaPurpose: 'Tourist',
        processingSpeed: 'Standard',
        stayDuration: 'Up to 14 days',
        entryType: 'Single',
        validityPeriod: '30 days',
        stayWindow: 'Subject to immigration approval',
        getInDays: 5,
        getInDate: calculateGetInDate(5),
        totalFees: 2100,
        totalFeesFormatted: '₹2100',
        currencySymbol: '₹',
        isDefault: true, // Best value badge
        processingTime: 5,
      },
      {
        skuId: 'tourist-express-1',
        visaPurpose: 'Tourist',
        processingSpeed: 'Express visa',
        stayDuration: 'Up to 30 days',
        entryType: 'Multiple',
        validityPeriod: '60 days',
        stayWindow: '90 days within 180 days (rolling)',
        getInDays: 3,
        getInDate: calculateGetInDate(3),
        totalFees: 2600,
        totalFeesFormatted: '₹2600',
        currencySymbol: '₹',
        isDefault: false,
        processingTime: 3, // Fastest badge
      },
      {
        skuId: 'tourist-standard-2',
        visaPurpose: 'Tourist',
        processingSpeed: 'Standard',
        stayDuration: 'Up to 14 days',
        entryType: 'Single',
        validityPeriod: '30 days',
        stayWindow: '90 days within 180 days (rolling)',
        getInDays: 5,
        getInDate: calculateGetInDate(5),
        totalFees: 2100,
        totalFeesFormatted: '₹2100',
        currencySymbol: '₹',
        isDefault: false,
        processingTime: 5,
      },
    ];
  }

  // Default mock data for other countries
  return [
    {
      skuId: 'tourist-standard-default',
      visaPurpose: 'Tourist',
      processingSpeed: 'Standard',
      stayDuration: 'Up to 30 days',
      entryType: 'Single',
      validityPeriod: '60 days',
      stayWindow: '90 days within 180 days (rolling)',
      getInDays: 5,
      getInDate: calculateGetInDate(5),
      totalFees: 2500,
      totalFeesFormatted: '₹2500',
      currencySymbol: '₹',
      isDefault: true,
      processingTime: 5,
    },
  ];
};

