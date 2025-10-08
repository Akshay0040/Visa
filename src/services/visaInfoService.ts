export type HowToApplyItem = {
  icon: string;
  title: string;
  description: string;
};

export type WhyChooseItem = HowToApplyItem;

export type FaqItem = {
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

export const fetchVisaInfo = async (): Promise<VisaInfo> => {
  const response = await import('../data/visaInfo.json');
  return response.default as VisaInfo;
};


