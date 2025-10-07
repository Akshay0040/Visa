import React, { useState } from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TextInput,
  View,
  TouchableOpacity,
} from 'react-native';
import { Card, Button } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialIcons';

type TabKey = 'destination' | 'visa' | 'date';

export default function TabSelector() {
  const [active, setActive] = useState<TabKey>('destination');

  return (
    <View style={styles.container}>
      <View style={styles.tabsRow}>
        <TabButton
          title="Destination"
          active={active === 'destination'}
          onPress={() => setActive('destination')}
          icon={require('../assets/destination.png')}
        />
        <TabButton
          title="Visa type"
          active={active === 'visa'}
          onPress={() => setActive('visa')}
          icon={require('../assets/visaType.png')}
        />
        <TabButton
          title="Travel date"
          active={active === 'date'}
          onPress={() => setActive('date')}
          icon={require('../assets/travelDate.png')}
        />
      </View>

      {active === 'destination' ? (
        <Card style={styles.searchCard}>
          <View style={styles.searchRow}>
            <TextInput
              placeholder="Search for country"
              placeholderTextColor="#3F6B96"
              style={styles.searchInput}
            />
            <TouchableOpacity onPress={() => {}}>
              <Image
                source={require('../assets/search.png')}
                style={styles.searchIcon}
              />
            </TouchableOpacity>
          </View>
        </Card>
      ) : null}

      {active === 'visa' ? (
        <View style={styles.visaChipsWrap}>
          {/* Single-line chips matching the design */}
          <TouchableOpacity style={styles.visaChip} onPress={() => {}}>
            <View style={styles.visaChipLeft}>
              <Image
                source={require('../assets/evisa.png')}
                style={styles.visaChipIcon}
              />
              <Text style={styles.visaChipText}>e-Visa</Text>
            </View>
            <Icon name="chevron-right" size={20} color="#3F6B96" />
            {/* <Image source={require('../assets/icons/arrow_right.png')} style={styles.visaChipArrow} /> */}
          </TouchableOpacity>

          <TouchableOpacity style={styles.visaChip} onPress={() => {}}>
            <View style={styles.visaChipLeft}>
              <Image
                source={require('../assets/voa.png')}
                style={styles.visaChipIcon}
              />
              <Text style={styles.visaChipText}>Visa on Arrival</Text>
            </View>
            <Icon name="chevron-right" size={20} color="#3F6B96" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.visaChip} onPress={() => {}}>
            <View style={styles.visaChipLeft}>
              <Image
                source={require('../assets/sticker.png')}
                style={styles.visaChipIcon}
              />
              <Text style={styles.visaChipText}>Sticker Visa</Text>
            </View>
            <Icon name="chevron-right" size={20} color="#3F6B96" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.visaChip} onPress={() => {}}>
            <View style={styles.visaChipLeft}>
              <Image
                source={require('../assets/others.png')}
                style={styles.visaChipIcon}
              />
              <Text style={styles.visaChipText}>Others</Text>
            </View>
            <Icon name="chevron-right" size={20} color="#3F6B96" />
          </TouchableOpacity>
        </View>
      ) : null}

      {active === 'date' ? (
        <View>
          <Card style={styles.dateFieldCard}>
            <View style={styles.dateFieldRow}>
              <Text style={styles.dateFieldPlaceholder}>
                Select travel date
              </Text>
              <Image
                source={require('../assets/calendar.png')}
                style={styles.dateFieldIcon}
              />
            </View>
          </Card>

          <View style={styles.dateOptionsRow}>
            <TouchableOpacity style={styles.dateChip} onPress={() => {}}>
              <View style={styles.dateChipLeft}>
                <Image
                  source={require('../assets/instant.png')}
                  style={styles.dateChipIcon}
                />
                <Text style={styles.dateChipText}>Instant</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.dateChip} onPress={() => {}}>
              <View style={styles.dateChipLeft}>
                <Image
                  source={require('../assets/week.png')}
                  style={styles.dateChipIcon}
                />
                <Text style={styles.dateChipText}>By next week</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.dateChip} onPress={() => {}}>
              <View style={styles.dateChipLeft}>
                <Image
                  source={require('../assets/month.png')}
                  style={styles.dateChipIcon}
                />
                <Text style={styles.dateChipText}>Within a month</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      ) : null}
    </View>
  );
}
function TabButton({
  title,
  icon,
  active,
  onPress,
}: {
  title: string;
  icon: any;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <View style={styles.tabContainer}>
      <TouchableOpacity
        style={[styles.tabButton, active && styles.tabButtonActive]}
        onPress={onPress}
      >
        <Image source={icon} style={styles.tabIcon} resizeMode="contain" />
      </TouchableOpacity>
      <Text style={styles.tabTitle}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: 16,
    marginTop: 30,
  },
  tabsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  tabContainer: {
    flex: 1,
    alignItems: 'center',
    rowGap: 8,
  },
  tabButton: {
    width: 60,
    height: 60,
    padding: 8,
    borderRadius: 10,
    backgroundColor: '#DDE9FF',
    borderWidth: 1,
    borderColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabButtonActive: {
    borderColor: '#0087FA',
  },
  tabIcon: {
    width: 56,
    height: 56,
    marginBottom: 4,
  },
  tabTitle: {
    fontSize: 12,
    color: '#003669',
    textAlign: 'center',
    fontWeight: 400,
  },
  searchCard: {
    marginTop: 40,
    marginBottom: 26,
    borderRadius: 16,
    paddingVertical: 6,
    paddingHorizontal: 10,
    backgroundColor: '#fff',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center', // vertically center items
  },
  searchInput: {
    flex: 1,
    height: 40,
    color: '#3F6B96',
    fontSize: 14,
    fontWeight: 400,
  },
  searchIcon: {
    width: 20,
    height: 20,
  },
  placeholderBox: {
    marginTop: 12,
    alignItems: 'center',
    paddingVertical: 16,
  },
  placeholderText: {
    color: '#3F6B96',
  },
  // Visa chips
  visaChipsWrap: {
    marginTop: 20,
    flexDirection: 'row', // horizontal row
    flexWrap: 'wrap', // allow multiple rows
    justifyContent: 'center', // space between two chips
    gap: 12, // vertical gap between rows
    marginBottom: 8
  },
  visaChip: {
    // width: '48%', // two chips per row
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  dateChip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  visaChipLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 10,
  },
  dateChipLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 10,
  },
  visaChipIcon: {
    width: 16,
    height: 16,
  },
  dateChipIcon: {
    width: 16,
    height: 16,
  },
  visaChipText: {
    color: '#003669',
    fontSize: 12,
    fontWeight: 400,
  },
  dateChipText: {
    color: '#003669',
    fontSize: 12,
    fontWeight: 400,
  },
  visaChipArrow: {
    width: 16,
    height: 16,
  },
  // Date tab
  dateFieldCard: {
    marginTop: 20,
    borderRadius: 12,
    backgroundColor: '#ffffff',
  },
  dateFieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  dateFieldPlaceholder: {
    color: '#3F6B96',
    fontSize: 14,
    fontWeight: 400,
  },
  dateFieldIcon: {
    width: 20,
    height: 20,
  },
  dateOptionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
    columnGap: 8,
  },
});
