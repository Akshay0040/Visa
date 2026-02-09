export type TimelineStatus = 'completed' | 'current' | 'pending' | 'issue';

export interface TimelineStep {
  id: string;
  title: string;
  date?: string;
  status: TimelineStatus;
}

export interface HelpChannel {
  id: string;
  title: string;
  subtitle: string;
  icon: any;
  backgroundColor: string;
  iconwrapperColor: string;
  /** For call and WhatsApp (use digits only for wa.me, e.g. 918000123456) */
  phoneNumber?: string;
  /** For email (mailto link) */
  email?: string;
}

/** Application status per tab – when status is 'action required', icon is shown next to tab label */
export type TabApplicationStatus =
  | 'in progress'
  | 'completed'
  | 'rejected'
  | 'action required';

export type InsuranceOption = {
  id: string;
  title: string;
  price: string;
  recommended?: boolean;
  defaultSelected?: boolean;
};
