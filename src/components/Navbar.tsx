import React from "react";
import { Image, StyleSheet, View, Text } from "react-native";
import { TouchableRipple } from "react-native-paper";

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
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  logo: {
    width: 134,
    height: 28,
  },
  rightGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  flag: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  profileButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#ffffffA0",
    alignItems: "center",
    justifyContent: "center",
  },
  profileText: {
    color: "#333",
    fontWeight: "700",
  },
});
