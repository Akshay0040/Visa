import React, { useEffect, useRef } from 'react';
import {
  Image,
  NativeSyntheticEvent,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Images } from '../../assets/images';
import type { TabApplicationStatus } from './types';
import { styles } from './styles';

const SCROLL_TO_TAB_PADDING = 24;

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
  const scrollViewRef = useRef<ScrollView>(null);
  const tabLayoutsRef = useRef<Record<number, { x: number; width: number }>>({});

  const scrollToActiveTab = (index: number) => {
    const layout = tabLayoutsRef.current[index];
    if (!layout || !scrollViewRef.current) return;
    const x = Math.max(0, layout.x - SCROLL_TO_TAB_PADDING);
    scrollViewRef.current.scrollTo({ x, animated: true });
  };

  useEffect(() => {
    scrollToActiveTab(activeIndex);
  }, [activeIndex]);

  const handleTabLayout = (idx: number, e: NativeSyntheticEvent<{ layout: { x: number; width: number } }>) => {
    const { x, width } = e.nativeEvent.layout;
    tabLayoutsRef.current[idx] = { x, width };
    if (idx === activeIndex) {
      scrollToActiveTab(activeIndex);
    }
  };

  return (
    <View style={styles.tabsSection}>
      <Text style={styles.tabsSectionLabel}>{label}</Text>
      <View style={styles.tabsRow}>
        <ScrollView
          ref={scrollViewRef}
          horizontal
          showsHorizontalScrollIndicator={false}
        >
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
                  onLayout={(e) => handleTabLayout(idx, e)}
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
