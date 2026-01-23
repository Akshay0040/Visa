import React, { useState, useEffect } from "react";
import { Image, StyleSheet, View, Text, TouchableOpacity, I18nManager, Modal, ActivityIndicator, Pressable, Dimensions } from "react-native";
import { ScaleFont } from "../../common/ScaleFonts";
import { Fonts } from "../../common/Fonts";
import NationalityResidencyModal from "./NationalityResidencyModal";
import { getUserData } from "../../utils/onBoardStorage";
import NavbarSkeleton from "../skeletons/NavbarSkeleton";
import i18n from "../../assets/i18n/i18n";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import RNRestart from 'react-native-restart';
import SearchDestinationModal, { Destination } from "./SearchDestinationModal";
import ApiService from "../../services/ApiService";
import { useTranslation } from "react-i18next";

import { RootStackParamList } from "../../navigations/AppNavigator";

export default function Navbar({ username = "A", loading = false, isScrolled = false }) {
  if (loading) {
    return <NavbarSkeleton />;
  }
  const { t } = useTranslation();
  const [modalVisible, setModalVisible] = useState(false);
  const initial = username.trim().charAt(0).toUpperCase();
  const [residencyFlag, setResidencyFlag] = useState<string>("");
  const [langVisible, setLangVisible] = useState(false);
  const [showDestinationModal, setShowDestinationModal] = useState(false);
  const [countries, setCountries] = useState<Destination[]>([]);
  const [isRestarting, setIsRestarting] = useState(false);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  
  useEffect(() => {
    const loadResidencyFlag = async () => {
      const userData = await getUserData();

      if (userData?.residency?.flag) {
        setResidencyFlag(userData.residency.flag);
      }
    };

    loadResidencyFlag();
  }, []);


  useEffect(() => {
    // Only fetch countries when scrolled (for search functionality)
    if (!isScrolled) return;
    
    const fetchCountries = async () => {
      try {
        const result: any = await ApiService.request("v1/visa/countries/all", "", 'GET');
        if (result?.response && Array.isArray(result.response)) {
          const mappedCountries = result.response.map((item: any) => ({
            id: item.id || item.isoCode || Math.random().toString(),
            name: item.residency || "",
            flag: item.flag || "",
            code: item.isoCode || "",
            currency: item.currencyCode || "",
            continent: item.continent || "",
            nationality: item.nationality || "",
            residency: item.residency || "",
            popularCities: item.popularCities || [],
            acronyms: item.acronyms || [],
          }));
          setCountries(mappedCountries);
        }
      } catch (error) {
      }
    };

    fetchCountries();
  }, [isScrolled]);

  const changeLanguages = async (lng: 'en' | 'ar') => {
    const locale = lng === 'ar' ? 'ar-AE' : 'en-US';

    if (i18n.language !== lng) {
      try {
        // Show loading overlay immediately
        setIsRestarting(true);
        setLangVisible(false);

        // Set flag in AsyncStorage to indicate restart is in progress
        await AsyncStorage.setItem('isRestarting', 'true');

        // Save language to AsyncStorage first
        await AsyncStorage.setItem('appLanguage', lng);
        await AsyncStorage.setItem('apiLanguage', locale);

        // Update RTL settings - MUST be set before restart
        const isRTL = lng === "ar";
        I18nManager.allowRTL(isRTL);
        I18nManager.forceRTL(isRTL);

        // Change i18n language
        await i18n.changeLanguage(lng);

        // Small delay to ensure loading screen is visible
        await new Promise<void>(resolve => setTimeout(() => resolve(), 300));

        // Reload app to apply RTL changes
        RNRestart.restart();
      } catch (error) {
        console.error('Error changing language:', error);
        setIsRestarting(false);
        await AsyncStorage.removeItem('isRestarting');
      }
    } else {
      setLangVisible(false);
    }
  };

  return (
    <>
      <View style={[styles.container, isScrolled && styles.containerScrolled]}>
        <Image
          source={require("../../assets/logo.png")}
          style={styles.logo}
          resizeMode="contain"
        />
        <View style={styles.rightGroup}>
          {/* {isScrolled ? (
            // Search icon and language icon when scrolled
            <>
              
              Globe/Language icon
              <View>
                <TouchableOpacity
                  style={styles.flagContainer}
                  activeOpacity={0.7}
                  onPress={() => setLangVisible(!langVisible)}
                >
                  <Icon name="language" size={ScaleFont(20)} color="#0087FA" />
                </TouchableOpacity>

                {langVisible && (
                  <>
                    <Pressable 
                      style={[
                        styles.dropdownBackdrop,
                        {
                          top: -Dimensions.get('window').height,
                          left: -Dimensions.get('window').width,
                          width: Dimensions.get('window').width * 3,
                          height: Dimensions.get('window').height * 3,
                        }
                      ]}
                      onPress={() => setLangVisible(false)}
                    />
                    <View style={styles.langDropdown}>
                      <TouchableOpacity onPress={() => changeLanguages("en")} style={styles.langOption}>
                        <Text>{t('language_english')}</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => changeLanguages("ar")} style={styles.langOption}>
                        <Text>{t('language_arabic')}</Text>
                      </TouchableOpacity>
                    </View>
                  </>
                )}
              </View>
              <TouchableOpacity
                style={styles.flagContainer}
                activeOpacity={0.7}
                onPress={() => setShowDestinationModal(true)}
              >
                <Image
                  source={require("../../assets/search.png")}
                  style={styles.searchIcon}
                  resizeMode="contain"
                />
              </TouchableOpacity>
            </>
          ) : (
            // Language switcher when not scrolled
            <View>
              <TouchableOpacity
                onPress={() => setLangVisible(!langVisible)}
              >
                <Icon name="language" size={ScaleFont(25)} color="#0087FA" />
              </TouchableOpacity>

              {langVisible && (
                <>
                  <Pressable 
                    style={[
                      styles.dropdownBackdrop,
                      {
                        top: -Dimensions.get('window').height,
                        left: -Dimensions.get('window').width,
                        width: Dimensions.get('window').width * 3,
                        height: Dimensions.get('window').height * 3,
                      }
                    ]}
                    onPress={() => setLangVisible(false)}
                  />
                  <View style={styles.langDropdown}>
                    <TouchableOpacity onPress={() => changeLanguages("en")} style={styles.langOption}>
                      <Text>{t('language_english')}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => changeLanguages("ar")} style={styles.langOption}>
                      <Text>{t('language_arabic')}</Text>
                    </TouchableOpacity>
                  </View>
                </>
              )}
            </View>
          )} */}

          <TouchableOpacity
            style={styles.flagContainer}
            activeOpacity={0.7}
            onPress={() => setModalVisible(true)}
          >
            <Image
              source={{ uri: residencyFlag }}
              style={styles.flag}
              resizeMode="stretch"
            />
          </TouchableOpacity>

          {/* Profile Button with Blue Dot */}
          <View style={styles.profileWrapper}>
            <TouchableOpacity
              style={styles.flagContainer}
              activeOpacity={0.7}
              onPress={() => navigation.navigate("AccountScreen")}
            >
              <Image
                source={require("../../assets/setting_icon.png")}
                style={styles.profileButton}
                resizeMode="stretch"
              />
            </TouchableOpacity>
            <View style={styles.blueDot} />
          </View>
        </View>
      </View>

      {/* Nationality Residency Modal */}
      <NationalityResidencyModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onUpdate={async () => {
          const data = await getUserData();
          if (data?.residency?.flag) setResidencyFlag(data.residency.flag);
        }}
      />

      {/* Search Destination Modal - Only render when scrolled */}
      {isScrolled && (
        <SearchDestinationModal
          visible={showDestinationModal}
          title={t('search_destination')}
          destinations={countries}
          onClose={() => setShowDestinationModal(false)}
          onSelect={(country) => {
            setShowDestinationModal(false);
            navigation.navigate("CountryScreen", { selectedCountry: country });
          }}
          isRequestDestination={false}
        />
      )}

      {/* Restart Loading Overlay */}
      <Modal
        visible={isRestarting}
        transparent={true}
        animationType="fade"
      >
        <View style={styles.restartOverlay}>
          <View style={styles.restartContent}>
            <ActivityIndicator size="large" color="#0087FA" />
            <Text style={styles.restartText}>{t('changing_language')}</Text>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    paddingHorizontal: ScaleFont(16),
    paddingVertical: ScaleFont(12),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  containerScrolled: {
    paddingTop: ScaleFont(10),
    paddingBottom: ScaleFont(20),
  },
  langText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
  },
  dropdownBackdrop: {
    position: "absolute",
    zIndex: 9,
  },
  langDropdown: {
    position: "absolute",
    top: ScaleFont(30),
    left: -25,
    backgroundColor: "#fff",
    borderRadius: ScaleFont(6),
    zIndex: 10,
    width: ScaleFont(80)
  },
  langOption: {
    padding: ScaleFont(8),
  },
  logo: {
    width: ScaleFont(134),
    height: ScaleFont(28),
  },
  rightGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: ScaleFont(12),
  },
  flagContainer: {
    width: ScaleFont(30),
    height: ScaleFont(30),
    borderRadius: ScaleFont(16),
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    elevation: ScaleFont(3),

  },
  // flag: {
  //   width: ScaleFont(20),
  //   height: ScaleFont(20),
  //   borderRadius: ScaleFont(12),
  // },
  profileWrapper: {
    position: "relative",
  },
  // profileButton: {
  //   width: ScaleFont(30),
  //   height: ScaleFont(30),
  //   borderRadius: ScaleFont(20),
  //   elevation: 3,
  // },
  flag: {
    width: ScaleFont(24),
    height: ScaleFont(24),
    borderRadius: ScaleFont(12),
  },
  // profileButton: {
  //   width: ScaleFont(28),
  //   height: ScaleFont(28),
  //   borderRadius: ScaleFont(14),
  //   backgroundColor: "#fff",
  //   alignItems: "center",
  //   justifyContent: "center",
  // },
  profileButton: {
    width: ScaleFont(20),
    height: ScaleFont(20),
    alignItems: "center",
    justifyContent: "center",
  },
  profileText: {
    color: "#0087FA",
    fontSize: ScaleFont(16),
    fontFamily: Fonts.PoppinsMedium,
    marginTop: 2,
  },
  blueDot: {
    position: "absolute",
    top: ScaleFont(3),
    right: ScaleFont(1),
    width: ScaleFont(5),
    height: ScaleFont(5),
    borderRadius: ScaleFont(5),
    backgroundColor: "#0087FA",
  },
  searchIcon: {
    width: ScaleFont(16),
    height: ScaleFont(16),
  },
  restartOverlay: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  restartContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  restartText: {
    marginTop: ScaleFont(16),
    fontSize: ScaleFont(16),
    fontFamily: Fonts.PoppinsMedium,
    color: '#00366B',
  },
});
