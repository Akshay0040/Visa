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

export const fetchVisaInfo = async (_language: string = 'en-US'): Promise<VisaInfo> => {
  const fallbackResponse = await import('../data/visaInfo.json');
  return fallbackResponse.default as VisaInfo;
};
