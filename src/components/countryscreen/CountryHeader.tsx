import React, { useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    ImageBackground,
    TouchableOpacity,
    StatusBar,
    Platform,
    Image,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import LinearGradient from "react-native-linear-gradient";
import { ScaleFont } from "../../common/ScaleFonts";
import { Fonts } from "../../common/Fonts";

interface Props {
    countryName: string;
    backgroundImage: string;
    subtitle: string;
    badgeText: string;
    bannerText: string;
}

const CountryHeader: React.FC<Props> = ({
    countryName,
    backgroundImage,
    subtitle,
    badgeText,
    bannerText,
}) => {

    const [isFavorite, setIsFavorite] = useState(false);

    const handleFavoritePress = () => {
        setIsFavorite((prev) => !prev);
    };

    return (
        <View style={styles.headerContainer}>
            {/* <StatusBar
        barStyle="light-content"
        translucent
        backgroundColor="transparent"
      /> */}
            <ImageBackground
                source={{ uri: backgroundImage }}
                style={styles.headerImage}
                resizeMode="cover"
            >
                {/* Gradient overlay for better visibility */}
                <LinearGradient
                    colors={["rgba(0,0,0,0.4)", "rgba(0,0,0,0.1)", "transparent"]}
                    style={styles.overlay}
                />

                <LinearGradient
                    colors={["transparent", "rgba(153, 148, 148, 0.75)"]} // or transparent→white if you want a white fade
                    start={{ x: 0, y: 0 }}
                    end={{ x: 0, y: 1 }}
                    style={styles.bottomFade}
                />

                <View style={styles.headerTop}>
                    <TouchableOpacity>
                        <Image
                            source={require("../../assets/arrow_left_white.png")}
                            style={styles.arrowLeftIcon}
                            resizeMode="contain"
                        />
                    </TouchableOpacity>
                    <View style={styles.headerIcons}>
                        <TouchableOpacity onPress={handleFavoritePress}>
                            <Icon
                                name={isFavorite ? "favorite" : "favorite-border"}
                                size={26}
                                color={isFavorite ? "#FF4B4B" : "#fff"}
                                style={{ marginRight: ScaleFont(15) }}
                            />
                        </TouchableOpacity>
                        <TouchableOpacity>
                            <Image
                                source={require("../../assets/share_icon.png")}
                                style={styles.shareIcon}
                                resizeMode="contain"
                            />
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.headerContent}>
                    <Text style={styles.countryText}>{countryName}</Text>
                    <View style={styles.badge}>
                        <Text style={styles.badgeText}>{badgeText}</Text>
                    </View>
                    <Text style={styles.subText}>{subtitle}</Text>

                    <View style={styles.bannerWrapper}>
                        {/* Left Tail Image */}
                        <Image
                            source={require("../../assets/banner_left_tail.png")}
                            style={styles.bannerLeftTail}
                        // resizeMode="stretch"
                        />

                        {/* Center Gradient Box */}
                        <View>
                        <LinearGradient
                            colors={["#D6E9ED", "#BADEF4", "#CDD2ED", "#E2E1F0"]}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.bannerCenter}
                        >
                            <Text style={styles.bannerText}>{bannerText}</Text>
                        </LinearGradient>
                        </View>

                        {/* Right Tail Image */}
                        <Image
                            source={require("../../assets/banner_right_tail.png")}
                            style={styles.bannerRightTail}
                        // resizeMode="contain"
                        />
                    </View>



                </View>
            </ImageBackground>
        </View>
    );
};

export default CountryHeader;

const styles = StyleSheet.create({
    headerContainer: {
        backgroundColor: "#000", // fallback background while image loads
    },
    headerImage: {
        height: Platform.OS === "android" ? ScaleFont(359) : ScaleFont(380),
        justifyContent: "space-between",
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
    },
    bottomFade: {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        height: ScaleFont(150), // controls how tall the fade is
        zIndex: 0,
    },

    headerTop: {
        marginTop: Platform.OS === "android" ? ScaleFont(30) : ScaleFont(40),
        paddingHorizontal: ScaleFont(20),
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    headerIcons: {
        flexDirection: "row",
        marginRight: ScaleFont(10),
    },
    arrowLeftIcon: {
        width: ScaleFont(24),
        height: ScaleFont(24),
        marginLeft: ScaleFont(10),
    },
    shareIcon: {
        width: ScaleFont(28),
        height: ScaleFont(28),
    },
    headerContent: {
        position: "absolute",
        marginTop: ScaleFont(85),
        // bottom: ScaleFont(50),
        left: ScaleFont(0),
        right: ScaleFont(0),
        alignItems: "center",
    },
    countryText: {
        color: "#ffffff",
        fontSize: ScaleFont(26),
        fontFamily: Fonts.PoppinsMedium
    },
    badge: {
        backgroundColor: "rgba(255,255,255,0.40)",
        height: ScaleFont(31),
        paddingHorizontal: ScaleFont(10),
        // width: ScaleFont(116),
        borderRadius: ScaleFont(20),
        alignItems: "center",
        justifyContent: "center",
        marginTop: ScaleFont(4),
    },
    badgeText: {
        color: "#fff",
        fontSize: ScaleFont(10),
        marginTop: ScaleFont(2),
        fontFamily: Fonts.PoppinsRegular,
    },
    subText: {
        color: "#fff",
        marginTop: ScaleFont(8),
        fontSize: ScaleFont(12),
        fontFamily: Fonts.PoppinsRegular,
    },
    bannerWrapper: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        marginTop: ScaleFont(15),
    },

    bannerLeftTail: {
        marginRight: -ScaleFont(5),
        borderBottomRightRadius: ScaleFont(2),
        marginTop: ScaleFont(13),
        width: ScaleFont(24),
        height: ScaleFont(28),
    },
    bannerRightTail: {
        marginLeft: -ScaleFont(6),
        borderBottomLeftRadius: ScaleFont(3),
        marginTop: ScaleFont(13),
        width: ScaleFont(24),
        height: ScaleFont(28),
        // zIndex:1
    },

    bannerCenter: {
        // paddingVertical: ScaleFont(6),
        // paddingHorizontal: ScaleFont(18),
        borderTopLeftRadius: ScaleFont(4),
        borderBottomLeftRadius: ScaleFont(4),
        borderTopRightRadius: ScaleFont(4),
        borderBottomRightRadius: ScaleFont(4),
        alignItems: "center",
        justifyContent: "center",
        shadowColor: "#000",
        shadowOpacity: ScaleFont(0.1),
        shadowRadius: ScaleFont(3),
        elevation: ScaleFont(3),
        zIndex: 1
    },

    bannerText: {
        paddingVertical: ScaleFont(6),
        paddingHorizontal: ScaleFont(18),
        color: "#00366B",
        fontSize: ScaleFont(12),
        textAlign: "center",
        fontFamily: Fonts.PoppinsRegular,
    },

});
