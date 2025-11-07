import React, { useState, useEffect, useMemo } from "react";
import {
    View,
    Text,
    Modal,
    TouchableOpacity,
    StyleSheet,
    Dimensions,
    FlatList,
    Image,
    I18nManager,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { Fonts } from "../../common/Fonts";
import { ScaleFont } from "../../common/ScaleFonts";
import { useTranslation } from "react-i18next";
import i18n from "../../assets/i18n/i18n";

type MonthYearPickerModalProps = {
    isVisible: boolean;
    initialMonth?: number;
    initialYear?: number;
    onClose: () => void;
    onSelect: (month: number, year: number) => void;
};

const MonthYearPickerModal: React.FC<MonthYearPickerModalProps> = ({
    isVisible,
    initialMonth = new Date().getMonth(),
    initialYear = new Date().getFullYear(),
    onClose,
    onSelect,
}) => {
    const [mode, setMode] = useState<"month" | "year">("month");
    const [selectedYear, setSelectedYear] = useState(initialYear);
    const [yearRangeStart, setYearRangeStart] = useState(
        Math.floor(initialYear / 10) * 10
    );
    const { t } = useTranslation();
    const isRTL = I18nManager.isRTL;
    const currentLanguage = i18n.language || 'en';

    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth();

    // Month names based on language - memoized for performance
    const months = useMemo(() => {
        if (currentLanguage === 'ar') {
            return [
                "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
                "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"
            ];
        }
        return [
            "January", "February", "March", "April", "May", "June",
            "July", "August", "September", "October", "November", "December"
        ];
    }, [currentLanguage]);

    const getYearRange = () =>
        Array.from({ length: 10 }, (_, i) => yearRangeStart + i);

    useEffect(() => {
        if (isVisible) {
            setMode("month");
            setSelectedYear(initialYear);
            setYearRangeStart(Math.floor(initialYear / 10) * 10);
        }
    }, [isVisible, initialYear]);

    const handleYearPress = (year: number) => {
        if (year < currentYear) return;
        setSelectedYear(year);
        setMode("month");
    };

    const handleMonthPress = (monthIndex: number) => {
        if (selectedYear === currentYear && monthIndex < currentMonth) return;
        onSelect(monthIndex, selectedYear); // instantly update calendar
        onClose(); // auto-close
    };

    const handleArrowLeft = () => {
        if (isRTL) {
            // RTL: left arrow = forward (next)
            if (mode === "month") {
                setSelectedYear(selectedYear + 1);
            } else {
                setYearRangeStart(yearRangeStart + 10);
            }
        } else {
            // LTR: left arrow = backward (previous)
            if (mode === "month") {
                const prevYear = selectedYear - 1;
                if (prevYear >= currentYear) setSelectedYear(prevYear);
            } else {
                const prevRange = yearRangeStart - 10;
                if (prevRange + 9 >= currentYear) setYearRangeStart(prevRange);
            }
        }
    };

    const handleArrowRight = () => {
        if (isRTL) {
            // RTL: right arrow = backward (previous)
            if (mode === "month") {
                const prevYear = selectedYear - 1;
                if (prevYear >= currentYear) setSelectedYear(prevYear);
            } else {
                const prevRange = yearRangeStart - 10;
                if (prevRange + 9 >= currentYear) setYearRangeStart(prevRange);
            }
        } else {
            // LTR: right arrow = forward (next)
            if (mode === "month") {
                setSelectedYear(selectedYear + 1);
            } else {
                setYearRangeStart(yearRangeStart + 10);
            }
        }
    };

    // Check if arrows should be disabled
    const isLeftArrowDisabled = () => {
        if (isRTL) {
            // RTL: left arrow goes forward, never disabled
            return false;
        } else {
            // LTR: left arrow goes backward
            if (mode === "month") {
                return selectedYear <= currentYear;
            } else {
                return yearRangeStart <= Math.floor(currentYear / 10) * 10;
            }
        }
    };

    const isRightArrowDisabled = () => {
        if (isRTL) {
            // RTL: right arrow goes backward
            if (mode === "month") {
                return selectedYear <= currentYear;
            } else {
                return yearRangeStart <= Math.floor(currentYear / 10) * 10;
            }
        } else {
            // LTR: right arrow goes forward, never disabled
            return false;
        }
    };

    const years = getYearRange();

    return (
        <Modal visible={isVisible} transparent animationType="slide">
            <View style={styles.overlay}>
                <View style={styles.modalContent}>
                    {/* Floating Close Button */}
                    <View style={styles.closeWrapper}>
                        <TouchableOpacity style={styles.closeCircle} onPress={onClose}>
                            <Icon name="close" size={24} color="#000000" />
                        </TouchableOpacity>
                    </View>

                    {/* Header Title */}
                    <Text style={styles.headerMainTitle}>{t('select_travel_date')}</Text>

                    {/* Year Header */}
                    <View style={styles.header}>
                        <TouchableOpacity 
                            onPress={handleArrowLeft}
                            disabled={isLeftArrowDisabled()}
                            style={{ opacity: isLeftArrowDisabled() ? 0.3 : 1 }}
                        >
                            <Image
                                source={require('../../assets/date_left_arrow.png')}
                                style={[
                                    styles.arrowIcon,
                                    isRTL && { transform: [{ scaleX: -1 }] }
                                ]}
                                resizeMode="contain"
                            />
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={() =>
                                setMode(mode === "month" ? "year" : "month")
                            }
                        >
                            <Text style={styles.headerTitle}>
                                {mode === "month"
                                    ? `${selectedYear}`
                                    : `${yearRangeStart} – ${yearRangeStart + 9}`}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity 
                            onPress={handleArrowRight}
                            disabled={isRightArrowDisabled()}
                            style={{ opacity: isRightArrowDisabled() ? 0.3 : 1 }}
                        >
                            <Image
                                source={require('../../assets/date_right_arrow.png')}
                                style={[
                                    styles.arrowIcon,
                                    isRTL && { transform: [{ scaleX: -1 }] }
                                ]}
                                resizeMode="contain"
                            />
                        </TouchableOpacity>
                    </View>

                    {/* Month / Year Grid */}
                    {mode === "month" ? (
                        <View style={styles.monthGrid}>
                            {months.map((month, i) => {
                                const isDisabled =
                                    selectedYear === currentYear && i < currentMonth;
                                return (
                                    <TouchableOpacity
                                        key={`${month}-${i}`}
                                        disabled={isDisabled}
                                        onPress={() => handleMonthPress(i)}
                                        style={[
                                            styles.monthItem,
                                            isDisabled && styles.monthItemDisabled,
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                styles.monthText,
                                                {
                                                    color: isDisabled ? "#A0A5B6" : "#494E50",
                                                },
                                            ]}
                                        >
                                            {month}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    ) : (
                        <FlatList
                            data={years}
                            keyExtractor={(item) => item.toString()}
                            numColumns={3}
                            scrollEnabled={false}
                            contentContainerStyle={styles.yearListContainer}
                            renderItem={({ item }) => {
                                const isDisabled = item < currentYear;
                                return (
                                    <TouchableOpacity
                                        disabled={isDisabled}
                                        onPress={() => handleYearPress(item)}
                                        style={[
                                            styles.yearItem,
                                            isDisabled && styles.yearItemDisabled,
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                styles.yearText,
                                                { color: isDisabled ? "#A0A5B6" : "#494E50" },
                                            ]}
                                        >
                                            {item}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            }}
                        />
                    )}
                </View>
            </View> 
        </Modal>
    );
};

const { height } = Dimensions.get("window");

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.5)",
        justifyContent: "flex-end",
    },
    modalContent: {
        backgroundColor: "#fff",
        borderTopLeftRadius: ScaleFont(20),
        borderTopRightRadius: ScaleFont(20),
        paddingVertical: ScaleFont(25),
        paddingHorizontal: ScaleFont(20),
        maxHeight: height * 0.8,
    },
    arrowIcon: {
        width: 30,
        height: 30,
        tintColor: "#003669",
    },
    closeWrapper: {
        alignItems: "center",
        position: "absolute",
        top: -ScaleFont(45),
        left: ScaleFont(0),
        right: ScaleFont(0),
    },
    closeCircle: {
        backgroundColor: "#fff",
        width: ScaleFont(33.67),
        height: ScaleFont(33.67),
        borderRadius: ScaleFont(21),
        alignItems: "center",
        justifyContent: "center",
        shadowColor: "#000",
        shadowOffset: { width: ScaleFont(0), height: ScaleFont(3) },
        shadowOpacity: ScaleFont(0.3),
        shadowRadius: ScaleFont(3),
        elevation: ScaleFont(5),
    },
    headerMainTitle: {
        fontFamily: Fonts.PoppinsSemiBold,
        fontSize: ScaleFont(16),
        color: "#003669",
        marginLeft: ScaleFont(8),
        marginBottom: ScaleFont(30),
        textAlign:'left'
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: ScaleFont(20),
        paddingHorizontal: ScaleFont(15),
    },
    headerTitle: {
        fontFamily: Fonts.PoppinsMedium,
        fontSize: ScaleFont(14),
        color: "#494E50",
    },
    monthGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
        marginTop: ScaleFont(5),
        marginBottom: ScaleFont(30),
    },
    monthItem: {
        width: "30%",
        marginVertical: ScaleFont(15),
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: ScaleFont(8),
        borderRadius: ScaleFont(8),
    },
    monthItemDisabled: {
        opacity: 0.4,
    },
    monthText: {
        fontFamily: Fonts.PoppinsRegular,
        fontSize: ScaleFont(14),
        textAlign: "center",
    },
    yearListContainer: {
        marginTop: ScaleFont(5),
        marginBottom: ScaleFont(30),
    },
    yearItem: {
        flex: 1,
        margin: ScaleFont(8),
        paddingVertical: ScaleFont(12),
        alignItems: "center",
        justifyContent: "center",
        borderRadius: ScaleFont(10),
    },
    yearItemDisabled: {
        opacity: 0.4,
    },
    yearText: {
        fontFamily: Fonts.PoppinsRegular,
        fontSize: ScaleFont(14),
        textAlign: "center",
    },
    continueButton: {
        width: "100%",
        paddingVertical: ScaleFont(16),
        borderRadius: ScaleFont(10),
        marginTop: ScaleFont(25),
        borderBottomWidth: ScaleFont(6),
        borderColor:"#7e7e7e",
        elevation: ScaleFont(3),
    },
    continueText: {
        color: "#fff",
            textAlign: "center",
            fontSize: ScaleFont(14),
            fontFamily: Fonts.PoppinsMedium,
    },
});

export default MonthYearPickerModal;
