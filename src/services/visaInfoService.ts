import ApiService from './ApiService';

export type HowToApplyItem = {
  step?: number;
  icon: string;
  title: string;
  description: string;
};

export type WhyChooseItem = {
  icon: string;
  title: string;
  description: string;
};

export type FaqItem = {
  order?: number;
  question: string;
  answer: string;
};

export type FooterLink = { label: string; url: string };

export type FooterData = {
  musafirLogo: string;
  jettLogo: string;
  text: string;
  links: FooterLink[];
};

export type VisaInfo = {
  howToApply: HowToApplyItem[];
  whyChooseMusafir: WhyChooseItem[];
  faq: FaqItem[];
  footer: FooterData;
};

// API Response types
type StaticContentResponse = {
  context: {
    statusCode: number;
    trackingId: string;
    message: string;
    tte: null;
    transactionId: string;
  };
  response: Array<{
    howToApply: HowToApplyItem[];
    uniqueValuePropositions: WhyChooseItem[];
    faqs: FaqItem[];
  }>;
  error: null;
};

export const fetchVisaInfo = async (language: string = 'en-US'): Promise<VisaInfo> => {
  try {
    // Always load footer from local JSON (not provided by API)
    const localData = await import('../data/visaInfo.json');
    const footerData = localData.default.footer;

    // Fetch dynamic content from API
    const data = await ApiService.request<StaticContentResponse>(
      `meta/home/content?entityId=68df7149872198361965b962`,
      {},
      'GET'
    );

    // Extract the first item from response array
    const content = data.response[0];

    // Fallback to local JSON if API fails or returns empty
    if (!content) {
      return localData.default as VisaInfo;
    }

    // Map API response to VisaInfo format
    return {
      howToApply: content.howToApply || [],
      whyChooseMusafir: content.uniqueValuePropositions || [],
      faq: content.faqs || [],
      footer: footerData, // Use footer from local JSON
    };
  } catch (error) {
    console.error('Error fetching static content from API:', error);
    // Fallback to local JSON data
    const fallbackResponse = await import('../data/visaInfo.json');
    return fallbackResponse.default as VisaInfo;
  }
};

