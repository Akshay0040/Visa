import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { ScaleFont } from '../../../../common/ScaleFonts';
import { Fonts } from '../../../../common/Fonts';
import type { OrdersTabKey } from './types';

export type OrdersTabConfig = {
  key: OrdersTabKey;
  label: string;
};

type Props = {
  tabs: OrdersTabConfig[];
  tabCounts: Partial<Record<OrdersTabKey, number>>;
  selectedTab: OrdersTabKey;
  onSelectTab: (tab: OrdersTabKey) => void;
};

const OrdersTabBar: React.FC<Props> = ({
  tabs,
  tabCounts,
  selectedTab,
  onSelectTab,
}) => {
  return (
    <View style={styles.tabRow}>
      <ScrollView
        horizontal
        bounces={false}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {tabs.map((tab, idx) => {
          const isActive = selectedTab === tab?.key;
          const isLast = idx === tabs?.length - 1;
          const count = tabCounts[tab?.key] ?? 0;
          return (
            <TouchableOpacity
              key={tab?.key}
              activeOpacity={0.85}
              style={[styles.tabButton, !isLast && styles.tabButtonSpacing]}
              onPress={() => onSelectTab(tab?.key)}
            >
              <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                {tab?.label} ({count})
              </Text>
              <View
                style={[
                  styles.tabIndicator,
                  isActive && styles.tabIndicatorActive,
                ]}
              />
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

export default OrdersTabBar;

const styles = StyleSheet.create({
  tabRow: {
    marginBottom: ScaleFont(25),
    borderBottomWidth: 1,
    borderColor: '#EAECF0',
    position: 'relative',
  },
  scrollContent: {
    paddingHorizontal: ScaleFont(28),
  },
  tabButton: {
    paddingVertical: ScaleFont(5),
    alignItems: 'center',
    position: 'relative',
  },
  tabButtonSpacing: {
    marginRight: ScaleFont(20),
  },
  tabText: {
    fontFamily: Fonts.PoppinsRegular,
    color: '#667085',
    fontSize: ScaleFont(14),
  },
  tabTextActive: {
    color: '#0087FA',
  },
  tabIndicator: {
    height: ScaleFont(2),
    backgroundColor: 'transparent',
    position: 'absolute',
    bottom: -StyleSheet.hairlineWidth,
    left: 0,
    right: 0,
    borderRadius: ScaleFont(40),
  },
  tabIndicatorActive: {
    backgroundColor: '#0087FA',
  },
});

