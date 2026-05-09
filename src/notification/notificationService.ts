import messaging, {
  FirebaseMessagingTypes,
} from '@react-native-firebase/messaging';
import notifee, {
  EventType,
  Notification,
  AndroidImportance,
} from '@notifee/react-native';
import { navigate } from './navigationService';
import { NotificationTypes } from './notificationTypes';

class NotificationService {
  async init() {
    await this.requestPermission();
    await this.createChannel();
    this.registerForegroundListener();
    this.registerClickListener();
    await this.handleQuitState();
  }

  async requestPermission() {
    await notifee.requestPermission();
    const authStatus = await messaging().requestPermission();

    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;

    if (enabled) {
      this.getFcmToken();
    }
  }

  async getFcmToken() {
    await messaging().registerDeviceForRemoteMessages();
    await messaging().getToken();
  }

  async createChannel() {
    await notifee.createChannel({
      id: 'default',
      name: 'Default Channel',
      importance: AndroidImportance.HIGH,
    });
  }

  registerForegroundListener() {
    messaging().onMessage(async (remoteMessage) => {
      await this.displayNotification(remoteMessage);
    });
  }

  async displayNotification(
    remoteMessage: FirebaseMessagingTypes.RemoteMessage
  ) {
    await notifee.displayNotification({
      title: remoteMessage.notification?.title || remoteMessage.data?.title as string,
      body: remoteMessage.notification?.body || remoteMessage.data?.body as string,
      android: {
        channelId: 'default',
        pressAction: { id: 'default', launchActivity: 'default', },
      },
      data: remoteMessage.data,
    });
  }

  registerClickListener() {
    messaging().onNotificationOpenedApp((remoteMessage) => {
      console.log(' NOTIFICATION OPENED APP:', remoteMessage);
      this.handleNavigation(remoteMessage);
    });
    notifee.onForegroundEvent(({ type, detail }) => {
      if (type === EventType.PRESS) {
        this.handleNavigation(detail.notification!);
      }
    });
  }

  async handleQuitState() {
    const remoteMessage = await messaging().getInitialNotification();
    if (remoteMessage) {
      this.handleNavigation(remoteMessage);
    }
  }

  handleNavigation(notification: Notification) {
    const data: any = notification?.data || {};

    const {
      type,
      applicationId,
      countryName,
      countryCode,
      countryFlag,
      currency,
      continent,
      nationality,
      residency,
      name,
      code,
      flag,
    } = data;

    if (!type) return;

    switch (type) {
      case NotificationTypes.DOCUMENTS_PENDING:
      case NotificationTypes.VISA_APPROVED:
      case NotificationTypes.VISA_REJECTED:
      case NotificationTypes.VISA_PROCESSING:
      case NotificationTypes.VISA_ACTION_REQUIRED:
        navigate('ApplicationProgress', { applicationId });
        break;
      case NotificationTypes.INSURANCE_ADDED:
        navigate('ApplicationProgress', { applicationId , type: 'insurance' });
        break;
      case NotificationTypes.SHOW_COUNTRY:
        {
          const selectedCountryName = countryName || name || '';
          const selectedCountryCode = countryCode || code || '';

          if (!selectedCountryName && !selectedCountryCode) {
            break;
          }

          navigate('CountryScreen', {
            selectedCountry: {
              name: selectedCountryName,
              code: selectedCountryCode,
              flag: countryFlag || flag || '',
              currency: currency || '',
              continent: continent || '',
              nationality: nationality || selectedCountryName,
              residency: residency || selectedCountryName,
              popularCities: [],
              acronyms: [],
            },
          });
        }
        break;
    }
  }
}

export default new NotificationService();
