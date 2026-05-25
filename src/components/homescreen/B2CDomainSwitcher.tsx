import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { AppColors } from '../../common/Colors';
import type { Country } from '../../common/CountrySelectorModal';
import { Fonts } from '../../common/Fonts';
import { ScaleFont } from '../../common/ScaleFonts';
import {
  B2C_DOMAIN_PROFILES,
  getB2CConfig,
  resetB2CConfigForProfile,
  type B2CDomainProfile,
} from '../../services/b2cConfig';
import { clearB2CTokenStorage } from '../../services/b2cService';
import { storeUserData } from '../../utils/onBoardStorage';

const COUNTRY_BY_CODE: Record<string, Country> = {
  AE: {
    id: 'AE',
    name: 'United Arab Emirates',
    code: 'AE',
    flag: 'https://flagcdn.com/w80/ae.png',
    nationality: 'Emirati',
    residency: 'United Arab Emirates',
    continent: 'Asia',
    popularCities: [],
    acronyms: ['UAE'],
  },
  IN: {
    id: 'IN',
    name: 'India',
    code: 'IN',
    flag: 'https://flagcdn.com/w80/in.png',
    nationality: 'Indian',
    residency: 'India',
    continent: 'Asia',
    popularCities: [],
    acronyms: ['IN'],
  },
};

const profileLabel = (profile: B2CDomainProfile) =>
  profile.domain === 'in.musafir.com' ? 'IN' : 'AE';

const profileCountry = (code: string): Country =>
  COUNTRY_BY_CODE[code] || {
    id: code,
    name: code,
    code,
    flag: `https://flagcdn.com/w80/${code.toLowerCase()}.png`,
    nationality: code,
    residency: code,
    popularCities: [],
    acronyms: [code],
  };

const SWITCHER_TOP = Platform.OS === 'ios' ? ScaleFont(46) : ScaleFont(30);
const SWITCHER_LEFT = ScaleFont(10);
const SWITCHER_WIDTH = ScaleFont(112);
const SWITCHER_HEIGHT = ScaleFont(40);
const DOMAIN_OVERRIDE_STORAGE_KEY = 'b2c.domain.override.v1';

const B2CDomainSwitcher: React.FC = () => {
  const initialDomain = getB2CConfig().domain || B2C_DOMAIN_PROFILES[0]?.domain || '';
  const [currentDomain, setCurrentDomain] = useState(initialDomain);
  const [pendingDomain, setPendingDomain] = useState<string | null>(null);

  const activeProfile = useMemo(
    () =>
      B2C_DOMAIN_PROFILES.find(profile => profile.domain === currentDomain) ||
      B2C_DOMAIN_PROFILES[0],
    [currentDomain],
  );

  if (typeof __DEV__ !== 'undefined' && !__DEV__) {
    return null;
  }

  const applyProfile = useCallback(async (
    profile: B2CDomainProfile,
    persist: boolean,
  ) => {
    if (pendingDomain) {
      return;
    }

    setPendingDomain(profile.domain);
    try {
      if (typeof __DEV__ !== 'undefined' && __DEV__) {
        console.log('[B2C domain switcher] switching profile', {
          domain: profile.domain,
          entityId: profile.entityId,
          nationality: profile.nationality,
          residency: profile.residency,
        });
      }
      resetB2CConfigForProfile(profile);
      if (persist) {
        await AsyncStorage.setItem(DOMAIN_OVERRIDE_STORAGE_KEY, profile.domain);
      }
	      await clearB2CTokenStorage();
	      await storeUserData(
	        profile.nationality ? profileCountry(profile.nationality) : null,
	        profileCountry(profile.residency),
	      );
      setCurrentDomain(profile.domain);
    } finally {
      setPendingDomain(null);
    }
  }, [pendingDomain]);

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(DOMAIN_OVERRIDE_STORAGE_KEY)
      .then(domain => {
        if (cancelled || !domain) return;
        const profile = B2C_DOMAIN_PROFILES.find(item => item.domain === domain);
        if (profile) {
          applyProfile(profile, false);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const selectProfile = (profile: B2CDomainProfile) => {
    applyProfile(profile, true);
  };

  return (
    <View style={styles.root}>
      <View style={styles.segment}>
        {B2C_DOMAIN_PROFILES.map(profile => {
          const selected = profile.domain === activeProfile.domain;
          const pending = pendingDomain === profile.domain;
          return (
            <Pressable
              accessibilityLabel={`Switch B2C entity to ${profileLabel(profile)}`}
              accessibilityRole="button"
              disabled={Boolean(pendingDomain)}
              hitSlop={12}
              key={profile.domain}
              onPress={() => selectProfile(profile)}
              style={({ pressed }) => [
                styles.option,
                selected && styles.optionSelected,
                pressed && styles.optionPressed,
              ]}
            >
              {pending ? (
                <ActivityIndicator size="small" color={AppColors.blue_001} />
              ) : (
                <Text
                  style={[styles.optionText, selected && styles.optionTextSelected]}
                  numberOfLines={1}
                >
                  {profileLabel(profile)}
                </Text>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    top: SWITCHER_TOP,
    left: SWITCHER_LEFT,
    width: SWITCHER_WIDTH,
    zIndex: 9999,
    elevation: 9999,
  },
  segment: {
    minHeight: SWITCHER_HEIGHT,
    padding: ScaleFont(3),
    borderRadius: ScaleFont(9),
    backgroundColor: AppColors.white_040,
    borderWidth: 1,
    borderColor: AppColors.blue_001,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: AppColors.black,
    shadowOpacity: 0.14,
    shadowRadius: ScaleFont(8),
    shadowOffset: { width: 0, height: ScaleFont(3) },
  },
  option: {
    flex: 1,
    minHeight: ScaleFont(32),
    borderRadius: ScaleFont(7),
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionSelected: {
    backgroundColor: AppColors.blue_001,
  },
  optionPressed: {
    backgroundColor: AppColors.blue_002,
  },
  optionText: {
    color: AppColors.blue_003,
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(12),
  },
  optionTextSelected: {
    color: AppColors.white,
  },
});

export default B2CDomainSwitcher;
