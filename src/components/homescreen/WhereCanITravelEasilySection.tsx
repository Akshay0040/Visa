import React, { useState } from 'react';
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

import { VISA_TYPES, VisaTypeKey } from './visaTypes';
import VisaTypeTile from './VisaTypeTile';
import VisaTypesBottomSheet from './VisaTypesBottomSheet';

const VISA_MODE_TAB: Record<VisaTypeKey, string> = {
  visa_free: 'VF',
  on_arrival: 'VOA',
  sticker_visa: 'STKR',
  e_visa: 'EVIS',
};

const WhereCanITravelEasilySection: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [sheetVisible, setSheetVisible] = useState(false);

  const handleVisaTypePress = async (key: VisaTypeKey) => {
    try {
      await trackEvent(EventConstants.VISA_SEARCH_TRAVEL_DATE_SELECT, {
        type: key,
        date: '',
      });
    } catch {
      // analytics best-effort
    }
    setSheetVisible(false);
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
        {VISA_TYPES.map(v => (
          <VisaTypeTile
            key={v.key}
            config={v}
            onPress={() => handleVisaTypePress(v.key)}
          />
        ))}
        <VisaTypeTile isMore onPress={() => setSheetVisible(true)} />
      </ScrollView>

      <VisaTypesBottomSheet
        visible={sheetVisible}
        onClose={() => setSheetVisible(false)}
        onSelect={handleVisaTypePress}
      />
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
