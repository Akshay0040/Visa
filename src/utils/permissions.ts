import { Platform, PermissionsAndroid, Alert } from 'react-native';
import {
  check,
  request,
  checkNotifications,
  requestNotifications,
  openSettings,
  PERMISSIONS,
  RESULTS,
  Permission,
  NotificationsResponse,
  NotificationOption,
} from 'react-native-permissions';
import i18n from '../assets/i18n/i18n';

/**
 * Get Android SDK version
 */
const getAndroidSdkVersion = (): number => {
  if (Platform.OS !== 'android') {
    return 0;
  }
  // React Native doesn't directly expose SDK version, but we can infer from API level
  // For React Native, we'll use a more reliable method
  return Platform.Version as number;
};

/**
 * Request storage permissions for Android based on SDK version
 * - API ≤28: READ_EXTERNAL_STORAGE + WRITE_EXTERNAL_STORAGE
 * - API 29-32: READ_EXTERNAL_STORAGE
 * - API 33+: READ_MEDIA_IMAGES (granular media permissions)
 */
export const requestStoragePermission = async (): Promise<boolean> => {
  if (Platform.OS !== 'android') {
    return true; // iOS handles this differently
  }

  try {
    const sdkVersion = getAndroidSdkVersion();
    console.log('Android SDK version:', sdkVersion);

    // Android 13+ (API 33+): Use granular media permissions
    if (sdkVersion >= 33) {
      return await requestMediaPermission();
    }

    // Android 10-12 (API 29-32): READ_EXTERNAL_STORAGE only
    if (sdkVersion >= 29) {
      return await requestReadStoragePermission();
    }

    // Android 9 and below (API ≤28): READ_EXTERNAL_STORAGE + WRITE_EXTERNAL_STORAGE
    return await requestLegacyStoragePermissions();
  } catch (error) {
    console.error('Error requesting storage permission:', error);
    return false;
  }
};

/**
 * Request READ_MEDIA_IMAGES permission for Android 13+ (API 33+)
 */
const requestMediaPermission = async (): Promise<boolean> => {
  try {
    const permission: Permission = PERMISSIONS.ANDROID.READ_MEDIA_IMAGES;

    // Check current permission status
    const checkResult = await check(permission);

    if (checkResult === RESULTS.GRANTED) {
      return true;
    }

    if (checkResult === RESULTS.BLOCKED) {
      Alert.alert(
        i18n.t('permission_required'),
        i18n.t('storage_permission_required'),
        [
          { text: i18n.t('cancel'), style: 'cancel' },
          {
            text: i18n.t('open_settings'),
            onPress: () => openSettings(),
          },
        ]
      );
      return false;
    }

    // Request permission
    const result = await request(permission);
    return result === RESULTS.GRANTED;
  } catch (error) {
    console.error('Error requesting media permission:', error);
    return false;
  }
};

/**
 * Request READ_EXTERNAL_STORAGE permission for Android 10-12 (API 29-32)
 */
const requestReadStoragePermission = async (): Promise<boolean> => {
  try {
    const permission: Permission = PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE;

    // Check current permission status
    const checkResult = await check(permission);

    if (checkResult === RESULTS.GRANTED) {
      return true;
    }

    if (checkResult === RESULTS.BLOCKED) {
      Alert.alert(
        i18n.t('permission_required'),
        i18n.t('storage_permission_required'),
        [
          { text: i18n.t('cancel'), style: 'cancel' },
          {
            text: i18n.t('open_settings'),
            onPress: () => openSettings(),
          },
        ]
      );
      return false;
    }

    // Request permission
    const result = await request(permission);
    return result === RESULTS.GRANTED;
  } catch (error) {
    console.error('Error requesting read storage permission:', error);
    // Fallback to PermissionsAndroid for older React Native versions
    return await requestReadStoragePermissionLegacy();
  }
};

/**
 * Fallback to PermissionsAndroid for READ_EXTERNAL_STORAGE
 */
const requestReadStoragePermissionLegacy = async (): Promise<boolean> => {
  try {
    const hasPermission = await PermissionsAndroid.check(
      PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE
    );

    if (hasPermission) {
      return true;
    }

    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
      {
        title: i18n.t('storage_permission'),
        message: i18n.t('storage_permission_message'),
        buttonNeutral: i18n.t('ask_me_later'),
        buttonNegative: i18n.t('cancel'),
        buttonPositive: i18n.t('ok'),
      }
    );

    return granted === PermissionsAndroid.RESULTS.GRANTED;
  } catch (error) {
    console.error('Error requesting read storage permission (legacy):', error);
    return false;
  }
};

/**
 * Request legacy storage permissions for Android 9 and below (API ≤28)
 */
const requestLegacyStoragePermissions = async (): Promise<boolean> => {
  try {
    // Check READ_EXTERNAL_STORAGE
    const hasReadPermission = await PermissionsAndroid.check(
      PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE
    );

    // Check WRITE_EXTERNAL_STORAGE
    const hasWritePermission = await PermissionsAndroid.check(
      PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE
    );

    if (hasReadPermission && hasWritePermission) {
      return true;
    }

    // Request both permissions
    const granted = await PermissionsAndroid.requestMultiple([
      PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
      PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
    ]);

    const readGranted =
      granted[PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE] ===
      PermissionsAndroid.RESULTS.GRANTED;
    const writeGranted =
      granted[PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE] ===
      PermissionsAndroid.RESULTS.GRANTED;

    return readGranted && writeGranted;
  } catch (error) {
    console.error('Error requesting legacy storage permissions:', error);
    return false;
  }
};

