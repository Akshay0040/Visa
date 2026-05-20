import { AppColors } from '../../common/Colors';
import { Images } from '../../assets/images';

export type VisaTypeKey =
  | 'all'
  | 'visa_free'
  | 'on_arrival'
  | 'sticker_visa'
  | 'e_visa';

export interface VisaTypeConfig {
  key: VisaTypeKey;
  labelKey: string;
  defaultLabel: string;
  bg: string;
  border: string;
  iconTint: string;
  image?: any;
}

export const VISA_TYPES: VisaTypeConfig[] = [
  {
    key: 'all',
    labelKey: 'all',
    defaultLabel: 'All',
    bg: AppColors.blue_080,
    border: AppColors.blue_081,
    iconTint: AppColors.blue_001,
  },
  {
    key: 'visa_free',
    labelKey: 'visa_free',
    defaultLabel: 'Visa free',
    bg: AppColors.green_015,
    border: AppColors.green_016,
    iconTint: AppColors.green_014,
    image: Images.passportIcon,
  },
  {
    key: 'on_arrival',
    labelKey: 'on_arrival',
    defaultLabel: 'On arrival',
    bg: AppColors.orange_007,
    border: AppColors.orange_008,
    iconTint: AppColors.orange_009,
  },
  {
    key: 'sticker_visa',
    labelKey: 'sticker_visa',
    defaultLabel: 'Sticker visa',
    bg: AppColors.purple_015,
    border: AppColors.purple_002,
    iconTint: AppColors.purple_001,
    image: Images.stickerIcon,
  },
  {
    key: 'e_visa',
    labelKey: 'e_visa_figma',
    defaultLabel: 'E-Visa',
    bg: AppColors.blue_080,
    border: AppColors.blue_081,
    iconTint: AppColors.blue_001,
    image: Images.evisaIcon,
  },
];
