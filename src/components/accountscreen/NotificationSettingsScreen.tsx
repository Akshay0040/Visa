
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  AppStateStatus,
  BackHandler,
  I18nManager,
  Image,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { RESULTS, openSettings } from 'react-native-permissions';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';

import { RootStackParamList } from '../../navigations/AppNavigator';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import { setNotificationPreference } from '../../utils/notificationPreferences';
import { getLoginStatus } from '../../utils/loginStorage';
import { syncNotificationPreference } from '../../services/notificationPreferenceService';
import LinearGradient from 'react-native-linear-gradient';
import {
  checkNotificationPermission,
  requestNotificationPermission,
  NotificationPermissionStatus,
} from '../../utils/permissions';
import NotificationSettingsSkeleton from '../skeletons/NotificationSettingsSkeleton';
import { Images } from '../../assets/images';
import { AppColors } from '../../common/Colors';

// type NotificationsNavProp = NativeStackNavigationProp<
//   RootStackParamList,
//   'NotificationSettingsScreen'
// >;

const isPermissionGranted = (status: NotificationPermissionStatus | null): boolean => {
  return status === RESULTS.GRANTED || status === RESULTS.LIMITED;
};

const isPermissionBlocked = (status: NotificationPermissionStatus | null): boolean => {
  return status === RESULTS.BLOCKED;
};

const NotificationSettingsScreen: React.FC = () => {
  const { t } = useTranslation();
  // const navigation = useNavigation<NotificationsNavProp>();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [isLoading, setIsLoading] = useState(true);
  const [permissionStatus, setPermissionStatus] =
    useState<NotificationPermissionStatus | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const hasRequestedInitialPermission = useRef(false);
  const isMounted = useRef(true);

  useEffect(() => {
    return () => {
      isMounted.current = false;
    };
  }, []);

  // Platform-agnostic permission check
  const refreshPermissionStatus = useCallback(async () => {
    try {
      const status = await checkNotificationPermission();
      if (isMounted.current) {
        setPermissionStatus(status);
      }
      return status;
    } catch (error) {
      // Set status to null to indicate permission check failed
      // This prevents crashes on Android when permission is revoked
      if (isMounted.current) {
        setPermissionStatus(null);
      }
      return null;
    }
  }, []);

  // Sync preference to server when permission is granted
  const syncPreferenceToServer = useCallback(
    async (value: boolean) => {
      try {
        const loggedIn = await getLoginStatus();
        if (!loggedIn) {
          return;
        }

        if (isMounted.current) {
          setIsSyncing(true);
        }
        await setNotificationPreference(value);
        await syncNotificationPreference(value);
      } catch (error) {
      } finally {
        if (isMounted.current) {
          setIsSyncing(false);
        }
      }
    },
    [],
  );

  // Request permission initially on screen open
  const requestInitialPermission = useCallback(async () => {
    try {
      const status = await requestNotificationPermission();
      if (isMounted.current) {
        setPermissionStatus(status);
      }
      const granted = isPermissionGranted(status);

      if (granted) {
        await syncPreferenceToServer(true);
      }
      return status;
    } catch (error) {
      return null;
    }
  }, [syncPreferenceToServer]);

  const loadState = useCallback(async () => {
    if (isMounted.current) {
      setIsLoading(true);
      setErrorMessage(null);
    }
    try {
      // Check permission status on load
      const status = await refreshPermissionStatus();

      // On initial load, if permission is not granted and not blocked, request it (shows popup)
      if (!hasRequestedInitialPermission.current) {
        hasRequestedInitialPermission.current = true;

        if (!isPermissionGranted(status) && !isPermissionBlocked(status)) {
          // Request permission which will show the popup (iOS and Android)
          await requestInitialPermission();
          // Exit early as requestInitialPermission will handle the state
          if (isMounted.current) {
            setIsLoading(false);
          }
          return;
        }
      }

      // If permission is granted, sync preference to server
      if (isPermissionGranted(status)) {
        try {
          await syncPreferenceToServer(true);
        } catch (syncError) {
          // Don't show error for sync failures, just log them
        }
      }
    } catch (error) {
      // Don't show error message to user, just set status to null
      if (isMounted.current) {
        setPermissionStatus(null);
      }
    } finally {
      if (isMounted.current) {
        setIsLoading(false);
      }
    }
  }, [refreshPermissionStatus, syncPreferenceToServer, requestInitialPermission]);

  useFocusEffect(
    useCallback(() => {
      loadState();
    }, [loadState]),
  );

  // useFocusEffect(
  //   useCallback(() => {
  //     const handleHardwareBack = () => {
  //       if (navigation.canGoBack()) {
  //         navigation.goBack();
  //         return true;
  //       }
  //       return false;
  //     };

  //     BackHandler.addEventListener('hardwareBackPress', handleHardwareBack);
  //     return () => BackHandler.removeEventListener('hardwareBackPress', handleHardwareBack);
  //   }, [navigation]),
  // );

  // Handle app state changes to refresh permission status when returning from settings
  useEffect(() => {
    const handleAppState = async (nextState: AppStateStatus) => {
      if (nextState === 'active') {
        try {
          // Re-check permission status when app becomes active (user returned from settings)
          const status = await refreshPermissionStatus();
          const systemGranted = isPermissionGranted(status);

          // If permission is now granted, sync preference to server
          if (systemGranted) {
            await syncPreferenceToServer(true);
          }
        } catch (error) {
          // Silently handle errors when checking permission status
          // This prevents crashes when permission is revoked on Android
          // Still update the status to null to reflect that we don't know the current state
          if (isMounted.current) {
            setPermissionStatus(null);
          }
        }
      }
    };

    const subscription = AppState.addEventListener('change', handleAppState);
    return () => subscription.remove();
  }, [refreshPermissionStatus, syncPreferenceToServer]);

  const isSystemGranted = useMemo(() => {
    return isPermissionGranted(permissionStatus);
  }, [permissionStatus]);

  // Toggle value is based on permission status: ON if granted, OFF if not
  const toggleValue = isSystemGranted;

  // Handle toggle switch change
  const handleToggleChange = useCallback(async () => {
    // If permission is not granted and not blocked, request permission (shows popup)
    if (!isSystemGranted && !isPermissionBlocked(permissionStatus)) {
      try {
        const status = await requestNotificationPermission();
        if (isMounted.current) {
          setPermissionStatus(status);
        }
        const granted = isPermissionGranted(status);

        if (granted) {
          await syncPreferenceToServer(true);
        } else if (isPermissionBlocked(status)) {
          // If user blocked it, open settings
          openSettings();
        }
      } catch (error) {
        // On error, open settings as fallback
        openSettings();
      }
    } else {
      // If permission is blocked or already granted, open settings
      openSettings();
    }
  }, [isSystemGranted, permissionStatus, syncPreferenceToServer]);

  const renderLoader = () => <NotificationSettingsSkeleton />;

  const renderContent = () => (
    <View style={styles.content}>
      <View style={styles.card}>
        <View>
          <Text style={styles.cardTitle}>{t('notifications_allow')}</Text>
          {/* {!isSystemGranted && (
            <Text style={styles.systemInfo}>
              {isPermissionBlocked(permissionStatus)
                ? t('notifications_status_blocked') || 'Notifications are blocked'
                : t('notifications_status_system_off') || 'System notifications are off'}
            </Text>
          )} */}
        </View>
        <View style={styles.switchWrapper}>
          <TouchableOpacity
            onPress={handleToggleChange}
            activeOpacity={0.8}
            disabled={isSyncing}
          >
            {isSyncing ? (
              <ActivityIndicator size="small" color={AppColors.blue_013} />
            ) : (
              <Image
                source={
                  toggleValue
                    ? Images.toggleOnIcon
                    : Images.toggleOffIcon
                }
                style={styles.toggleImage}
                resizeMode="contain"
              />
            )}
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.helperText}>
        {t('notifications_helper', {
          defaultValue:
            "You'll still see updates in the app even if notifications are turned off.",
        })}
      </Text>

      {/* Status indicator */}
      {/* {permissionStatus && (
        <View style={styles.statusContainer}>
          <Text style={styles.statusLabel}>{t('notifications_status')}:</Text>
          <Text
            style={[
              styles.statusValue,
              {
                color: isSystemGranted ? '#10B981' : '#EF4444',
              },
            ]}
          >
            {isSystemGranted ? t('notifications_enabled') || 'Enabled' : t('notifications_disabled') || 'Disabled'}
          </Text>
        </View>
      )} */}


    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={[AppColors.blue_002, 'rgba(230,242,255,0.6)', 'rgba(230,242,255,0)']}
        style={styles.topShadow}
      />
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() =>
          navigation.goBack()
        }>
          <Image
            source={Images.backArrowIcon}
            style={styles.backIcon}
          />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>{t('notifications_title')}</Text>
        </View>
      </View>
      {isLoading ? renderLoader() : renderContent()}
    </SafeAreaView>
  );
};