/**
 * Request camera permission (cross-platform)
 */
export type NotificationPermissionStatus = NotificationsResponse['status'];

const iosNotificationOptions: NotificationOption[] = ['alert', 'sound', 'badge'];

export const checkNotificationPermission = async (): Promise<NotificationPermissionStatus | null> => {
  try {
    const result = await checkNotifications();
    // Handle case where result might be undefined or null on Android when permission is revoked
    if (!result || result.status === undefined) {
      console.warn('Notification permission check returned invalid result');
      return null;
    }
    return result.status;
  } catch (error) {
    // On Android, when permission is revoked, checkNotifications may throw an error
    // Return null instead of crashing
    console.error('Error checking notification permission:', error);
    return null;
  }
};

export const requestNotificationPermission = async (): Promise<NotificationPermissionStatus | null> => {
  try {
    const { status } = await requestNotifications(
      Platform.OS === 'ios' ? iosNotificationOptions : [],
    );

    if (status === RESULTS.BLOCKED) {
      Alert.alert(
        i18n.t('permission_required'),
        i18n.t('notifications_permission_required', {
          defaultValue: 'Notifications are blocked. Please enable them in settings.',
        }),
        [
          { text: i18n.t('cancel'), style: 'cancel' },
          {
            text: i18n.t('open_settings'),
            onPress: () => openSettings(),
          },
        ],
      );
    }

    return status;
  } catch (error) {
    console.error('Error requesting notification permission:', error);
    Alert.alert(
      i18n.t('permission_error'),
      i18n.t('notifications_permission_error', {
        defaultValue: 'Unable to request notifications. Please try again later.',
      }),
    );
    return null;
  }
};

export const requestCameraPermission = async (): Promise<boolean> => {
  try {
    if (Platform.OS === 'android') {
      // Try using react-native-permissions first
      try {
        const permission: Permission = PERMISSIONS.ANDROID.CAMERA;
        const checkResult = await check(permission);

        if (checkResult === RESULTS.GRANTED) {
          return true;
        }

        if (checkResult === RESULTS.BLOCKED) {
          Alert.alert(
            i18n.t('permission_required'),
            i18n.t('camera_permission_required'),
            [
              { text: i18n.t('cancel'), style: 'cancel' },
              {
                text: i18n.t('open_settings'),
                onPress: () => openSettings(),
              },
            ]
          );
          return false;
        }

        const result = await request(permission);
        return result === RESULTS.GRANTED;
      } catch (error) {
        // Fallback to PermissionsAndroid
        console.log('Falling back to PermissionsAndroid for camera');
        const hasPermission = await PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.CAMERA
        );

        if (hasPermission) {
          return true;
        }

        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: i18n.t('camera_permission'),
            message: i18n.t('camera_permission_message'),
            buttonNeutral: i18n.t('ask_me_later'),
            buttonNegative: i18n.t('cancel'),
            buttonPositive: i18n.t('ok'),
          }
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      }
    } else {
      // iOS
      const checkResult = await check(PERMISSIONS.IOS.CAMERA);

      if (checkResult === RESULTS.GRANTED || checkResult === RESULTS.LIMITED) {
        return true;
      }

      if (checkResult === RESULTS.BLOCKED) {
        Alert.alert(
          i18n.t('permission_required'),
          i18n.t('camera_permission_required'),
          [
            { text: i18n.t('cancel'), style: 'cancel' },
            {
              text: i18n.t('open_settings'),
              onPress: () => openSettings(),
            },
          ]
        );
        return false;
      }

      const result = await request(PERMISSIONS.IOS.CAMERA);
      return result === RESULTS.GRANTED || result === RESULTS.LIMITED;
    }
  } catch (error) {
    console.error('Error requesting camera permission:', error);
    return false;
  }
};

/**
 * Check if storage permission is granted
 */
export const checkStoragePermission = async (): Promise<boolean> => {
  if (Platform.OS !== 'android') {
    return true;
  }

  try {
    const sdkVersion = getAndroidSdkVersion();

    if (sdkVersion >= 33) {
      const result = await check(PERMISSIONS.ANDROID.READ_MEDIA_IMAGES);
      return result === RESULTS.GRANTED;
    }

    if (sdkVersion >= 29) {
      try {
        const result = await check(PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE);
        return result === RESULTS.GRANTED;
      } catch (error) {
        // Fallback to PermissionsAndroid
        return await PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE
        );
      }
    }

    // API ≤28
    const readGranted = await PermissionsAndroid.check(
      PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE
    );
    const writeGranted = await PermissionsAndroid.check(
      PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE
    );
    return readGranted && writeGranted;
  } catch (error) {
    console.error('Error checking storage permission:', error);
    return false;
  }
};

/**
 * Check if camera permission is granted
 */
export const checkCameraPermission = async (): Promise<boolean> => {
  try {
    if (Platform.OS === 'android') {
      try {
        const result = await check(PERMISSIONS.ANDROID.CAMERA);
        return result === RESULTS.GRANTED;
      } catch (error) {
        return await PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.CAMERA
        );
      }
    } else {
      const result = await check(PERMISSIONS.IOS.CAMERA);
      return result === RESULTS.GRANTED || result === RESULTS.LIMITED;
    }
  } catch (error) {
    console.error('Error checking camera permission:', error);
    return false;
  }
};

