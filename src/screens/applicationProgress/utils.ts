import { ScaleFont } from '../../common/ScaleFonts';
import { Images } from '../../assets/images';
import type { TimelineStep } from './types';
import { AppColors } from '../../common/Colors';

export function splitVisaInfo(visaInfo: string) {
  const lines = visaInfo.split('\n').filter(Boolean);
  return { line1: lines[0] ?? visaInfo, line2: lines[1] ?? '' };
}

export function getTimelineColors(step: TimelineStep) {
  const hasGetItOnDate = step.date?.includes('Get it on');
  if (step.status === 'completed') {
    return {
      borderColor: AppColors.green_002,
      bgColor: AppColors.green_001,
      titleColor: AppColors.blue_003,
      dateColor: hasGetItOnDate ? AppColors.green_002 : AppColors.black_011,
      icon: Images.applicationCheckIcon,
      iconSize: ScaleFont(14),
    };
  }
  if (step.status === 'current') {
    return {
      borderColor: AppColors.orange_002,
      bgColor: AppColors.orange_001,
      titleColor: AppColors.orange_002,
      dateColor: hasGetItOnDate ? AppColors.green_002 : AppColors.orange_003,
      icon: Images.applicationClockIcon,
      iconSize: ScaleFont(16),
    };
  }
  if (step.status === 'issue') {
    return {
      borderColor: AppColors.red_002,
      bgColor: AppColors.red_001,
      titleColor: AppColors.blue_003,
      dateColor: hasGetItOnDate ? AppColors.green_002 : AppColors.black_011,
      icon: Images.optionErrorIcon,
      iconSize: ScaleFont(16),
    };
  }
  return {
    borderColor: AppColors.blue_007,
    bgColor: AppColors.white_007,
    titleColor: AppColors.white_004,
    dateColor: hasGetItOnDate ? AppColors.green_002 : AppColors.black_004,
    icon: Images.hourGlassIcon,
    iconSize: ScaleFont(16),
  };
}
