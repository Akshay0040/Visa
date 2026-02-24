import { AppColors } from '../../../../common/Colors';
import type { ApplicantStatusVariant } from './types';

export const getFlagUrl = (countryCode?: string) => {
  if (!countryCode) return '';
  return `https://flagcdn.com/w80/${countryCode.toLowerCase()}.png`;
};

export const getStatusColor = (variant: ApplicantStatusVariant) => {
  switch (variant) {
    case 'action_required':
      return AppColors.red_002;
    case 'processing':
      return AppColors.orange_002;
    case 'approved':
      return AppColors.green_002;
    default:
      return AppColors.black_006;
  }
};

