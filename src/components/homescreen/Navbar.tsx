import React, { useState, useEffect } from "react";
import { Image, StyleSheet, View, Text, TouchableOpacity, I18nManager, DevSettings } from "react-native";
import { TouchableRipple } from "react-native-paper";
import { ScaleFont } from "../../common/ScaleFonts";
import { Fonts } from "../../common/Fonts";
import NationalityResidencyModal from "./NationalityResidencyModal";
import { getUserData } from "../../utils/onBoardStorage";
import NavbarSkeleton from "../skeletons/NavbarSkeleton";
import i18n from "../../assets/i18n/i18n";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function Navbar({ username = "A", loading = false }) {
  if (loading) {
    return <NavbarSkeleton />;
  }
  const [modalVisible, setModalVisible] = useState(false);
  const initial = username.trim().charAt(0).toUpperCase();
  const [residencyFlag, setResidencyFlag] = useState<string>("");
  const [langVisible, setLangVisible] = useState(false);

  useEffect(() => {


    const loadResidencyFlag = async () => {

      const userData = await getUserData();

      if (userData?.residency?.flag) {

        setResidencyFlag(userData.residency.flag);

      }

    };

    loadResidencyFlag();

  }, []);
  const changeLanguages = async (lng: 'en' | 'ar') => {
    const locale = lng === 'ar' ? 'ar-AE' : 'en-US';

    if (i18n.language !== lng) {
      console.log("lalsele",lng)
      i18n.changeLanguage(lng);
      await AsyncStorage.setItem('appLanguage', lng);
      await AsyncStorage.setItem('apiLanguage', locale);
      // Update RTL if Arabic
      if (lng === "ar") {
        I18nManager.allowRTL(true);
        I18nManager.forceRTL(true);
      } else {
        I18nManager.allowRTL(false);
        I18nManager.forceRTL(false);
      }
      DevSettings.reload();
      // Reload app required for full RTL
      // You can show a toast: "App needs restart to apply language"
    }
    setLangVisible(false);
  };

  return (
    <>
      <View style={styles.container}>
        <Image
          source={require("../../assets/logo.png")}
          style={styles.logo}
          resizeMode="contain"
        />
        <View style={styles.rightGroup}>

          <View>
            <TouchableOpacity
              style={styles.langButton}
              onPress={() => setLangVisible(!langVisible)}
            >
              <Text style={styles.langText}>{i18n.language.toUpperCase()}</Text>
            </TouchableOpacity>

            {langVisible && (
              <View style={styles.langDropdown}>
                <TouchableOpacity onPress={() => changeLanguages("en")} style={styles.langOption}>
                  <Text>English</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => changeLanguages("ar")} style={styles.langOption}>
                  <Text>العربية</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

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
            <TouchableRipple borderless style={styles.profileButton}>
              <Text style={styles.profileText}>{initial}</Text>
            </TouchableRipple>
            <View style={styles.blueDot} />
          </View>

        </View>
      </View>

      {/* Modal */}
      <NationalityResidencyModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onUpdate={async () => {
          const data = await getUserData();
          if (data?.residency?.flag) setResidencyFlag(data.residency.flag);
        }}
      />
      onUpdate={() => {
        // reload the flag immediately when user changes residency
        (async () => {
          const data = await getUserData();
          if (data?.residency?.flag) setResidencyFlag(data.residency.flag);
        })();
      }}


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
  langButton: {
    paddingHorizontal: ScaleFont(10),
    paddingVertical: ScaleFont(5),
    borderRadius: ScaleFont(6),
    backgroundColor: "#f0f0f0",
  },
  langText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
  },
  langDropdown: {
    position: "absolute",
    top: ScaleFont(30),
    left: 0,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: ScaleFont(6),
    zIndex: 10,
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
  profileButton: {
    width: ScaleFont(28),
    height: ScaleFont(28),
    borderRadius: ScaleFont(14),
    backgroundColor: "#fff",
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
});
