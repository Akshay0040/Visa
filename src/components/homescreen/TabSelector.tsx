import React, { useEffect, useState } from 'react';
import {
  Image,
  ImageSourcePropType,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  FlatList,
  Modal,
} from 'react-native';
import { Card } from 'react-native-paper';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import TravelDateSelector from './TravelDateSelector';
import ApiService from '../../services/ApiService';
import SearchDestinationModal from "../homescreen/SearchDestinationModal";
import MaterialIcons from '@react-native-vector-icons/material-icons';
import Icon from "react-native-vector-icons/MaterialIcons";


type TabKey = 'destination' | 'visa' | 'date';

export type Destination = {
  id: string;
  name: string;
  flag: string;
  code: string;
  currency: string;
  continent: string;
  nationality: string;
  residency: string;
  popularCities: string[]; // <-- This is fine
  acronyms: string[];      // <-- Also fine
};
interface VisaMode {
  code: string;
  name: string;
  description?: string;
}

type Props = {
  visible: boolean;
  title?: string;
  destinations: Destination[];
  onClose: () => void;
  onSelect: (destination: Destination) => void;
};



export default function TabSelector() {
  const [active, setActive] = useState<TabKey>('destination');
  const [isCalendarVisible, setIsCalendarVisible] = useState(false);
  const [selectedTravelDate, setSelectedTravelDate] = useState('');
  const [visaModes, setVisaModes] = useState<{ Code: string; Name: string; Description: string; }[]>([]);
  const [loading, setLoading] = useState(false);
  const [showDestinationModal, setShowDestinationModal] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState<string>("");
  const [countries, setCountries] = useState<Destination[]>([]);
  const [showVisaModal, setShowVisaModal] = useState(false);



  // ✅ Extract countries array safely
  // const countries = countryData?.response || [];

  useEffect(() => {
    const fetchCountries = async () => {
      setLoading(true);
      try {

        const result: any = await ApiService.request("countries/all?language=en-US", "", 'GET');
        if (result?.response && Array.isArray(result.response)) {
          const mappedCountries = result.response.map((item: any) => ({
            id: item.id || item.isoCode || Math.random().toString(), // fallback
            name: item.residency || "",                               // display name
            flag: item.flag || "", // optional CDN path
            code: item.isoCode || "",
            currency: item.currencyCode || "",
            continent: item.continent || "",
            nationality: item.nationality || "",
            residency: item.residency || "",
            popularCities: item.popularCities || [], // if exists
            acronyms: item.acronyms || [],           // if exists
          }));

          setCountries(mappedCountries);
          console.log("Mapped countries:", mappedCountries);
        } else {
          console.warn("No countries found in API response:", result);
        }
      } catch (error) {
        console.log("❌ Error fetching countries:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCountries();
  }, []);

  useEffect(() => {
    const fetchVisaModes = async () => {
      setLoading(true);

      try {
        const result: any = await ApiService.request("visa/visamodes?language=en-US", "", 'GET');
        if (result?.response) {
          const formattedVisaModes = result.response.map((item: VisaMode) => ({
            Code: item.code,   // uppercase key to match your UI
            Name: item.name,
            Description: item.description,
          }));
          setVisaModes(formattedVisaModes);
        }
      } catch (error) {
        console.log('Error fetching VisaModes:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchVisaModes();
  }, []);
  //new Add
  const handleDateClick = (label: any) => {
    const today = new Date();
    let startDate = today;
    let endDate = today;

    switch (label) {
      case 'Right away':
        endDate = new Date(today);
        endDate.setDate(today.getDate() + 1); // today + 1 day
        break;
      case 'Next few days':
        endDate = new Date(today);
        endDate.setDate(today.getDate() + 7); // today + 7 days
        break;
      case 'This month':
        endDate = new Date(today);
        endDate.setDate(today.getDate() + 30); // today + 30 days
        break;
      default:
        break;
    }

    console.log(`${label} → Start: ${startDate.toDateString()}, End: ${endDate.toDateString()}`);
  };

  const getVisaIcon = (code: string) => {
    switch (code) {
      case 'EVIS':
        return require('../../assets/evisa.png');
      case 'ETA':
        return require('../../assets/voa.png');
      default:
        return require('../../assets/others.png');
    }
  };


  interface VisaModalProps {
    visible: boolean;
    visas: { Code: string; Name: string; Description: string }[];
    onClose: () => void;
  }



  const VisaModal1: React.FC<VisaModalProps> = ({ visible, visas, onClose }) => {
    return (
      <Modal visible={visible} animationType="slide" transparent>
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.5)',
            justifyContent: 'flex-end', // ← Align content to bottom
          }}
        >

          <View
            style={{
              backgroundColor: 'white',
              borderTopLeftRadius: 16,
              borderTopRightRadius: 16,
              maxHeight: '80%',
              padding: 20,
            }}
          >
            {/* Visa Chips List */}
            <FlatList
              data={visas}
              keyExtractor={(item) => item.Code}
              numColumns={2} // number of items per row
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.visaChip, { flex: 1, margin: 5 }]} // adjust spacing
                  onPress={() => console.log(item)}
                >
                  <View style={styles.visaChipLeft}>
                    <Image source={getVisaIcon(item.Code)} style={styles.visaChipIcon} />
                    <Text style={styles.visaChipText}>{item.Name}</Text>
                    <MaterialIcons name="chevron-right" size={18} color="#003669" />
                  </View>
                </TouchableOpacity>
              )}
              contentContainerStyle={{ paddingVertical: 10 }}
            />


            {/* Close Button */}
            <TouchableOpacity
              onPress={onClose}
              style={{ marginTop: 15, alignSelf: 'center' }}
            >
              {/* <Text style={{ color: 'blue' }}>Close</Text> */}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };
// Helper function to format date
const formatSelectedDate = (dateString: string) => {
  if (!dateString) return '';
  const date = new Date(dateString);

  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 
                  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const dayOfWeek = weekdays[date.getDay()]; // Thu
  const day = date.getDate().toString().padStart(2, '0'); // 16
  const month = months[date.getMonth()]; // Oct
  const year = date.getFullYear(); // 2025

  return `${dayOfWeek}, ${day} ${month} ${year}`;
};


  const VisaModal: React.FC<VisaModalProps> = ({ visible, visas, onClose }) => {
    return (
      <Modal visible={visible} animationType="slide" transparent>
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.5)',
            justifyContent: 'flex-end', // bottom sheet
          }}
        >
          <View
            style={{
              backgroundColor: 'white',
              borderTopLeftRadius: 16,
              borderTopRightRadius: 16,
              maxHeight: '80%',
              paddingTop: 30, // leave space for close button
              paddingHorizontal: 20,
              paddingBottom: 20,
            }}
          >
            {/* Floating Close Button */}

            <View style={styles.closeWrapper}>
              <TouchableOpacity style={styles.closeCircle} onPress={onClose}>
                <Icon name="close" size={ScaleFont(22)} color="#000" />
              </TouchableOpacity>
            </View>

            {/* Visa Chips List */}
            <FlatList
              data={visas}
              keyExtractor={(item) => item.Code}
              numColumns={2} // two items per row
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.visaChip,
                    {
                      flex: 1,
                      margin: 5,
                      minHeight: 60, // optional for multi-line text
                    },
                  ]}
                  onPress={() => console.log(item)}
                >
                  <View style={styles.visaChipLeft}>
                    <Image
                      source={getVisaIcon(item.Code)}
                      style={styles.visaChipIcon}
                    />
                    <Text style={styles.visaChipText} numberOfLines={2}>
                      {item.Name}
                    </Text>
                    <MaterialIcons name="chevron-right" size={18} color="#003669" />
                  </View>
                </TouchableOpacity>
              )}
              contentContainerStyle={{ paddingVertical: 10 }}
            />
          </View>
        </View>
      </Modal>
    );
  };

  const firstVisas = visaModes.slice(0, 3);           // first 3
  const remainingVisas = visaModes.slice(3);         // remaining for modal


  return (
    <View style={styles.container}>
      {/* -------- Tabs -------- */}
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

      {/* -------- Destination Tab -------- */}
      {active === 'destination' && (
        <>
          <Card style={styles.searchCard}>
            <View style={styles.searchRow}>
              <TouchableOpacity
                style={{ flex: 1, flexDirection: 'row', justifyContent: 'space-between' }}
                onPress={() => setShowDestinationModal(true)}
                activeOpacity={0.8}
              >
                <Text style={styles.searchInput}>
                  {selectedCountry || "Search for country"}
                </Text>
                <Image
                  source={require('../../assets/search.png')}
                  style={styles.searchIcon}
                />
              </TouchableOpacity>

            </View>
          </Card>

          {/* ✅ Integrated with countries.response */}
          <SearchDestinationModal
            visible={showDestinationModal}
            destinations={countries}
            onClose={() => setShowDestinationModal(false)}
            onSelect={(country) => {
              setSelectedCountry(country.name);
              setShowDestinationModal(false);
            }}
          />

        </>
      )}

      {/* -------- Visa Mode Tab -------- */}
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
                  key={index + item.Code}
                  style={styles.visaChip}
                  onPress={() => { console.log(item); }}
                >
                  <View style={styles.visaChipLeft}>
                    <Image
                      source={getVisaIcon(item.Code)}
                      style={styles.visaChipIcon}
                    />

                    <Text style={styles.visaChipText}>{item.Name}</Text>
                    <MaterialIcons name="chevron-right" size={18} color="#003669" />
                  </View>
                </TouchableOpacity>
              ))
            )}
          </View>
        </View>
      )} */}
      {/* -------- Visa Mode Tab -------- */}
      {active === 'visa' && (
        <View style={styles.visaChipsContainer}>
          <Text style={styles.visaChipsHeading}>
            Find destinations by how their visas are issued.
          </Text>
          <View style={styles.visaChipsWrap}>
            {loading ? (
              <Text>Loading...</Text>
            ) : (
              <>
                {firstVisas.map((item, index) => (
                  <TouchableOpacity
                    key={index + item.Code}
                    style={styles.visaChip}
                    onPress={() => console.log(item)}
                  >
                    <View style={styles.visaChipLeft}>
                      <Image
                        source={getVisaIcon(item.Code)}
                        style={styles.visaChipIcon}
                      />
                      <Text style={styles.visaChipText}>{item.Name}</Text>
                      <MaterialIcons name="chevron-right" size={18} color="#003669" />
                    </View>
                  </TouchableOpacity>
                ))}

                {/* Others button */}
                {remainingVisas.length > 0 && (
                  <TouchableOpacity
                    style={styles.visaChip}
                    onPress={() => setShowVisaModal(true)}
                  >
                    <View style={styles.visaChipLeft}>
                      <Text style={styles.visaChipText}>Others</Text>
                      <MaterialIcons name="chevron-right" size={18} color="#003669" />
                    </View>
                  </TouchableOpacity>
                )}
              </>
            )}
          </View>
        </View>
      )}



      {/* -------- Travel Date Tab -------- */}
      {active === 'date' && (
        <View>
          <TouchableOpacity onPress={() => setIsCalendarVisible(true)}>
            <Card style={styles.dateFieldCard}>
              <View style={styles.dateFieldRow}>
                <Text style={styles.dateFieldPlaceholder}>
                  {selectedTravelDate
                    ? `${selectedTravelDate}`
                    : 'Select travel date'}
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
                key={index + item.label}
                style={styles.dateChip}
                onPress={() => handleDateClick(item.label)}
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
          setSelectedTravelDate(formatSelectedDate(date));
          setIsCalendarVisible(false);
        }}
      />
      <VisaModal
        visible={showVisaModal}
        visas={remainingVisas}       // pass all visa types
        onClose={() => setShowVisaModal(false)}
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

const TabButton: React.FC<TabButtonProps> = ({ title, icon, active, onPress }) => {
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
  closeWrapper: {
    alignItems: "center",
    position: "absolute",
    top: -ScaleFont(40),
    left: ScaleFont(0),
    right: ScaleFont(0),
  },
  closeCircle: {
    backgroundColor: "#fff",
    width: ScaleFont(34),
    height: ScaleFont(34),
    borderRadius: ScaleFont(17),
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: ScaleFont(0), height: ScaleFont(3) },
    shadowOpacity: ScaleFont(0.3),
    shadowRadius: ScaleFont(3),
    elevation: ScaleFont(5),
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
    paddingVertical: ScaleFont(12),
    paddingHorizontal: ScaleFont(12),
    backgroundColor: '#fff',
    borderWidth: ScaleFont(1),
    borderColor: '#F2F2F8',
    height: 46,
  },
  arrow: {
    width: ScaleFont(20),
    height: ScaleFont(20),
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchInput: {
    color: '#3F6B96',
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsRegular,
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
    color: '#0a0a0aff',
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
