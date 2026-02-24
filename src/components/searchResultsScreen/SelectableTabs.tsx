import React, { useState, useEffect, useRef } from "react";
import {
    View,
    TouchableOpacity,
    Text,
    StyleSheet,
    ScrollView,
    Image,
    Dimensions,
} from "react-native";
import { Fonts } from "../../common/Fonts";
import { ScaleFont } from "../../common/ScaleFonts";
import { AppColors } from "../../common/Colors";

interface TabItem {
    id: string;
    label: string;
    icon?: any; // ✅ added optional icon (require(...) or URI)
}

interface Props {
    tabs: TabItem[];
    onSelect: (tabId: string) => void;
    defaultSelected?: string;
    selectedTab?: string;
}

const SCREEN_WIDTH = Dimensions.get("window").width;

const SelectableTabs: React.FC<Props> = ({
    tabs,
    onSelect,
    defaultSelected,
    selectedTab,
}) => {
    const [selected, setSelected] = useState<string>(selectedTab || defaultSelected || "");


    const scrollRef = useRef<ScrollView | null>(null);
    const positions = useRef<Record<string, { x: number; width: number }>>({});

    useEffect(() => {
        if (selectedTab !== undefined && selectedTab !== selected) {
            setSelected(selectedTab);
        }
    }, [selectedTab]);

    // ✅ Scroll to selected tab when it changes or on mount
    useEffect(() => {
        if (selectedTab && tabs.length > 0) {
            // Use a small delay to ensure tabs are laid out
            const timer = setTimeout(() => {
                scrollToTab(selectedTab);
            }, 100);
            return () => clearTimeout(timer);
        }
    }, [selectedTab, tabs.length]);


    const handlePress = (id: string) => {
        onSelect(id);
        requestAnimationFrame(() => scrollToTab(id));
    };


    const onTabLayout =
        (id: string) =>
            (e: any) => {
                const { x, width } = e.nativeEvent.layout;
                positions.current[id] = { x, width };
            };

    const scrollToTab = (id: string) => {
        const pos = positions.current[id];
        if (!pos || !scrollRef.current) {
            setTimeout(() => scrollToTab(id), 50);
            return;
        }
        const centerX = pos.x + pos.width / 2 - SCREEN_WIDTH / 2;
        scrollRef.current.scrollTo({ x: Math.max(0, centerX), animated: true });
    };

    return (
        <View style={styles.container}>
            <ScrollView
                ref={scrollRef}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.scrollContainer}
            >
                {tabs.map((item) => (
                    <TouchableOpacity
                        key={item.id}
                        onLayout={onTabLayout(item.id)}
                        style={[styles.tab, selected === item.id && styles.selectedTab]}
                        onPress={() => handlePress(item.id)}
                        activeOpacity={0.8}
                    >
                        <View style={styles.tabContent}>
                            {item.icon && (
                                <Image
                                    source={item.icon}
                                    style={[
                                        styles.icon,
                                        selected === item.id && styles.activeIcon,
                                    ]}
                                    resizeMode="contain"
                                />
                            )}
                            <Text
                                style={[
                                    styles.tabText,
                                    selected === item.id && styles.selectedText,
                                ]}
                            >
                                {item.label}
                            </Text>
                        </View>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>
    );
};

export default SelectableTabs;

const styles = StyleSheet.create({
    container: {
        marginHorizontal: ScaleFont(16),
        marginTop: ScaleFont(25),
    },
    scrollContainer: {
        flexDirection: "row",
        alignItems: "center",
    },
    tab: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: ScaleFont(1),
        borderColor: AppColors.blue_007,
        borderRadius: ScaleFont(10),
        paddingHorizontal: ScaleFont(14),
        paddingVertical: ScaleFont(8),
        marginRight: ScaleFont(10),
        backgroundColor: AppColors.white,
    },
    selectedTab: {
        backgroundColor: AppColors.blue_002,
        borderColor: AppColors.blue_015,
    },
    tabContent: {
        flexDirection: "row",
        alignItems: "center",
        gap: ScaleFont(3),
    },
    icon: {
        width: ScaleFont(16),
        height: ScaleFont(16),
        marginRight: ScaleFont(6),
        tintColor: AppColors.black_014,
    },
    activeIcon: {
        tintColor: AppColors.blue_004, // same tone as active text
    },
    tabText: {
        marginTop: ScaleFont(2),
        color: AppColors.blue_004,
        fontSize: ScaleFont(12),
        fontFamily: Fonts.PoppinsRegular,
    },
    selectedText: {
        fontFamily: Fonts.PoppinsMedium,
        color: AppColors.blue_004,
    },
});
