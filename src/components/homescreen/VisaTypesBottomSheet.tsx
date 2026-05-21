import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ScaleFont } from '../../common/ScaleFonts';
import { BottomSheet } from '../shared';
import { VISA_TYPES, VisaTypeKey } from './visaTypes';
import VisaTypeTile from './VisaTypeTile';

export interface VisaTypesBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (key: VisaTypeKey) => void;
}

const VisaTypesBottomSheet: React.FC<VisaTypesBottomSheetProps> = ({
  visible,
  onClose,
  onSelect,
}) => {
  const { t } = useTranslation();

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={t('where_can_i_travel_easily', {
        defaultValue: 'Where can I travel easily?',
      })}
    >
      <View style={styles.grid}>
        {VISA_TYPES.filter(v => v.key !== 'all').map(v => (
          <VisaTypeTile
            key={v.key}
            config={v}
            onPress={() => onSelect(v.key)}
            style={styles.item}
          />
        ))}
      </View>
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: ScaleFont(20),
    paddingVertical: ScaleFont(8),
  },
  item: {
    width: '25%',
  },
});

export default VisaTypesBottomSheet;
