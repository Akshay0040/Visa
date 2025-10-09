import React, { useEffect, useState } from 'react';
import {
  Image,
  ImageSourcePropType,
  StyleSheet,
  Text,
  TextInput,
  View,
  TouchableOpacity,
} from 'react-native';
import { Card } from 'react-native-paper';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import TravelDateSelector from './TravelDateSelector';
import ApiService from '../../services/ApiService';

type TabKey = 'destination' | 'visa' | 'date';

export default function TabSelector() {
  const [active, setActive] = useState<TabKey>('destination');
  const [isCalendarVisible, setIsCalendarVisible] = useState(false);
  const [selectedTravelDate, setSelectedTravelDate] = useState('');
  const [visaModes, setVisaModes] = useState<{ Code: string; Name: string; Description: string; }[]>([]);
  const [loading, setLoading] = useState(false);


  useEffect(() => {
    const fetchVisaModes = async () => {
      setLoading(true);

      const payload = {
        language: 'en-US',
      };

      try {
        const result: any = await ApiService.request("endurl", payload, 'GET');
        if (result?.response?.VisaModes) {
          setVisaModes(result.response.VisaModes);
        }
      } catch (error) {
        console.log('Error fetching VisaModes:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchVisaModes();
  }, []);




  return (
    <View style={styles.container}>
      <View style={styles.tabsRow}>
        <TabButton
          title="Destination"
          active={active === 'destination'}
          onPress={() => setActive('destination')}
          icon={require('../../assets/destination.png')}
        />
        <TabButton
          title="Visa mode"
          active={active === 'visa'}
          onPress={() => setActive('visa')}
          icon={require('../../assets/visaType.png')}
        />
        <TabButton
          title="Travel date"
          active={active === 'date'}
          onPress={() => setActive('date')}
          icon={require('../../assets/travelDate.png')}
        />
      </View>

      {active === 'destination' && (
        <Card style={styles.searchCard}>
          <View style={styles.searchRow}>
            <TextInput
              placeholder="Search for country"
              placeholderTextColor="#3F6B96"
              style={styles.searchInput}
            />
            <TouchableOpacity onPress={() => { }}>
              <Image
                source={require('../../assets/search.png')}
                style={styles.searchIcon}
              />
            </TouchableOpacity>
          </View>
        </Card>
      )}

      {active === 'visa' && (
        <View style={styles.visaChipsContainer}>
          <Text style={styles.visaChipsHeading}>
            Find destinations by how their visas are issued.
          </Text>
          <View style={styles.visaChipsWrap}>
            {[
              { icon: require('../../assets/evisa.png'), label: 'e-Visa' },
              { icon: require('../../assets/voa.png'), label: 'Visa on Arrival' },
              { icon: require('../../assets/sticker.png'), label: 'Sticker Visa' },
              { icon: require('../../assets/others.png'), label: 'Others' },
            ].map((item, index) => (
              <TouchableOpacity
                key={index}
                style={styles.visaChip}
                onPress={() => { }}
              >
                <View style={styles.visaChipLeft}>
                  <Image source={item.icon} style={styles.visaChipIcon} />
                  <Text style={styles.visaChipText}>{item.label}</Text>
                </View>
                <Ionicons name="chevron-forward" size={12} color="#003669" />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}
      {/* {active === 'visa' && (
        <View style={styles.visaChipsContainer}>
          <Text style={styles.visaChipsHeading}>
            Find destinations by how their visas are issued.
          </Text>
          <View style={styles.visaChipsWrap}>
            {loading ? (
              <Text>Loading...</Text>
            ) : (
              visaModes.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.visaChip}
                  onPress={() => { console.log(item); }}
                >
                  <View style={styles.visaChipLeft}>
                    <Image
                      source={
                        item.Code === 'EVIS'
                          ? require('../assets/evisa.png')
                          : item.Code === 'ETA'
                            ? require('../assets/voa.png')
                            : require('../assets/others.png')
                      }
                      style={styles.visaChipIcon}
                    />
                    <Text style={styles.visaChipText}>{item.Name}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={12} color="#003669" />
                </TouchableOpacity>
              ))
            )}
          </View>
        </View>
      )} */}


      {active === 'date' && (
        <View>
          <TouchableOpacity onPress={() => setIsCalendarVisible(true)}>
            <Card style={styles.dateFieldCard}>
              <View style={styles.dateFieldRow}>
                <Text style={styles.dateFieldPlaceholder}>
                  {selectedTravelDate
                    ? `Selected: ${selectedTravelDate}`
                    : 'Select travel date or range below'}
                </Text>
                <Image
                  source={require('../../assets/calendar.png')}
                  style={styles.dateFieldIcon}
                />
              </View>
            </Card>
          </TouchableOpacity>


          <View style={styles.dateOptionsRow}>
            {[
              { icon: require('../../assets/instant.png'), label: 'Right away' },
              { icon: require('../../assets/week.png'), label: 'Next few days' },
              { icon: require('../../assets/month.png'), label: 'This month' },
            ].map((item, index) => (
              <TouchableOpacity
                key={index}
                style={styles.dateChip}
                onPress={() => { }}
              >
                <View style={styles.dateChipLeft}>
                  <Image source={item.icon} style={styles.dateChipIcon} />
                  <Text style={styles.dateChipText}>{item.label}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      <TravelDateSelector
        isVisible={isCalendarVisible}
        onClose={() => setIsCalendarVisible(false)}
        onConfirm={(date) => {
          setSelectedTravelDate(date);
          setIsCalendarVisible(false);
        }}
      />
    </View>
  );
}

// ---------------- TabButton Component ----------------
interface TabButtonProps {
  title: string;
  icon: ImageSourcePropType;
  active: boolean;
  onPress: () => void;
}

const TabButton: React.FC<TabButtonProps> = ({
  title,
  icon,
  active,
  onPress,
}) => {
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
};

// ---------------- Styles ----------------
const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: ScaleFont(16),
    marginTop: ScaleFont(30),
  },
  tabsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  tabContainer: {
    flex: 1,
    alignItems: 'center',
    rowGap: ScaleFont(8),
  },
  tabButton: {
    width: ScaleFont(60),
    height: ScaleFont(60),
    padding: ScaleFont(8),
    borderRadius: ScaleFont(10),
    backgroundColor: '#DDE9FF',
    borderWidth: ScaleFont(1),
    borderColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabButtonActive: {
    borderColor: '#0087FA',
  },
  tabIcon: {
    width: ScaleFont(56),
    height: ScaleFont(56),
    marginBottom: ScaleFont(4),
  },
  tabTitle: {
    fontSize: ScaleFont(12),
    color: '#003669',
    textAlign: 'center',
    fontFamily: Fonts.PoppinsRegular,
  },
  searchCard: {
    marginVertical: ScaleFont(20),
    borderRadius: ScaleFont(14),
    paddingVertical: ScaleFont(6),
    paddingHorizontal: ScaleFont(10),
    backgroundColor: '#fff',
    borderWidth: ScaleFont(1),
    borderColor: '#F2F2F8',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    height: ScaleFont(40),
    color: '#3F6B96',
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsRegular,
    paddingVertical: 0,
    includeFontPadding: false,
  },
  searchIcon: {
    width: ScaleFont(16),
    height: ScaleFont(16),
  },
  visaChipsContainer: {
    marginTop: ScaleFont(20),
  },
  visaChipsHeading: {
    textAlign: 'center',
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: '#003669',
  },
  visaChipsWrap: {
    marginTop: ScaleFont(15),
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: ScaleFont(12),
  },
  visaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
    borderRadius: ScaleFont(10),
    paddingVertical: ScaleFont(8),
    paddingHorizontal: ScaleFont(14),
    columnGap: ScaleFont(12),
    borderWidth: ScaleFont(1),
    borderColor: '#F2F2F8',
  },
  visaChipLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: ScaleFont(5),
  },
  visaChipIcon: {
    width: ScaleFont(16),
    height: ScaleFont(16),
  },
  visaChipText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: '#003669',
  },
  dateFieldCard: {
    marginTop: ScaleFont(20),
    borderRadius: ScaleFont(14),
    backgroundColor: '#fff',
    borderWidth: ScaleFont(1),
    borderColor: '#F2F2F8',
  },
  dateFieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: ScaleFont(12),
    paddingHorizontal: ScaleFont(14),
    minHeight: ScaleFont(40),
  },
  dateFieldPlaceholder: {
    color: '#B5B5B5',
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsRegular,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  dateFieldIcon: {
    width: ScaleFont(20),
    height: ScaleFont(20),
  },
  dateOptionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: ScaleFont(14),
    columnGap: ScaleFont(8),
  },
  dateChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: ScaleFont(10),
    paddingHorizontal: ScaleFont(4),
    paddingVertical: ScaleFont(10),
    alignSelf: 'flex-start',
    borderWidth: ScaleFont(1),
    borderColor: '#F2F2F8',
  },
  dateChipLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: ScaleFont(2),
  },
  dateChipIcon: {
    width: ScaleFont(16),
    height: ScaleFont(16),
    resizeMode: 'contain',
  },
  dateChipText: {
    fontSize: ScaleFont(12),
    color: '#003669',
    fontFamily: Fonts.PoppinsRegular,
    includeFontPadding: false,
    textAlignVertical: 'center',
    lineHeight: ScaleFont(16),
  },
});
