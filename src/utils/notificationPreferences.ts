import AsyncStorage from '@react-native-async-storage/async-storage';

const NOTIFICATION_PREFERENCE_KEY = 'notificationPreference';

/**
 * Returns whether push notifications are enabled inside the app.
 * Defaults to true for brand-new installations.
 */
export const getNotificationPreference = async (): Promise<boolean> => {
  try {
    const value = await AsyncStorage.getItem(NOTIFICATION_PREFERENCE_KEY);
    if (value === null) {
      return true; // Notifications ON by default for new users
    }
    return value === 'true';
  } catch (error) {
    console.warn('Failed to read notification preference', error);
    return true;
  }
};

/**
 * Persists notification toggle selection locally.
 */
export const setNotificationPreference = async (
  enabled: boolean,
): Promise<void> => {
  try {
    await AsyncStorage.setItem(
      NOTIFICATION_PREFERENCE_KEY,
      enabled ? 'true' : 'false',
    );
  } catch (error) {
    console.warn('Failed to save notification preference', error);
  }
};