export default NotificationSettingsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.white,
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  topShadow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: ScaleFont(120),
    zIndex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(12),
    paddingHorizontal: ScaleFont(24),
    paddingTop: ScaleFont(16),
    paddingBottom: ScaleFont(12),
    position: 'relative',
    marginTop: ScaleFont(30),
    zIndex: 2,
  },
  toggleImage: {
    width: ScaleFont(50),
    height: ScaleFont(30),
  },
  backIcon: {
    width: ScaleFont(20),
    height: ScaleFont(20),
    resizeMode: 'contain',
  },
  headerTitle: {
    fontSize: ScaleFont(16),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.blue_014,
    position: 'absolute',
    left: 0,
    right: 0,
    textAlign: 'center',
    marginTop:ScaleFont(-10)
  },
  loaderContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: ScaleFont(24),
    paddingTop: ScaleFont(12),
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: ScaleFont(1),
  },
  cardTitle: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.blue_003,
  },
  systemInfo: {
    marginTop: ScaleFont(6),
    fontSize: ScaleFont(13),
    color: AppColors.black_008,
    fontFamily: Fonts.PoppinsRegular,
    maxWidth: ScaleFont(220),
  },
  switchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: ScaleFont(12),
  },
  helperText: {
    fontSize: ScaleFont(12),
    color: AppColors.black_004,
    fontFamily: Fonts.PoppinsRegular,
    width: "70%"
  },
  statusContainer: {
    marginTop: ScaleFont(16),
    paddingHorizontal: ScaleFont(12),
    paddingVertical: ScaleFont(10),
    backgroundColor: AppColors.white_005,
    borderRadius: ScaleFont(8),
  },
  statusLabel: {
    fontSize: ScaleFont(12),
    color: AppColors.black_009,
    fontFamily: Fonts.PoppinsRegular,
  },
  statusValue: {
    marginTop: ScaleFont(4),
    fontSize: ScaleFont(13),
    fontFamily: Fonts.PoppinsMedium,
  },
  errorText: {
    marginTop: ScaleFont(12),
    fontSize: ScaleFont(13),
    color: AppColors.red_004,
    fontFamily: Fonts.PoppinsMedium,
  },
});