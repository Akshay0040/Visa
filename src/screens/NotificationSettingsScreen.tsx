import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  AppStateStatus,
  Image,
  Platform,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  NotificationStatus,
  RESULTS,
  checkNotifications,
  openSettings,
  requestNotifications,
} from 'react-native-permissions';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';

import { RootStackParamList } from '../navigations/AppNavigator';
import { ScaleFont } from '../common/ScaleFonts';
import { Fonts } from '../common/Fonts';
import {
  getNotificationPreference,
  setNotificationPreference,
} from '../utils/notificationPreferences';
import { getLoginStatus } from '../utils/loginStorage';
import { syncNotificationPreference } from '../services/notificationPreferenceService';

type NotificationsNavProp = NativeStackNavigationProp<
  RootStackParamList,
  'Notifications'
>;

const iosOptions: ('alert' | 'sound' | 'badge')[] = ['alert', 'sound', 'badge'];

const NotificationSettingsScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NotificationsNavProp>();

  const [isLoading, setIsLoading] = useState(true);
  const [inAppEnabled, setInAppEnabled] = useState(true);
  const [permissionStatus, setPermissionStatus] =
    useState<NotificationStatus | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const awaitingSystemEnableRef = useRef(false);

  const refreshPermissionStatus = useCallback(async () => {
    try {
      const { status } = await checkNotifications();
      setPermissionStatus(status);
      return status;
    } catch (error) {
      console.warn('Unable to check notification permission', error);
      return null;
    }
  }, []);

  const loadState = useCallback(async () => {
    setIsLoading(true);
    try {
      const storedPreference = await getNotificationPreference();
      setInAppEnabled(storedPreference);
      await refreshPermissionStatus();
    } finally {
      setIsLoading(false);
    }
  }, [refreshPermissionStatus]);

  useFocusEffect(
    useCallback(() => {
      loadState();
    }, [loadState]),
  );

  const persistPreference = useCallback(
    async (value: boolean) => {
      setErrorMessage(null);
      setInAppEnabled(value);
      await setNotificationPreference(value);

      try {
        const loggedIn = await getLoginStatus();
        if (!loggedIn) {
          return;
        }
        setIsSyncing(true);
        await syncNotificationPreference(value);
      } catch (error) {
        setErrorMessage(t('notifications_sync_error'));
      } finally {
        setIsSyncing(false);
      }
    },
    [t],
  );

  useEffect(() => {
    const handleAppState = async (nextState: AppStateStatus) => {
      if (nextState === 'active') {
        const status = await refreshPermissionStatus();
        const systemGranted = status === RESULTS.GRANTED || status === RESULTS.LIMITED;

        if (awaitingSystemEnableRef.current) {
          if (systemGranted) {
            awaitingSystemEnableRef.current = false;
            await persistPreference(true);
          } else {
            setErrorMessage(t('notifications_permission_denied'));
          }
        }
      }
    };

    const subscription = AppState.addEventListener('change', handleAppState);
    return () => subscription.remove();
  }, [refreshPermissionStatus, t, persistPreference]);

  const isSystemGranted = useMemo(() => {
    return (
      permissionStatus === RESULTS.GRANTED || permissionStatus === RESULTS.LIMITED
    );
  }, [permissionStatus]);

  const toggleValue = isSystemGranted ? inAppEnabled : false;

  const requestSystemPermission = useCallback(async () => {
    try {
      const options = Platform.OS === 'ios' ? iosOptions : [];
      const { status } = await requestNotifications(options);
      setPermissionStatus(status);
      const granted = status === RESULTS.GRANTED || status === RESULTS.LIMITED;

      if (granted) {
        await persistPreference(true);
      } else if (status === RESULTS.BLOCKED) {
        awaitingSystemEnableRef.current = true;
        openSettings();
      } else {
        setErrorMessage(t('notifications_permission_denied'));
      }
    } catch (error) {
      console.warn('Unable to request notification permission', error);
      setErrorMessage(t('notifications_permission_denied'));
    }
  }, [persistPreference, t]);

  const handleToggleChange = useCallback(() => {
    if (!isSystemGranted) {
      if (permissionStatus === RESULTS.BLOCKED) {
        awaitingSystemEnableRef.current = true;
        openSettings();
        return;
      }
      requestSystemPermission();
      return;
    }

    persistPreference(!inAppEnabled);
  }, [
    inAppEnabled,
    isSystemGranted,
    permissionStatus,
    persistPreference,
    requestSystemPermission,
  ]);

  const renderLoader = () => (
    <View style={styles.loaderContainer}>
      <ActivityIndicator size="large" color="#1C6DD0" />
    </View>
  );

  const renderContent = () => (
    <View style={styles.content}>
      <Text style={styles.description}>{t('notifications_description')}</Text>

      <View style={styles.card}>
        <View>
          <Text style={styles.cardTitle}>{t('notifications_allow')}</Text>
          {!isSystemGranted && (
            <Text style={styles.systemInfo}>
              {t('notifications_status_system_off')}
            </Text>
          )}
        </View>
        <View style={styles.switchWrapper}>
          {isSyncing && <ActivityIndicator size="small" color="#1C6DD0" />}
          <Switch
            value={toggleValue}
            onValueChange={handleToggleChange}
            trackColor={{ false: '#CBD5E1', true: '#B3D4FF' }}
            thumbColor={toggleValue ? '#1C6DD0' : '#f4f3f4'}
          />
        </View>
      </View>

      <Text style={styles.helperText}>{t('notifications_helper')}</Text>
      {errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backHitSlop}>
          <Image
            source={require('../assets/back_arrow.png')}
            style={styles.backIcon}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('notifications_title')}</Text>
      </View>

      {isLoading ? renderLoader() : renderContent()}
    </SafeAreaView>
  );
};

export default NotificationSettingsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(12),
    paddingHorizontal: ScaleFont(24),
    paddingTop: ScaleFont(16),
    paddingBottom: ScaleFont(12),
  },
  backHitSlop: {
    padding: ScaleFont(4),
  },
  backIcon: {
    width: ScaleFont(20),
    height: ScaleFont(20),
    resizeMode: 'contain',
  },
  headerTitle: {
    fontSize: ScaleFont(20),
    fontFamily: Fonts.PoppinsSemiBold,
    color: '#002855',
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
  description: {
    fontSize: ScaleFont(15),
    color: '#475467',
    fontFamily: Fonts.PoppinsRegular,
    marginBottom: ScaleFont(20),
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: ScaleFont(20),
    paddingHorizontal: ScaleFont(20),
    borderRadius: ScaleFont(16),
    backgroundColor: '#F5F8FF',
    marginBottom: ScaleFont(16),
  },
  cardTitle: {
    fontSize: ScaleFont(17),
    fontFamily: Fonts.PoppinsSemiBold,
    color: '#0F172A',
  },
  systemInfo: {
    marginTop: ScaleFont(6),
    fontSize: ScaleFont(13),
    color: '#64748B',
    fontFamily: Fonts.PoppinsRegular,
    maxWidth: ScaleFont(220),
  },
  switchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(12),
  },
  helperText: {
    fontSize: ScaleFont(13),
    color: '#94A3B8',
    fontFamily: Fonts.PoppinsRegular,
    lineHeight: ScaleFont(18),
  },
  errorText: {
    marginTop: ScaleFont(12),
    fontSize: ScaleFont(13),
    color: '#DC2626',
    fontFamily: Fonts.PoppinsMedium,
  },
  backButton: {
    padding: ScaleFont(8),
  },
});

