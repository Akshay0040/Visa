import messaging from '@react-native-firebase/messaging';
import notifee, { EventType } from '@notifee/react-native';

export async function backgroundMessageHandler(remoteMessage: any) {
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
}