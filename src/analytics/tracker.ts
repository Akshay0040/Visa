import analytics from '@react-native-firebase/analytics';
import { NativeModules } from 'react-native';
import WebEngage from 'react-native-webengage';
const webengage = new WebEngage();

export const trackScreen = async (
  EventName: string,
  EventParams: Record<string, any>
) => {
  // GA4 screen tracking
  await analytics().logEvent(EventName, EventParams);

  // WebEngage screen tracking (optional but recommended)
  try {
    webengage.track(EventName, EventParams);
  } catch (e) {
    console.log('WebEngage error =>', e);
  }
};

export const trackEvent = async (
  eventName: string,
  params?: Record<string, any>
) => {
  // GA4
  await analytics().logEvent(eventName, params);
  // WebEngage
  webengage.track(eventName, params);
};