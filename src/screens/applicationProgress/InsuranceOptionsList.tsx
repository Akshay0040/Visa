import React from 'react';
import { ScrollView, Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { ScaleFont } from '../../common/ScaleFonts';
import { styles as modalStyles } from './styles';
import type { InsuranceOption } from './types';
import { t } from 'i18next';
import { InsuranceInfoModal } from './InsuranceInfoModal';

type Variant = 'modal' | 'screen';

export function InsuranceOptionsList({
  options,
  selectedId,
  onSelect,
  variant = 'modal',
}: {
  options: InsuranceOption[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  variant?: Variant;
}) {
  const s = variant === 'modal' ? modalStyles : screenStyles;
  const [infoVisible, setInfoVisible] = React.useState(false);

  return (
    <>
      <ScrollView showsVerticalScrollIndicator={false}>
        {options.map(opt => {
          const isSelected = selectedId === opt.id;
          return (
            <TouchableOpacity
              key={opt.id}
              activeOpacity={0.8}
              onPress={() => onSelect(opt.id)}
              style={s.insuranceOptionCard}
            >
              <View style={s.insuranceOptionLeft}>
                <View style={s.insuranceOptionTitleRow}>
                  <Text style={s.insuranceOptionTitle}>{opt.title}</Text>

                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => setInfoVisible(true)}
                    hitSlop={{ top: 10, right: 10, bottom: 10, left: 10 }}
                    style={s.insuranceInfoIconWrap}
                  >
                    <Icon
                      name="info-outline"
                      size={ScaleFont(14)}
                      color={variant === 'modal' ? '#54595E' : '#00366B'}
                    />
                  </TouchableOpacity>

                  {opt.recommended && (
                    <View style={s.insuranceRecommendedBadge}>
                      <Text style={s.insuranceRecommendedBadgeText}>
                        {t('recommended')}
                      </Text>
                    </View>
                  )}
                </View>
                <Text style={s.insuranceOptionPrice}>{opt.price}</Text>
              </View>

              <View
                style={[
                  s.insuranceRadioOuter,
                  isSelected && s.insuranceRadioOuterSelected,
                ]}
              >
                {isSelected && <View style={s.insuranceRadioInner} />}
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <InsuranceInfoModal
        visible={infoVisible}
        onClose={() => setInfoVisible(false)}
      />
    </>
  );
}

const screenStyles = StyleSheet.create({
  insuranceOptionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(0,0,0,0.02)',
    borderRadius: ScaleFont(10),
    borderWidth: 1,
    borderColor: '#F2F2F8',
    paddingHorizontal: ScaleFont(20),
    paddingVertical: ScaleFont(14),
    marginBottom: ScaleFont(12),
    minHeight: ScaleFont(71),
  },
  insuranceOptionLeft: { flex: 1, gap: ScaleFont(4) },
  insuranceOptionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: ScaleFont(6),
  },
  insuranceOptionTitle: {
    fontFamily: modalStyles.insuranceOptionTitle.fontFamily,
    fontSize: ScaleFont(14),
    color: '#00366B',
  },
  insuranceInfoIconWrap: {
    width: ScaleFont(14),
    height: ScaleFont(14),
    alignItems: 'center',
    justifyContent: 'center',
  },
  insuranceRecommendedBadge: {
    backgroundColor: '#B0D8FF',
    borderRadius: ScaleFont(50),
    paddingHorizontal: ScaleFont(10),
    paddingVertical: ScaleFont(4),
    marginLeft: ScaleFont(4),
  },
  insuranceRecommendedBadgeText: {
    fontFamily: modalStyles.insuranceRecommendedBadgeText.fontFamily,
    fontSize: ScaleFont(10),
    color: '#0087FA',
  },
  insuranceOptionPrice: {
    fontFamily: modalStyles.insuranceOptionPrice.fontFamily,
    fontSize: ScaleFont(12),
    color: '#707478',
  },
  insuranceRadioOuter: {
    width: ScaleFont(20),
    height: ScaleFont(20),
    borderRadius: ScaleFont(10),
    borderWidth: 2,
    borderColor: '#D1D1D6',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: ScaleFont(12),
  },
  insuranceRadioOuterSelected: {
    borderColor: '#0087FA',
  },
  insuranceRadioInner: {
    width: ScaleFont(12),
    height: ScaleFont(12),
    borderRadius: ScaleFont(6),
    backgroundColor: '#0087FA',
  },
});

