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
  I18nManager,
  TouchableWithoutFeedback,
} from 'react-native';
import { Card } from 'react-native-paper';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import TravelDateSelector from './TravelDateSelector';
import ApiService from '../../services/ApiService';
import SearchDestinationModal from "../homescreen/SearchDestinationModal";
import MaterialIcons from '@react-native-vector-icons/material-icons';
import Icon from "react-native-vector-icons/MaterialIcons";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../../navigations/AppNavigator";
import { useTranslation } from 'react-i18next';
import { Images } from '../../assets/images';
import { AppColors } from '../../common/Colors';
import { trackEvent } from '../../analytics/tracker';
import { EventConstants } from '../../common/EventsConstant';
import { mockCountries } from '../../data/mockCountries';
import { mockVisaModes } from '../../data/mockVisaModes';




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
  url?: string;

}

type Props = {
  visible: boolean;
  title?: string;
  destinations: Destination[];
  onClose: () => void;
  onSelect: (destination: Destination) => void;
};



export default function TabSelector() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [active, setActive] = useState<TabKey>('destination');
  const [isCalendarVisible, setIsCalendarVisible] = useState(false);
  const [selectedTravelDate, setSelectedTravelDate] = useState('');
  const [visaModes, setVisaModes] = useState<{ Code: string; Name: string; Description: string; Url: string; }[]>([]);
  const [loading, setLoading] = useState(false);
  const [showDestinationModal, setShowDestinationModal] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState<string>("");
  const [countries, setCountries] = useState<Destination[]>([]);
  const [showVisaModal, setShowVisaModal] = useState(false);
  const { t, i18n } = useTranslation();



  // ✅ Extract countries array safely
  // const countries = countryData?.response || [];

  useEffect(() => {
    const fetchCountries = async () => {
      setLoading(true);
      try {

        const result: any = await ApiService.request("v1/visa/countries/all", "", 'GET');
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
        } else if (__DEV__) {
          console.warn('[DEV] Empty API response, using mock countries');
          setCountries(mockCountries.map(c => ({ ...c, id: c.id, name: c.residency })));
        }
      } catch (error) {
        if (__DEV__) {
          console.warn('[DEV] API unavailable, using mock countries');
          setCountries(mockCountries.map(c => ({ ...c, id: c.id, name: c.residency })));
        }
      } finally {
        setLoading(false);
      }
    };

    fetchCountries();
  }, [i18n.language]); // ✅ Re-fetch when language changes

  useEffect(() => {
    const fetchVisaModes = async () => {
      setLoading(true);

      try {
        const result: any = await ApiService.request("v1/visa/modes", "", 'GET');
        if (result?.response) {
          const formattedVisaModes = result.response.map((item: VisaMode) => ({
            Code: item.code,
            Name: item.name,
            Description: item.description,
            Url: item.url,
          }));
          setVisaModes(formattedVisaModes);
        } else if (__DEV__) {
          console.warn('[DEV] Empty API response, using mock visa modes');
          setVisaModes(mockVisaModes);
        }
      } catch (error) {
        if (__DEV__) {
          console.warn('[DEV] API unavailable, using mock visa modes');
          setVisaModes(mockVisaModes);
        }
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
    setSelectedTravelDate(formatSelectedDate(startDate.toDateString()) + " - " + formatSelectedDate(endDate.toDateString()));
  };




  interface VisaModalProps {
    visible: boolean;
    visas: { Code: string; Name: string; Description: string, Url: string }[];
    onClose: () => void;
  }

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
      <Modal visible={visible} animationType="none" transparent presentationStyle="overFullScreen" onRequestClose={onClose}>
        <TouchableWithoutFeedback onPress={onClose}>
          <View
            style={{
              flex: 1,
              backgroundColor: AppColors.black_066,
              justifyContent: 'flex-end', // bottom sheet
            }}
          >
            <TouchableWithoutFeedback>
              <View
                style={{
                  backgroundColor: AppColors.white,
                  borderTopLeftRadius: 16,
                  borderTopRightRadius: 16,
                  // maxHeight: '80%',
                  paddingTop: 30, // leave space for close button
                  paddingHorizontal: 20,
                  paddingBottom: 20,
                }}
              >
                {/* Floating Close Button */}

                <View style={styles.closeWrapper}>
                  <TouchableOpacity style={styles.closeCircle} onPress={onClose}>
                    <Icon name="close" size={ScaleFont(22)} color={AppColors.black} />
                  </TouchableOpacity>
                </View>

                {/* Visa Chips List */}
                {/* <FlatList
              data={visas}
              keyExtractor={(item) => item.Code}
              numColumns={2} // two items per row
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.visaChip,
                    {
                      margin: 5,
                    },
                  ]}
                >
                  <View style={styles.visaChipLeft}>
                    <Image
                      // source={getVisaIcon(item.Code)}
                      source={{ uri: item.Url }}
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
            /> */}
                <FlatList
                  data={visas}
                  keyExtractor={(item) => item.Code}
                  numColumns={2}
                  columnWrapperStyle={
                    visas.length < 2
                      ? { justifyContent: 'center' } // center single item
                      : { justifyContent: 'flex-start' } // normal spacing for 2+
                  }
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={[
                        styles.visaChip,
                        { margin: 5 },
                      ]}
                      // onPress={() => {
                      //   setShowVisaModal(false);
                      //   navigation.navigate("VisaModeScreen", { initialTab: item.Name });
                      // }}
                      onPress={async () => {
                        const params = {
                          type: item.Name,
                        };
                        await trackEvent(EventConstants.VISA_SEARCH_VISA_MODE_SELECT, params);
                        // Pass the Code from API to match mockVisaData.json code field
                        setShowVisaModal(false);
                        navigation.navigate("VisaModeScreen", { initialTab: item.Code });
                      }}

                    >
                      <View style={styles.visaChipLeft}>
                        <Image
                          source={{ uri: item.Url }}
                          style={styles.visaChipIcon}
                        />
                        <Text style={styles.visaChipText} numberOfLines={2}>
                          {item.Name}
                        </Text>
                        <MaterialIcons style={I18nManager.isRTL && { transform: [{ scaleX: -1 }] }}
                          name="chevron-right" size={18} color={AppColors.blue_004} />
                      </View>
                    </TouchableOpacity>
                  )}
                  contentContainerStyle={{ paddingVertical: 10 }}
                />

              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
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
          title={t('destination')}
          active={active === 'destination'}
          onPress={() => setActive('destination')}
          icon={Images.destinationIcon}
        />
        <TabButton
          title={t('visa_mode')}
          active={active === 'visa'}
          onPress={() => setActive('visa')}
          icon={Images.visaTypeIcon}
        />
        <TabButton
          title={t('travel_date')}
          active={active === 'date'}
          onPress={() => setActive('date')}
          icon={Images.travelDateIcon}
        />
      </View>

      {/* -------- Destination Tab -------- */}
      {active === 'destination' && (
        <>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              setShowDestinationModal(true)
            }}
          >
            <Card style={styles.dateFieldCard}>
              <View style={styles.dateFieldRow}>
                <Text style={styles.dateFieldPlaceholder} numberOfLines={1}>
                  {t('search_by_country_or_city')}
                </Text>
                <Image
                  source={Images.searchIcon}
                  style={styles.searchIcon}
                />
              </View>
            </Card>
          </TouchableOpacity>

          {/* ✅ Integrated with countries.response */}
          <SearchDestinationModal
            visible={showDestinationModal}
            title='Search destination'
            destinations={countries}
            onClose={() => setShowDestinationModal(false)}
            onSelect={(country) => {
              setShowDestinationModal(false);
              navigation.navigate("CountryScreen", { selectedCountry: country });
            }}
            isRequestDestination={false}
          />

        </>
      )}

      {/* -------- Visa Mode Tab -------- */}
      {active === 'visa' && (
        <View style={styles.visaChipsContainer}>
          <Text style={styles.visaChipsHeading}>
            {t('find_destinations_by_how_their_visas_are_issued.')}
          </Text>

          <View style={styles.visaChipsWrap}>
            {(() => {
              if (loading) {
                return <Text>Loading...</Text>;
              }

              if (firstVisas.length === 0 && remainingVisas.length === 0) {
                return (
                  <Text style={styles.noVisaText}>
                    Unable to load results. Please try again.
                  </Text>
                );
              }

              return (
                <>
                  {firstVisas.map((item, index) => (
                    <TouchableOpacity
                      key={index + item.Code}
                      style={styles.visaChip}
                      // onPress={() => navigation.navigate("VisaModeScreen", { initialTab: item.Name.toLowerCase() })}
                      onPress={async() => {
                        const params = {
                          type: item.Name,
                        };
                        await trackEvent(EventConstants.VISA_SEARCH_VISA_MODE_SELECT, params);
                        // Pass the Code from API to match mockVisaData.json code field
                        navigation.navigate("VisaModeScreen", { initialTab: item.Code });
                      }}

                    >
                      <View style={styles.visaChipLeft}>
                        <Image source={{ uri: item.Url }} style={styles.visaChipIcon}
                          resizeMode="contain" />
                        <Text style={styles.visaChipText}>{item.Name}</Text>
                        <MaterialIcons style={I18nManager.isRTL && { transform: [{ scaleX: -1 }] }} name="chevron-right" size={18} color={AppColors.blue_004} />
                      </View>
                    </TouchableOpacity>
                  ))}

                  {remainingVisas.length > 0 && (
                    <TouchableOpacity
                      style={styles.visaChip}
                      onPress={() => setShowVisaModal(true)}
                    >
                      <View style={styles.visaChipLeft}>
                        <Image source={Images.othersIcon} style={styles.visaChipIcon} />
                        <Text style={styles.visaChipText}>{t('others')}</Text>
                        <MaterialIcons style={I18nManager.isRTL && { transform: [{ scaleX: -1 }] }}
                          name="chevron-right" size={18} color={AppColors.blue_004} />
                      </View>
                    </TouchableOpacity>
                  )}

                </>
              );
            })()}
          </View>
        </View>
      )}




      {/* -------- Travel Date Tab -------- */}
      {active === 'date' && (
        <View>
          <TouchableOpacity onPress={() => setIsCalendarVisible(true)}
            activeOpacity={0.9}>
            <Card style={styles.dateFieldCard}>
              <View style={styles.dateFieldRow}>
                <Text style={styles.dateFieldPlaceholder}>
                  {selectedTravelDate
                    ? `${selectedTravelDate}`
                    : t('select_travel_date')}
                </Text>
                <Image
                  source={Images.calendarIcon}
                  style={styles.dateFieldIcon}
                />
              </View>
            </Card>
          </TouchableOpacity>

          <View style={styles.dateOptionsRow}>
            {[
              { id: "instantwith2week", icon: Images.instantIcon, label: t('instant_(within_2_weeks)') },
              { id: "withinmonth", icon: Images.monthIcon, label: t('within_a_month') },
              { id: "morethanmonth", icon: Images.calendarIcon, label: t('more_than_a_month') },
            ].map((item, index) => (
              <TouchableOpacity
                key={index + item.label}
                style={styles.dateChip}
                // onPress={() => handleDateClick(item.label)}
                onPress={async() => {
                  const params = {
                    type: item.id,
                    date: selectedTravelDate,
                  };
                  await trackEvent(EventConstants.VISA_SEARCH_TRAVEL_DATE_SELECT, params);
                  const normalized = item.label.toLowerCase().replace(/\s+/g, '');
                  navigation.navigate("TravelDateScreen", { initialTab: item.id });
                }}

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
        onConfirm={async (date) => {
          const params = {
            type: 'Test',
            date: date,
          };
          await trackEvent(EventConstants.VISA_SEARCH_TRAVEL_DATE_SELECT, params);
          setIsCalendarVisible(false);
          navigation.navigate("TravelDateScreen", {
            selectedDate: date,
            fromDatePicker: true, // ✅ tells TravelDateScreen to show date only & deactivate tabs
          });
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
  noVisaText: {
    fontSize: ScaleFont(12),
    color: AppColors.black_034,
    textAlign: 'center',
    marginTop: 10,
    fontFamily: Fonts.PoppinsMedium,
  },

  closeWrapper: {
    alignItems: "center",
    position: "absolute",
    top: -ScaleFont(40),
    left: ScaleFont(0),
    right: ScaleFont(0),
  },
  closeCircle: {
    backgroundColor: AppColors.white,
    width: ScaleFont(34),
    height: ScaleFont(34),
    borderRadius: ScaleFont(17),
    alignItems: "center",
    justifyContent: "center",
    shadowColor: AppColors.black,
    shadowOffset: { width: ScaleFont(0), height: ScaleFont(3) },
    shadowOpacity: ScaleFont(0.3),
    shadowRadius: ScaleFont(3),
    elevation: ScaleFont(5),
  },
  tabsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: ScaleFont(40),
  },
  tabContainer: {
    alignItems: 'center',
    rowGap: ScaleFont(8),
  },
  tabButton: {
    width: ScaleFont(60),
    height: ScaleFont(60),
    padding: ScaleFont(8),
    borderRadius: ScaleFont(10),
    backgroundColor: AppColors.blue_060,
    borderWidth: 1,
    borderColor: AppColors.blue_007,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabButtonActive: {
    borderColor: AppColors.blue_001,
  },
  tabIcon: {
    width: ScaleFont(56),
    height: ScaleFont(56),
    marginBottom: ScaleFont(4),
  },
  tabTitle: {
    fontSize: ScaleFont(12),
    color: AppColors.blue_004,
    textAlign: 'center',
    fontFamily: Fonts.PoppinsRegular,
  },
  searchCard: {
    marginVertical: ScaleFont(20),
    borderRadius: ScaleFont(14),
    paddingVertical: ScaleFont(12),
    paddingHorizontal: ScaleFont(12),
    backgroundColor: AppColors.white,
    borderWidth: 1,
    borderColor: AppColors.blue_007,
    height: ScaleFont(46),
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
    color: AppColors.black_005,
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsRegular,
    width: "93%",
  },
  searchIcon: {
    width: ScaleFont(14),
    height: ScaleFont(14),
  },
  visaChipsContainer: {
    marginTop: ScaleFont(20),
  },
  visaChipsHeading: {
    textAlign: 'center',
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.blue_004,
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
    backgroundColor: AppColors.white,
    borderRadius: ScaleFont(20),
    paddingVertical: ScaleFont(8),
    paddingHorizontal: ScaleFont(12),
    columnGap: ScaleFont(8),
    borderWidth: 1,
    borderColor: AppColors.blue_007,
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
    color: AppColors.blue_004,
  },
  dateFieldCard: {
    marginTop: ScaleFont(20),
    borderRadius: ScaleFont(14),
    backgroundColor: AppColors.white,
    borderWidth: 1,
    borderColor: AppColors.blue_007,
  },
  dateFieldRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: ScaleFont(12),
    paddingHorizontal: ScaleFont(14),
    minHeight: ScaleFont(40),
  },
  dateFieldPlaceholder: {
    color: AppColors.black_005,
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
    flexWrap: 'wrap',
    justifyContent: 'center', // centers items if 1 row
    marginTop: ScaleFont(14),
    columnGap: ScaleFont(8),
    rowGap: ScaleFont(10),
    margin: ScaleFont(10)
  },
  dateChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.white,
    borderRadius: ScaleFont(20),
    paddingHorizontal: ScaleFont(12),
    paddingVertical: ScaleFont(10),
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: AppColors.blue_007,
  },
  dateChipLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: ScaleFont(2),
    padding: ScaleFont(3)
  },
  dateChipIcon: {
    width: ScaleFont(16),
    height: ScaleFont(16),
    resizeMode: 'contain',
  },
  dateChipText: {
    fontSize: ScaleFont(12),
    color: AppColors.blue_004,
    fontFamily: Fonts.PoppinsRegular,
    includeFontPadding: false,
    textAlignVertical: 'center',
    lineHeight: ScaleFont(16),

  },
});
