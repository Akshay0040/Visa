import messaging from '@react-native-firebase/messaging';
import notifee, { EventType } from '@notifee/react-native';

export async function backgroundMessageHandler(remoteMessage: any) {
    messaging().setBackgroundMessageHandler(async remoteMessage => {

    });

    notifee.onBackgroundEvent(async ({ type, detail }) => {
        if (type === EventType.PRESS) {
            const data = detail.notification?.data;
        }
    });
}