import React, { useState, useEffect } from "react";
import { Image, StyleSheet, View, Text, TouchableOpacity, I18nManager, Modal, ActivityIndicator, Pressable, Dimensions, ScrollView } from "react-native";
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
import { getCountrySelectorItems, toCountrySelectorItems } from "../../services/b2cService";
import { selectCountries, useHomepageContext } from "../../hooks/useHomepage";
import { useTranslation } from "react-i18next";

import { RootStackParamList } from "../../navigations/AppNavigator";
import { useLocalizedUserData } from "../../hooks/useLocalizedUserData";
import { Country } from "../../common/CountrySelectorModal";
import { Images } from "../../assets/images";
import { AppColors } from "../../common/Colors";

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
  const [localNationality, setLocalNationality] = useState<Country | null>(null);
  const [localResidency, setLocalResidency] = useState<Country | null>(null);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { nationality, residency } = useLocalizedUserData();
  const { data: homepage, loading: homepageLoading } = useHomepageContext();

  useEffect(() => {
    setLocalNationality(nationality);
    setLocalResidency(residency);
}, [nationality, residency]);
  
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
	    const homepageCountryItems = toCountrySelectorItems(selectCountries(homepage));
	    if (homepageCountryItems.length > 0) {
	      setCountries(homepageCountryItems);
	      return;
	    }
	    if (homepageLoading) return;
	    
	    const fetchCountries = async () => {
	      try {
        const mappedCountries = await getCountrySelectorItems();
        if (mappedCountries.length > 0) {
          setCountries(mappedCountries);
        }
      } catch (error) {
      }
    };
	
	    fetchCountries();
	  }, [homepage, homepageLoading, isScrolled]);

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

  const handleNatResUpdate = async () => {
    try {
        const stored = await getUserData();
        if (stored?.nationality) {
            setLocalNationality(stored.nationality);
        }
        if (stored?.residency) {
            setLocalResidency(stored.residency);
        }
    } catch (error) {
        // no-op
    }
};

  return (
    <>
      <View style={[styles.container, isScrolled && styles.containerScrolled]}>
        <View style={styles.logoMark}>
          <Text style={styles.logoMarkText}>m</Text>
        </View>
        <View style={styles.rightGroup}>

          {/* Profile Button with Blue Dot */}
          <View style={styles.profileWrapper}>
            <TouchableOpacity
              style={styles.flagContainer}
              activeOpacity={0.7}
              onPress={() => navigation.navigate("AccountScreen")}
            >
              <Image
                source={Images.settingsIcon}
                style={styles.profileButton}
                resizeMode="stretch"
              />
            </TouchableOpacity>
            <View style={styles.blueDot} />
          </View>
        </View>
      </View>

      {isScrolled && <View style={styles.bottomRowWrapper}>
          <View style={[styles.bottomRow, isScrolled && styles.nationalityResidencyscrolled]}>
            <View style={styles.scrollWrapper}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.leftRow}
                bounces={false}
              >
                {localNationality && (
                  <View style={styles.inline}>
                    {localNationality.flag && (
                      <Image
                        source={{ uri: localNationality.flag }}
                        style={styles.flagImage}
                        resizeMode="stretch"
                      />
                    )}
                    <Text style={styles.text}>{localNationality.name || localNationality.nationality} {t('passport')}</Text>
                  </View>
                )}

                {localNationality && localResidency && <Text style={styles.flagDot}> • </Text>}

                {localResidency && (
                  <View style={styles.inline}>
                    {localResidency.flag && (
                      <Image
                        source={{ uri: localResidency.flag }}
                        style={styles.flagImage}
                        resizeMode="stretch"
                      />
                    )}
                    <Text style={styles.text}>{t('resident_in')} {localResidency.name || localResidency.residency}</Text>
                  </View>
                )}
              </ScrollView>
            </View>

          <TouchableOpacity
            testID="destination-grid-edit-button"
            activeOpacity={0.7}
            onPress={() => setModalVisible(true)}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          >
            <Image
              source={Images.pencilIcon}
              style={styles.pencilIcon}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>
      </View>}

      {/* Nationality Residency Modal */}
      <NationalityResidencyModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onUpdate={async () => {
          const data = await getUserData();
          if (data?.residency?.flag) setResidencyFlag(data.residency.flag);
          handleNatResUpdate();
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
            <ActivityIndicator size="large" color={AppColors.blue_001} />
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
    backgroundColor: AppColors.white,
    borderRadius: ScaleFont(6),
    zIndex: 10,
    width: ScaleFont(80)
  },
  langOption: {
    padding: ScaleFont(8),
  },
  logoMark: {
    width: ScaleFont(30),
    height: ScaleFont(30),
    borderRadius: ScaleFont(15),
    backgroundColor: AppColors.white,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: AppColors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  logoMarkText: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(22),
    lineHeight: ScaleFont(26),
    color: AppColors.blue_001,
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
    backgroundColor: AppColors.white,
    alignItems: "center",
    justifyContent: "center",
    elevation: ScaleFont(3),

  },
  profileWrapper: {
    position: "relative",
  },
  flag: {
    width: ScaleFont(24),
    height: ScaleFont(24),
    borderRadius: ScaleFont(12),
  },
  profileButton: {
    width: ScaleFont(20),
    height: ScaleFont(20),
    alignItems: "center",
    justifyContent: "center",
  },
  profileText: {
    color: AppColors.blue_001,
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
    backgroundColor: AppColors.blue_001,
  },
  searchIcon: {
    width: ScaleFont(16),
    height: ScaleFont(16),
  },
  restartOverlay: {
    flex: 1,
    backgroundColor: AppColors.white_040,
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
    color: AppColors.blue_003,
  },
  bottomRowWrapper: {
    alignItems: "center",
    marginTop: ScaleFont(5),
    marginBottom: -ScaleFont(10),
  },  
  nationalityResidencyscrolled: {
    marginBottom: ScaleFont(20),
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: AppColors.white,
    paddingHorizontal: ScaleFont(8),
    paddingVertical: ScaleFont(4),
    borderRadius: ScaleFont(5),
    alignSelf: "center",
  },  
  scrollWrapper: {
    maxWidth: Dimensions.get("window").width * 0.7,
  },
  leftRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  inline: {
    flexDirection: "row",
    alignItems: "center",
  },
  flagImage: {
    width: ScaleFont(10),
    height: ScaleFont(10),
    borderRadius: ScaleFont(6),
    marginRight: ScaleFont(4),
  },
  text: {
    fontSize: ScaleFont(10),
    marginTop: ScaleFont(2),
    color: AppColors.blue_003,
    fontFamily: Fonts.PoppinsRegular
  },
  pencilIcon: {
    width: ScaleFont(13),
    height: ScaleFont(13),
    marginLeft: ScaleFont(5),
    tintColor: AppColors.blue_015,
  },

  flagDot: {
    color: AppColors.blue_003,
    marginHorizontal: ScaleFont(1),
    fontSize: ScaleFont(15),
  },
});
