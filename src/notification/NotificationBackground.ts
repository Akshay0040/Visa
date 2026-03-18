import messaging from '@react-native-firebase/messaging';
import notifee, { EventType } from '@notifee/react-native';
import { navigate } from './navigationService';

export async function backgroundMessageHandler(remoteMessage: any) {
    messaging().setBackgroundMessageHandler(async remoteMessage => {
        console.log(' BACKGROUND MESSAGE:', remoteMessage);
    });

    notifee.onBackgroundEvent(async ({ type, detail }) => {
        console.log(' BACKGROUND NOTIFICATION:', type, detail);
    });
}