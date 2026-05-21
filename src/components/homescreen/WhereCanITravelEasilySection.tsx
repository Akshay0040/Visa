import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';

import { ScaleFont } from '../../common/ScaleFonts';
import { AppColors } from '../../common/Colors';
import { SectionHeader } from '../shared';
import { RootStackParamList } from '../../navigations/AppNavigator';
import { trackEvent } from '../../analytics/tracker';
import { EventConstants } from '../../common/EventsConstant';

import { VISA_TYPES, VisaTypeConfig, VisaTypeKey } from './visaTypes';
import VisaTypeTile from './VisaTypeTile';
import VisaTypesBottomSheet from './VisaTypesBottomSheet';

const VISA_MODE_TAB: Record<VisaTypeKey, string> = {
  all: 'ALL',
  visa_free: 'VF',
  on_arrival: 'VA',
  sticker_visa: 'SV',
  e_visa: 'EV',
};

const HOME_VISA_TYPES = VISA_TYPES.filter(
  type => type.key !== 'all',
) as VisaTypeConfig[];

const WhereCanITravelEasilySection: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [showVisaTypesSheet, setShowVisaTypesSheet] = useState(false);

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

  const handleSheetSelect = (key: VisaTypeKey) => {
    setShowVisaTypesSheet(false);
    handleVisaTypePress(key);
  };

  return (
    <View style={styles.container}>
      <SectionHeader
        title={t('where_can_i_travel_easily', {
          defaultValue: 'Where can I travel easily?',
        })}
        style={styles.header}
      />

      <View style={styles.row}>
        {HOME_VISA_TYPES.map(v => (
          <VisaTypeTile
            key={v.key}
            config={v}
            onPress={() => handleVisaTypePress(v.key)}
          />
        ))}
        <VisaTypeTile isMore onPress={() => setShowVisaTypesSheet(true)} />
      </View>

      <VisaTypesBottomSheet
        visible={showVisaTypesSheet}
        onClose={() => setShowVisaTypesSheet(false)}
        onSelect={handleSheetSelect}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: ScaleFont(16),
    paddingVertical: ScaleFont(16),
    backgroundColor: AppColors.white,
  },
  header: {
    marginBottom: ScaleFont(20),
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});

export default WhereCanITravelEasilySection;
