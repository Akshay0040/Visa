import React, { useMemo } from 'react';
import { StyleSheet, View, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';

import { ScaleFont } from '../../common/ScaleFonts';
import { AppColors } from '../../common/Colors';
import { SectionHeader } from '../shared';
import { RootStackParamList } from '../../navigations/AppNavigator';
import { trackEvent } from '../../analytics/tracker';
import { EventConstants } from '../../common/EventsConstant';

import { selectVisaModeChips, useHomepageContext } from '../../hooks/useHomepage';

import { VISA_TYPES, VisaTypeConfig, VisaTypeKey } from './visaTypes';
import VisaTypeTile from './VisaTypeTile';

const VISA_MODE_TAB: Record<VisaTypeKey, string> = {
  all: 'ALL',
  visa_free: 'VF',
  on_arrival: 'VOA',
  sticker_visa: 'SV',
  e_visa: 'EV',
};

const WhereCanITravelEasilySection: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { data: homepage } = useHomepageContext();
  const visibleVisaTypes = useMemo(() => {
    const availableModes = new Set(
      selectVisaModeChips(homepage)
        .map(mode => (mode.Code || '').trim().toUpperCase())
        .filter(Boolean),
    );
    const allTile = VISA_TYPES.find(type => type.key === 'all');
    const enabledTiles = VISA_TYPES.filter(type => {
      if (type.key === 'all') return false;
      return availableModes.size === 0 || availableModes.has(VISA_MODE_TAB[type.key]);
    });

    return [allTile, ...enabledTiles].filter(Boolean) as VisaTypeConfig[];
  }, [homepage]);

  const handleVisaTypePress = async (key: VisaTypeKey) => {
    try {
      await trackEvent(EventConstants.VISA_SEARCH_TRAVEL_DATE_SELECT, {
        type: key,
        date: '',
      });
    } catch {
      // analytics best-effort
    }
    navigation.navigate('VisaModeScreen', { initialTab: VISA_MODE_TAB[key] });
  };

  return (
    <View style={styles.container}>
      <SectionHeader
        title={t('where_can_i_travel_easily', {
          defaultValue: 'Where can I travel easily?',
        })}
        style={styles.header}
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {visibleVisaTypes.map(v => (
          <VisaTypeTile
            key={v.key}
            config={v}
            onPress={() => handleVisaTypePress(v.key)}
          />
        ))}
        <VisaTypeTile isMore onPress={() => handleVisaTypePress('all')} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: ScaleFont(30),
    paddingVertical: ScaleFont(16),
    backgroundColor: AppColors.white,
  },
  header: {
    marginBottom: ScaleFont(20),
  },
  row: {
    flexDirection: 'row',
    gap: ScaleFont(12),
    paddingRight: ScaleFont(56),
  },
});

export default WhereCanITravelEasilySection;
