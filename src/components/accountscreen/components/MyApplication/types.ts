export type OrdersTabKey = 'all' | 'action_required' | 'in_progress' | 'completed';

export type ApplicantStatusVariant = 'action_required' | 'processing' | 'approved';

export type OrdersApplicant = {
  id: string;
  name: string;
  statusText: string;
  statusVariant: ApplicantStatusVariant;
};

export type OrdersCardData = {
  id: string;
  destination: string;
  countryCode?: string;
  visaType: string;
  stayInfo: string;
  entryInfo: string;
  validity: string;
  applicants: OrdersApplicant[];
  footerActions: Array<{ id: string; label: string }>;
};

