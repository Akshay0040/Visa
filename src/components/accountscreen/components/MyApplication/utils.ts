import type { ApplicantStatusVariant } from './types';

export const getFlagUrl = (countryCode?: string) => {
  if (!countryCode) return '';
  return `https://flagcdn.com/w80/${countryCode.toLowerCase()}.png`;
};

export const getStatusColor = (variant: ApplicantStatusVariant) => {
  switch (variant) {
    case 'action_required':
      return '#BB0F0C';
    case 'processing':
      return '#E86C30';
    case 'approved':
      return '#07A654';
    default:
      return '#667085';
  }
};

