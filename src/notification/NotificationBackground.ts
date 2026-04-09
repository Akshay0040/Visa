import messaging from '@react-native-firebase/messaging';
import notifee from '@notifee/react-native';

export async function backgroundMessageHandler(_remoteMessage: any) {
    messaging().setBackgroundMessageHandler(async nextRemoteMessage => {
        console.log(' BACKGROUND MESSAGE:', nextRemoteMessage);
    });

    notifee.onBackgroundEvent(async ({ type, detail }) => {
        console.log(' BACKGROUND NOTIFICATION:', type, detail);
    });
}
