import ApiService from './ApiService';

const NOTIFICATION_PREF_ENDPOINT = 'user/notification-preferences';

/**
 * Sync the latest notification preference with the backend profile.
 * Fails gracefully so UI never blocks on network errors.
 */
export const syncNotificationPreference = async (
  enabled: boolean,
): Promise<void> => {
  try {
    await ApiService.request(
      NOTIFICATION_PREF_ENDPOINT,
      { pushNotificationsEnabled: enabled },
      'PUT',
    );
  } catch (error) {
    console.warn('Failed to sync notification preference', error);
  }
};

