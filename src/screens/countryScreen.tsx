import React, { useEffect, useState, useRef } from 'react';
import {
    View,
    StyleSheet,
    ScrollView,
    Dimensions,
    Text,
    TouchableOpacity,
    ActivityIndicator,
} from 'react-native';
import CountryHeader from '../components/countryscreen/CountryHeader';
import VisaInfoCard from '../components/countryscreen/VisaInfoCard';
import DocumentsRequiredCard from '../components/countryscreen/DocumentsRequiredCard';
import SecurityNote from '../components/countryscreen/SecurityNote';
import { ScaleFont } from '../common/ScaleFonts';
import { Fonts } from '../common/Fonts';
import FaqSection from '../components/homescreen/FaqSection';
import { fetchVisaInfo, VisaInfo } from '../services/visaInfoService';
import ChatbotLauncher from '../components/homescreen/ChatbotLauncher';
import StickyApplyNowBar from '../components/homescreen/StickyApplyNowBar';
import HowToGetVisaSection from '../components/homescreen/HowToGetVisaSection';
import WhatWillYouGetSection from '../components/homescreen/WhatWillYouGetSection';
import { useRoute } from "@react-navigation/native";
import CountryHeaderSkeleton from '../components/skeletons/CountryHeaderSkeleton';
import HeaderRowSkeleton from '../components/skeletons/CountryHeaderRowSkeleton';
import VisaInfoCardSkeleton from '../components/skeletons/VisaInfoCardSkeleton';
import DocumentsRequiredCardSkeleton from '../components/skeletons/DocumentsRequiredCardSkeleton';
import SecurityNoteSkeleton from '../components/skeletons/SecurityNoteSkeleton';
import HowToGetVisaSectionSkeleton from '../components/skeletons/HowToGetVisaSectionSkeleton';
import CompanyHighlightSkeleton from '../components/skeletons/CompanyHighlightSkeleton';
import WhatWillYouGetSkeleton from '../components/skeletons/WhatWillYouGetSkeleton';
import FaqSkeleton from '../components/skeletons/FaqSkeleton';
import CountryFooterSkeleton from '../components/skeletons/CountryFooterSkeleton';

const { height } = Dimensions.get('window');

// Define sections with labels
const SECTIONS = [
    { key: 'about', label: 'About visa' },
    { key: 'documents', label: 'Documents' },
    { key: 'howToGet', label: 'How to get German visa?' },
    { key: 'faq', label: 'FAQs' },
];

