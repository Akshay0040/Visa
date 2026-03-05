import messaging, {
  FirebaseMessagingTypes,
} from '@react-native-firebase/messaging';
import notifee, {
  EventType,
  Notification,
  AndroidImportance,
} from '@notifee/react-native';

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
    const token = await messaging().getToken();
    console.log(' FCM TOKEN:', token);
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
        pressAction: { id: 'default' },
      },
      data: remoteMessage.data,
    });
  }

  registerClickListener() {
    messaging().onNotificationOpenedApp((remoteMessage) => {
    });
    notifee.onForegroundEvent(({ type, detail }) => {
      if (type === EventType.PRESS) {
      }
    });
  }

  async handleQuitState() {
    const remoteMessage = await messaging().getInitialNotification();
    if (remoteMessage) {
    }
  }

  handleNavigation(notification: Notification) {
    const data = notification?.data;

  }
}

export default new NotificationService();