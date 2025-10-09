import React, { useState, useEffect } from "react";
import { Image, StyleSheet, View, Text, TouchableOpacity } from "react-native";
import { TouchableRipple } from "react-native-paper";
import { ScaleFont } from "../../common/ScaleFonts";
import { Fonts } from "../../common/Fonts";
import NationalityResidencyModal from "./NationalityResidencyModal";
import { getUserData } from "../../utils/onBoardStorage";
import { getUserData } from "../../utils/onBoardStorage"; // ✅ import here

export default function Navbar({ username = "A" }) {
  const [modalVisible, setModalVisible] = useState(false);
  const initial = username.trim().charAt(0).toUpperCase();
  const [residencyFlag, setResidencyFlag] = useState<string>("");

  useEffect(() => {
    const loadResidencyFlag = async () => {
      const userData = await getUserData();
      if (userData?.residency?.flag) {
        setResidencyFlag(userData.residency.flag);
      }
    };
    loadResidencyFlag();

    const loadResidencyFlag = async () => {

      const userData = await getUserData();

      if (userData?.residency?.flag) {

        setResidencyFlag(userData.residency.flag);

      }

    };

    loadResidencyFlag();

  }, []);

  return (
    <>
      <View style={styles.container}>
        <Image
          source={require("../../assets/logo.png")}
          style={styles.logo}
          resizeMode="contain"
        />
        <View style={styles.rightGroup}>
          <TouchableOpacity
            style={styles.flagContainer}
            activeOpacity={0.7}
            onPress={() => setModalVisible(true)}
          >
            <Image
              source={{ uri: residencyFlag }}
              style={styles.flag}
              resizeMode="cover"
            />
          </TouchableOpacity>

          {/* Profile Button with Blue Dot */}
          <View style={styles.profileWrapper}>
            <TouchableRipple borderless style={styles.profileButton}>
              <Text style={styles.profileText}>{initial}</Text>
            </TouchableRipple>
            <View style={styles.blueDot} />
          </View>
          <TouchableRipple borderless style={styles.profileButton}>
            <Text style={styles.profileText}>{initial}</Text>
          </TouchableRipple>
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
      />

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
    width: ScaleFont(32),
    height: ScaleFont(32),
    borderRadius: ScaleFont(16),
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    elevation: ScaleFont(3),
  },
  flag: {
    width: ScaleFont(20),
    height: ScaleFont(20),
    borderRadius: ScaleFont(12),
  },
  profileWrapper: {
    position: "relative",
  },
  profileButton: {
    width: ScaleFont(30),
    height: ScaleFont(30),
    borderRadius: ScaleFont(20),
    elevation: 3,
  },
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
