import React from "react";
import { Image, StyleSheet, View, Text } from "react-native";
import { TouchableRipple } from "react-native-paper";
import { ScaleFont } from "../common/ScaleFonts";
import { Fonts } from "../common/Fonts";

type NavbarProps = {
  username?: string;
};

export default function Navbar({ username = "A" }: NavbarProps) {
  const initial = (username || "A").trim().charAt(0).toUpperCase();

  return (
    <View style={styles.container}>
      {/* Load logo directly from assets */}
      <Image
        source={require("../assets/logo.png")}
        style={styles.logo}
        resizeMode="contain"
      />

      <View style={styles.rightGroup}>
        {/* Load flag directly from assets */}
        <Image
          source={require("../assets/flag.png")}
          style={styles.flag}
          resizeMode="cover"
        />
        <TouchableRipple
          borderless
          style={styles.profileButton}
          onPress={() => {}}
        >
          <Text style={styles.profileText}>{initial}</Text>
        </TouchableRipple>
      </View>
    </View>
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
  },
});