const CountryScreen: React.FC = () => {
    const route = useRoute() as { params?: { selectedCountry?: any } };
    const { selectedCountry } = route.params || {};
    const [data, setData] = useState<VisaInfo | null>(null);
    const [loading, setLoading] = useState(true);
    const [showTabs, setShowTabs] = useState(false); // Only becomes true once scrolled
    const [activeTab, setActiveTab] = useState(0);

    const scrollViewRef = useRef<ScrollView>(null);
    const sectionYPositions = useRef<Record<string, number>>({});
    const sectionHeights = useRef<Record<string, number>>({});

    // Capture layout (Y position & height) of each section
    const handleSectionLayout = (key: string) => (event: any) => {
        const { y, height } = event.nativeEvent.layout;
        sectionYPositions.current[key] = y;
        sectionHeights.current[key] = height;
    };

    // Handle scroll: show tabs once, track active section
    const handleScroll = (event: any) => {
        const scrollY = event.nativeEvent.contentOffset.y;

        // 🔑 Show tabs ONCE when user scrolls down past 50px — never hide again
        if (!showTabs && scrollY > 50) {
            setShowTabs(true);
        }

        // Determine which section is currently visible
        let activeIndex = 0;
        for (let i = 0; i < SECTIONS.length; i++) {
            const key = SECTIONS[i].key;
            const y = sectionYPositions.current[key] || 0;
            const h = sectionHeights.current[key] || 0;

            // Consider section active if scroll is within its vertical bounds (with tolerance)
            if (scrollY >= y - 100 && scrollY < y + h - 50) {
                activeIndex = i;
                break;
            }
        }
        setActiveTab(activeIndex);
    };

    // Scroll to a section smoothly
    const scrollToSection = (index: number) => {
        const key = SECTIONS[index].key;
        const y = sectionYPositions.current[key];
        if (y !== undefined && scrollViewRef.current) {
            scrollViewRef.current.scrollTo({ y, animated: true });
        }
    };

    // Fetch visa data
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

    // Loading state
    if (loading || !data) {
        return (
            <View style={styles.container}>
                {/* 🔝 Fixed header skeleton */}
                <CountryHeaderSkeleton />

                {/* 🧭 Scrollable skeletons */}
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.skeletonScrollContainer}
                >
                    <HeaderRowSkeleton />
                    <VisaInfoCardSkeleton />
                    <DocumentsRequiredCardSkeleton />
                    <SecurityNoteSkeleton />
                    <HowToGetVisaSectionSkeleton />
                    <CompanyHighlightSkeleton />
                    <WhatWillYouGetSkeleton />
                    <FaqSkeleton />

                </ScrollView>

                {/* 🔚 Fixed sticky elements */}
                <View style={styles.stickyBarContainer}>
                    <CountryFooterSkeleton />
                </View>
            </View>
        );
    }
  );


    // Mock documents (replace with real data if needed)
    const documents = [
        {
            id: '1',
            name: 'Passport',
            desc: 'Auto scanned and auto filled',
            icon: require('../assets/passport_icon.png'),
        },
        {
            id: '2',
            name: 'ID 2',
            desc: 'Auto scanned and auto filled',
            icon: require('../assets/passport_icon.png'),
        },
        {
            id: '3',
            name: 'ID 3',
            desc: 'Auto scanned and auto filled',
            icon: require('../assets/passport_icon.png'),
        },
        {
            id: '4',
            name: 'ID 4',
            desc: 'Auto scanned and auto filled',
            icon: require('../assets/passport_icon.png'),
        },
        {
            id: '5',
            name: 'ID 5',
            desc: 'Auto scanned and auto filled',
            icon: require('../assets/passport_icon.png'),
        },
        {
            id: '6',
            name: 'ID 6',
            desc: 'Auto scanned and auto filled',
            icon: require('../assets/passport_icon.png'),
        },
    ];

    const handleComparePress = () => {
        console.log('Compare pressed');
    };
  }, []);

  // Loading state
  if (loading || !data) {
    return (
        <View style={styles.container}>
            {/* Fixed Country Header */}
            <CountryHeader
                countryName={selectedCountry?.name || "Country"}
                backgroundImage="https://images.unsplash.com/photo-1505761671935-60b3a7427bad"
                subtitle="If applied before 8 Oct 25, 09:00 pm GST"
                badgeText="Get visa in 3 days"
                bannerText="75,000 of Visas processed by Musafir"
            />

            {/* Scrollable Content */}
            <View style={styles.contentContainer}>
                <ScrollView
                    ref={scrollViewRef}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={showTabs ? styles.scrollTabInner : styles.scrollInner}
                    onScroll={handleScroll}
                    scrollEventThrottle={16}
                    stickyHeaderIndices={showTabs ? [0] : []} // 👈 Make tabs sticky
                >
                    {/* 📌 Jump-to Tabs — appear once scrolled and stay */}
                    {showTabs && (
                        <View style={styles.tabsContainer}>
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                bounces={false}
                            >
                                {SECTIONS.map((section, index) => (
                                    <TouchableOpacity
                                        key={section.key}
                                        style={[
                                            styles.tabItem,
                                            activeTab === index && styles.activeTabItem,
                                        ]}
                                        onPress={() => scrollToSection(index)}
                                    >
                                        <Text
                                            style={[
                                                styles.tabText,
                                                activeTab === index && styles.activeTabText,
                                            ]}
                                        >
                                            {section.label}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </View>
                    )}

                    {/* === SECTIONS === */}

                    {/* About Visa */}
                    <View
                        onLayout={handleSectionLayout('about')}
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
                    </View>

                    {/* Documents Required */}
                    <View
                        onLayout={handleSectionLayout('documents')}
                    >
                        <DocumentsRequiredCard documents={documents} />
                    </View>

                    <SecurityNote />

                    {/* How to Get + Security + What You Get */}
                    <View
                        onLayout={handleSectionLayout('howToGet')}
                    >
                        <HowToGetVisaSection />
                    </View>

                    <WhatWillYouGetSection />

                    {/* FAQs */}
                    <View
                        onLayout={handleSectionLayout('faq')}
                    >
                        <FaqSection items={data.faq} />
                    </View>
                </ScrollView>

                {/* Sticky Elements */}
                <View style={styles.stickyChatBotContainer}>
                    <ChatbotLauncher />
                </View>
                <View style={styles.stickyBarContainer}>
                    <StickyApplyNowBar />
                </View>
            </View>
        </View>
    );
  }

// ===== STYLES =====
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
    },
    contentContainer: {
        flex: 1,
        backgroundColor: '#fff',
        borderTopLeftRadius: ScaleFont(30),
        borderTopRightRadius: ScaleFont(30),
        marginTop: -ScaleFont(85), // overlap with header
        zIndex: 10,
        elevation: ScaleFont(10),
        overflow: 'hidden',
    },
    scrollInner: {
        paddingHorizontal: ScaleFont(16),
        paddingTop: ScaleFont(15),
        paddingBottom: ScaleFont(100), // extra space to avoid sticky bar overlap
    },
    scrollTabInner: {
        paddingHorizontal: ScaleFont(16),
        paddingBottom: ScaleFont(100), // extra space to avoid sticky bar overlap
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: ScaleFont(8),
        paddingHorizontal: ScaleFont(4),
        paddingTop: ScaleFont(4),
    },
    aboutText: {
        fontSize: ScaleFont(16),
        color: '#00366B',
        fontFamily: Fonts.PoppinsMedium,
    },
    compareText: {
        fontSize: ScaleFont(12),
        color: '#0080FF',
        fontFamily: Fonts.PoppinsMedium,
    },

    // 🔗 Jump Tabs
    tabsContainer: {
        backgroundColor: '#fff',
        paddingTop: ScaleFont(15),
    },
    tabItem: {
        paddingRight: ScaleFont(12),
        paddingVertical: ScaleFont(8),
        marginRight: ScaleFont(8),
    },
    activeTabItem: {
        // backgroundColor: '#E6F2FF',
    },
    tabText: {
        fontSize: ScaleFont(12),
        color: '#A7A7A7',
        fontFamily: Fonts.PoppinsRegular,
    },
    activeTabText: {
        color: '#0080FF',
        fontSize: ScaleFont(12),
        fontFamily: Fonts.PoppinsMedium,
    },

    // Sticky UI
    stickyBarContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 10,
        backgroundColor: '#fff',
        elevation: 8,
    },
    stickyChatBotContainer: {
        position: 'absolute',
        bottom: 150,
        right: 10,
        zIndex: 10,
    },
    skeletonScrollContainer: {
        // paddingHorizontal: ScaleFont(10),
        // paddingTop: ScaleFont(10),
        paddingBottom: ScaleFont(150), // space for sticky bottom
        backgroundColor: '#fff',
    },

});
