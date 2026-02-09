import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { ScaleFont } from '../../common/ScaleFonts';
import type { InsuranceOption } from './types';
import { styles } from './styles';
import { t } from 'i18next';

export function SelectInsuranceModal({
  visible,
  onClose,
  options = [
    { id: 'opt-1', title: 'Insurance type', price: '₹1200 per person', recommended: false, defaultSelected: false },
    { id: 'opt-2', title: 'Insurance type', price: '₹1200 per person', recommended: true, defaultSelected: true },
    { id: 'opt-3', title: 'Insurance type', price: '₹1200 per person', recommended: false, defaultSelected: false },
    { id: 'opt-4', title: 'Insurance type', price: '₹1200 per person', recommended: false, defaultSelected: false },
    { id: 'opt-5', title: 'Insurance type', price: '₹1200 per person', recommended: false, defaultSelected: false },
  ],
  selectedId: controlledSelectedId,
  defaultSelectedId,
  onSelect,
  onContinue,
}: {
  visible: boolean;
  onClose: () => void;
  options?: InsuranceOption[];
  selectedId?: string | null;
  defaultSelectedId?: string | null;
  onSelect?: (id: string) => void;
  onContinue?: () => void;
}) {
  const defaultId =
    defaultSelectedId ??
    options.find(o => o.defaultSelected)?.id ??
    null;
  const [internalSelectedId, setInternalSelectedId] = React.useState<string | null>(defaultId);
  const selectedId = controlledSelectedId !== undefined ? controlledSelectedId : internalSelectedId;

  const prevVisibleRef = React.useRef(false);
  React.useEffect(() => {
    const justOpened = visible && !prevVisibleRef.current;
    prevVisibleRef.current = visible;
    if (justOpened && controlledSelectedId === undefined) {
      const next = defaultSelectedId ?? options.find(o => o.defaultSelected)?.id ?? null;
      setInternalSelectedId(next);
    }
  }, [visible, defaultSelectedId, controlledSelectedId, options]);

  const handleSelect = (id: string) => {
    if (controlledSelectedId === undefined) setInternalSelectedId(id);
    onSelect?.(id);
  };

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onClose}>
      <View style={styles.modalRoot}>
        <Pressable style={styles.modalBackdrop} onPress={onClose} />
        <View style={styles.insuranceModalStack}>
          <View style={styles.modalCloseCircle}>
            <TouchableOpacity activeOpacity={0.8} onPress={onClose} style={styles.modalCloseButton}>
              <Icon name="close" size={ScaleFont(16)} color="#00366B" />
            </TouchableOpacity>
          </View>
          <View style={styles.insuranceSheet}>
            <View style={styles.insuranceContent}>
              <Text style={styles.insuranceTitle}>{t('select_insurance')}</Text>
              <View style={styles.insuranceBanner}>
                <Text style={styles.insuranceBannerText}>
                  {t('insurance_helps_manage_risk_cover_unexpected_costs_keep_you_secure')}
                </Text>
              </View>
              <ScrollView>
                {options.map(opt => {
                  const isSelected = selectedId === opt.id;
                  return (
                    <TouchableOpacity
                      key={opt.id}
                      activeOpacity={0.8}
                      onPress={() => handleSelect(opt.id)}
                      style={styles.insuranceOptionCard}
                    >
                      <View style={styles.insuranceOptionLeft}>
                        <View style={styles.insuranceOptionTitleRow}>
                          <Text style={styles.insuranceOptionTitle}>{opt.title}</Text>
                          <View style={styles.insuranceInfoIconWrap}>
                            <Icon name="info-outline" size={ScaleFont(14)} color="#54595E" />
                          </View>
                          {opt.recommended && (
                            <View style={styles.insuranceRecommendedBadge}>
                              <Text style={styles.insuranceRecommendedBadgeText}>{t('recommended')}</Text>
                            </View>
                          )}
                        </View>
                        <Text style={styles.insuranceOptionPrice}>{opt.price}</Text>
                      </View>
                      <View style={[styles.insuranceRadioOuter, isSelected && styles.insuranceRadioOuterSelected]}>
                        {isSelected && <View style={styles.insuranceRadioInner} />}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
            <View style={styles.insuranceSectionDivider} />
            <View style={styles.insurancePopularityBar}>
              <Text style={styles.insurancePopularityText}>{t('bought_by_number_people_in_the_last_month', { number: '9,38,175+' })}</Text>
            </View>
            <View style={styles.insuranceFooter}>
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => selectedId != null && (onContinue?.() ?? onClose())}
                style={selectedId != null ? styles.insuranceContinueButton : styles.insuranceContinueButtonDisabled}
                disabled={selectedId == null}
              >
                <Text
                  style={
                    selectedId != null
                      ? styles.primaryButtonText
                      : styles.insuranceContinueButtonTextDisabled
                  }
                >
                  {t('continue')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}
