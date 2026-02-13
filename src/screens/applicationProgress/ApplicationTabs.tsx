import React from 'react';
import { Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Images } from '../../assets/images';
import type { TabApplicationStatus } from './types';
import { styles } from './styles';

export enum TabStatus {
  ACTION_REQUIRED = 'action required',
  IN_PROGRESS = 'in progress',
  COMPLETED = 'completed',
  REJECTED = 'rejected',
}

export enum BannerVariant {
  PROCESSING = 'processing',
  SUCCESS = 'success',
  ACTION_REQUIRED = 'action_required',
  REJECTED = 'rejected',
}

export function ApplicationTabs({
  label,
  tabs,
  tabStatuses,
  activeIndex,
  onChange,
}: {
  label: string;
  tabs: string[];
  tabStatuses?: TabApplicationStatus[];
  activeIndex: number;
  onChange: (idx: number) => void;
}) {
  return (
    <View style={styles.tabsSection}>
      <Text style={styles.tabsSectionLabel}>{label}</Text>
      <View style={styles.tabsRow}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.tabsInnerRow}>
            {tabs.map((t, idx) => {
              const isActive = idx === activeIndex;
              const isActionRequired =
                tabStatuses != null && tabStatuses[idx] === TabStatus.ACTION_REQUIRED;
              return (
                <TouchableOpacity
                  key={`${t}-${idx}`}
                  activeOpacity={0.8}
                  onPress={() => onChange(idx)}
                  style={styles.tab}
                >
                  <View style={styles.tabContentRow}>
                    <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                      {t}
                    </Text>
                    {isActionRequired && (
                      <Image
                        source={Images.actionRequiredIcon}
                        style={styles.tabActionRequiredIcon}
                      />
                    )}
                  </View>
                  {isActive && <View style={styles.tabUnderline} />}
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>
      </View>
    </View>
  );
}
