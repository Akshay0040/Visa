/**
 * @format
 */

import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import messaging from '@react-native-firebase/messaging';
import notifee, { EventType } from '@notifee/react-native';

messaging().setBackgroundMessageHandler(async remoteMessage => {
    // await notifee.displayNotification({
    //   title: remoteMessage.data?.title,
    //   body: remoteMessage.data?.body,
    //   android: {
    //     channelId: 'default',
    //     pressAction: { id: 'default' },
    //   },
    //   data: remoteMessage.data,
    // });
  });

  notifee.onBackgroundEvent(async ({ type, detail }) => {
    console.log('Background event:', type, detail);
    if (type === EventType.PRESS) {
      const data = detail.notification?.data;
      console.log('Background press event:', data);
    }
  });

AppRegistry.registerComponent(appName, () => App);
