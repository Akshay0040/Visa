export type DraftApplicant = {
  id: string;
  name: string;
  completedSteps: number;
  totalSteps: number;
};

export type DraftCardData = {
  id: string;
  destination: string;
  countryCode?: string;
  visaType: string;
  stayInfo: string;
  entryInfo: string;
  validity: string;
  applicants: DraftApplicant[];
};

