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
    TouchableWithoutFeedback,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { Fonts } from "../../common/Fonts";
import { ScaleFont } from "../../common/ScaleFonts";
import { useTranslation } from "react-i18next";
import i18n from "../../assets/i18n/i18n";
import { Images } from "../../assets/images";
import { AppColors } from "../../common/Colors";

type MonthYearPickerModalProps = {
    isVisible: boolean;
    initialMonth?: number;
    initialYear?: number;
    onClose: () => void;
    onSelect: (month: number, year: number) => void;
    minYear?: number; // Minimum year allowed
    maxYear?: number; // Maximum year allowed
    allowPastYears?: boolean; // Whether to allow navigating to past years
    allowFutureYears?: boolean; // Whether to allow navigating to future years
};

const MonthYearPickerModal: React.FC<MonthYearPickerModalProps> = ({
    isVisible,
    initialMonth = new Date().getMonth(),
    initialYear = new Date().getFullYear(),
    onClose,
    onSelect,
    minYear,
    maxYear,
    allowPastYears = false, // Default to false for backward compatibility
    allowFutureYears = true, // Default to true for backward compatibility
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
    
    // Determine effective min and max years
    const effectiveMinYear = minYear !== undefined ? minYear : (allowPastYears ? 1900 : currentYear);
    const effectiveMaxYear = maxYear !== undefined ? maxYear : (allowFutureYears ? currentYear + 50 : currentYear);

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

    const getYearRange = () => {
        const years = Array.from({ length: 10 }, (_, i) => yearRangeStart + i);
        // Filter years to only include those within the allowed range
        return years.filter(year => year >= effectiveMinYear && year <= effectiveMaxYear);
    };

    useEffect(() => {
        if (isVisible) {
            setMode("month");
            setSelectedYear(initialYear);
            setYearRangeStart(Math.floor(initialYear / 10) * 10);
        }
    }, [isVisible, initialYear]);

    const handleYearPress = (year: number) => {
        // Check if year is within allowed range
        if (year < effectiveMinYear || year > effectiveMaxYear) return;
        // If past years not allowed and year is before current year, prevent selection
        if (!allowPastYears && year < currentYear) return;
        // If future years not allowed and year is after current year, prevent selection
        if (!allowFutureYears && year > currentYear) return;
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
                const nextYear = selectedYear + 1;
                if (nextYear <= effectiveMaxYear && (allowFutureYears || nextYear <= currentYear)) {
                    setSelectedYear(nextYear);
                }
            } else {
                const nextRange = yearRangeStart + 10;
                if (nextRange <= effectiveMaxYear) {
                    setYearRangeStart(nextRange);
                }
            }
        } else {
            // LTR: left arrow = backward (previous)
            if (mode === "month") {
                const prevYear = selectedYear - 1;
                if (prevYear >= effectiveMinYear && (allowPastYears || prevYear >= currentYear)) {
                    setSelectedYear(prevYear);
                }
            } else {
                const prevRange = yearRangeStart - 10;
                if (prevRange >= effectiveMinYear - 9) {
                    setYearRangeStart(prevRange);
                }
            }
        }
    };

    const handleArrowRight = () => {
        if (isRTL) {
            // RTL: right arrow = backward (previous)
            if (mode === "month") {
                const prevYear = selectedYear - 1;
                if (prevYear >= effectiveMinYear && (allowPastYears || prevYear >= currentYear)) {
                    setSelectedYear(prevYear);
                }
            } else {
                const prevRange = yearRangeStart - 10;
                if (prevRange >= effectiveMinYear - 9) {
                    setYearRangeStart(prevRange);
                }
            }
        } else {
            // LTR: right arrow = forward (next)
            if (mode === "month") {
                const nextYear = selectedYear + 1;
                if (nextYear <= effectiveMaxYear && (allowFutureYears || nextYear <= currentYear)) {
                    setSelectedYear(nextYear);
                }
            } else {
                const nextRange = yearRangeStart + 10;
                if (nextRange <= effectiveMaxYear) {
                    setYearRangeStart(nextRange);
                }
            }
        }
    };

    // Check if arrows should be disabled
    const isLeftArrowDisabled = () => {
        if (isRTL) {
            // RTL: left arrow goes forward (next)
            if (mode === "month") {
                const nextYear = selectedYear + 1;
                return nextYear > effectiveMaxYear || (!allowFutureYears && nextYear > currentYear);
            } else {
                return yearRangeStart + 10 > effectiveMaxYear;
            }
        } else {
            // LTR: left arrow goes backward (previous)
            if (mode === "month") {
                const prevYear = selectedYear - 1;
                return prevYear < effectiveMinYear || (!allowPastYears && prevYear < currentYear);
            } else {
                return yearRangeStart - 10 < effectiveMinYear - 9;
            }
        }
    };

    const isRightArrowDisabled = () => {
        if (isRTL) {
            // RTL: right arrow goes backward (previous)
            if (mode === "month") {
                const prevYear = selectedYear - 1;
                return prevYear < effectiveMinYear || (!allowPastYears && prevYear < currentYear);
            } else {
                return yearRangeStart - 10 < effectiveMinYear - 9;
            }
        } else {
            // LTR: right arrow goes forward (next)
            if (mode === "month") {
                const nextYear = selectedYear + 1;
                return nextYear > effectiveMaxYear || (!allowFutureYears && nextYear > currentYear);
            } else {
                return yearRangeStart + 10 > effectiveMaxYear;
            }
        }
    };

    const years = getYearRange();

    return (
        <Modal visible={isVisible} transparent animationType="none">
            <TouchableWithoutFeedback onPress={onClose}>
                <View style={styles.overlay}>
                    <View style={styles.modalContent}>
                        {/* Floating Close Button */}
                        <View style={styles.closeWrapper}>
                            <TouchableOpacity style={styles.closeCircle} onPress={onClose}>
                                <Icon name="close" size={24} color={AppColors.black} />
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
                                    source={Images.dateLeftArrowIcon}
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
                                    source={Images.dateRightArrowIcon}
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
                                                        color: isDisabled ? AppColors.black_026 : AppColors.black_021,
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
                                    // Disable year if it's outside the allowed range
                                    const isDisabled = 
                                        item < effectiveMinYear || 
                                        item > effectiveMaxYear ||
                                        (!allowPastYears && item < currentYear) ||
                                        (!allowFutureYears && item > currentYear);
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
                                                    { color: isDisabled ? AppColors.black_026 : AppColors.black_021 },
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
            </TouchableWithoutFeedback>
        </Modal>
    );
};

