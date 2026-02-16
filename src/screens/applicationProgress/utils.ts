import { ScaleFont } from '../../common/ScaleFonts';
import { Images } from '../../assets/images';
import type { TimelineStep } from './types';

export function splitVisaInfo(visaInfo: string) {
  const lines = visaInfo.split('\n').filter(Boolean);
  return { line1: lines[0] ?? visaInfo, line2: lines[1] ?? '' };
}

export function getTimelineColors(step: TimelineStep) {
  const hasGetItOnDate = step.date?.includes('Get it on');
  if (step.status === 'completed') {
    return {
      borderColor: '#07A654',
      bgColor: '#E6F6EE',
      titleColor: '#00366B',
      dateColor: hasGetItOnDate ? '#07A654' : '#54595E',
      icon: Images.applicationCheckIcon,
      iconSize: ScaleFont(14),
    };
  }
  if (step.status === 'current') {
    return {
      borderColor: '#E86C30',
      bgColor: '#FDF0EA',
      titleColor: '#E86C30',
      dateColor: hasGetItOnDate ? '#07A654' : '#F09D74',
      icon: Images.applicationClockIcon,
      iconSize: ScaleFont(16),
    };
  }
  if (step.status === 'issue') {
    return {
      borderColor: '#BB0F0C',
      bgColor: '#F8E7E7',
      titleColor: '#00366B',
      dateColor: hasGetItOnDate ? '#07A654' : '#54595E',
      icon: Images.optionErrorIcon,
      iconSize: ScaleFont(16),
    };
  }
  return {
    borderColor: '#F2F2F8',
    bgColor: '#F7F7F7',
    titleColor: '#707478',
    dateColor: hasGetItOnDate ? '#07A654' : '#9D9FA3',
    icon: Images.hourGlassIcon,
    iconSize: ScaleFont(16),
  };
}
