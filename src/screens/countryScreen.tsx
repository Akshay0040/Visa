import React, { useEffect, useState } from "react";
import { View, StyleSheet, ScrollView, Dimensions, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import CountryHeader from "../components/countryscreen/CountryHeader";
import VisaInfoCard from "../components/countryscreen/VisaInfoCard";
import DocumentsRequiredCard from "../components/countryscreen/DocumentsRequiredCard";
import SecurityNote from "../components/countryscreen/SecurityNote";
import { ScaleFont } from "../common/ScaleFonts";
import { Fonts } from "../common/Fonts";
import FaqSection from "../components/homescreen/FaqSection";
import { fetchVisaInfo, VisaInfo } from "../services/visaInfoService";

const { height } = Dimensions.get("window");

const CountryScreen: React.FC = () => {
    const [data, setData] = useState<VisaInfo | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let mounted = true;
        fetchVisaInfo().then(res => {
            if (mounted) {
                setData(res);
                setLoading(false);
            }
        });
        return () => {
            mounted = false;
        };
    }, []);

    if (loading || !data) {
        return (
            <View style={styles.center}>
                <ActivityIndicator />
            </View>
        );
    }

    const documents = [
        {
            id: "1",
            name: "Passport",
            desc: "Auto scanned and auto filled",
            icon: require("../assets/passport_icon.png"),
        },
        {
            id: "2",
            name: "ID 2",
            desc: "Auto scanned and auto filled",
            icon: require("../assets/passport_icon.png"),
        },
        {
            id: "3",
            name: "ID 3",
            desc: "Auto scanned and auto filled",
            icon: require("../assets/passport_icon.png"),
        },
        {
            id: "4",
            name: "ID 4",
            desc: "Auto scanned and auto filled",
            icon: require("../assets/passport_icon.png"),
        },
        {
            id: "5",
            name: "ID 5",
            desc: "Auto scanned and auto filled",
            icon: require("../assets/passport_icon.png"),
        },
        {
            id: "6",
            name: "ID 6",
            desc: "Auto scanned and auto filled",
            icon: require("../assets/passport_icon.png"),
        },
    ];

    const handleComparePress = () => {
        console.log("Compare pressed");
        // 👉 you can navigate or show a modal here
    };

    return (
        <View style={styles.container}>
            {/* Fixed Header */}
            <CountryHeader
                countryName="Germany"
                backgroundImage="https://images.unsplash.com/photo-1505761671935-60b3a7427bad"
                subtitle="If applied before 8 Oct 25, 09:00 pm GST"
                badgeText="Get visa in 3 days"
                bannerText="75,000 of Visas processed by Musafir"
            />

            {/* 📜 Scrollable White Section */}
            <View style={styles.contentContainer}>
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollInner}
                >
                    <View style={styles.headerRow}>
                        <Text style={styles.aboutText}>About visa</Text>
                        <TouchableOpacity onPress={handleComparePress}>
                            <Text style={styles.compareText}>Compare</Text>
                        </TouchableOpacity>
                    </View>
                    <VisaInfoCard
                        price="₹2100"
                        visaType="Tourist e-Visa • 30 days stay • Single entry"
                        getDate="Get on 11 Oct 2025"
                        validity="Validity: 60 days"
                    />
                    <DocumentsRequiredCard documents={documents} />
                    <SecurityNote />
                    <FaqSection items={data.faq} />
                </ScrollView>
            </View>
        </View>
    );
};

export default CountryScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#fff",
    },
    // 📜 Scrollable white section
    contentContainer: {
        flex: 1,
        backgroundColor: "#fff",
        borderTopLeftRadius: ScaleFont(30),
        borderTopRightRadius: ScaleFont(30),
        marginTop: -ScaleFont(85), // overlaps slightly with header for curved transition
        zIndex: 10,
        elevation: ScaleFont(10),
        overflow: "hidden",
    },
    scrollInner: {
        paddingHorizontal: ScaleFont(16),
        paddingTop: ScaleFont(25),
        paddingBottom: ScaleFont(30),
    },
    headerRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: ScaleFont(8),
        paddingHorizontal: ScaleFont(4),
    },
    aboutText: {
        fontSize: ScaleFont(16),
        color: "#00366B",
        fontFamily: Fonts.PoppinsMedium,
    },
    compareText: {
        fontSize: ScaleFont(12),
        color: "#0080FF",
        fontFamily: Fonts.PoppinsMedium,
    },
});