const { height } = Dimensions.get("window");

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: AppColors.black_066,
        justifyContent: "flex-end",
    },
    modalContent: {
        backgroundColor: AppColors.white,
        borderTopLeftRadius: ScaleFont(20),
        borderTopRightRadius: ScaleFont(20),
        paddingVertical: ScaleFont(25),
        paddingHorizontal: ScaleFont(20),
        maxHeight: height * 0.8,
    },
    arrowIcon: {
        width: 30,
        height: 30,
        tintColor: AppColors.blue_004,
    },
    closeWrapper: {
        alignItems: "center",
        position: "absolute",
        top: -ScaleFont(45),
        left: ScaleFont(0),
        right: ScaleFont(0),
    },
    closeCircle: {
        backgroundColor: AppColors.white,
        width: ScaleFont(33.67),
        height: ScaleFont(33.67),
        borderRadius: ScaleFont(21),
        alignItems: "center",
        justifyContent: "center",
        shadowColor: AppColors.black,
        shadowOffset: { width: ScaleFont(0), height: ScaleFont(3) },
        shadowOpacity: ScaleFont(0.3),
        shadowRadius: ScaleFont(3),
        elevation: ScaleFont(5),
    },
    headerMainTitle: {
        fontFamily: Fonts.PoppinsSemiBold,
        fontSize: ScaleFont(16),
        color: AppColors.blue_004,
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
        color: AppColors.black_021,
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
        borderColor:AppColors.black_016,
        elevation: ScaleFont(3),
    },
    continueText: {
        color: AppColors.white,
        textAlign: "center",
        fontSize: ScaleFont(14),
        fontFamily: Fonts.PoppinsMedium,
    },
});

export default MonthYearPickerModal;
