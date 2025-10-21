import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    Modal,
    TouchableOpacity,
    StyleSheet,
    Dimensions,
    FlatList,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { Fonts } from "../../common/Fonts";
import { ScaleFont } from "../../common/ScaleFonts";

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

    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth();

    const months = [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
    ];

    const getYearRange = () =>
        Array.from({ length: 10 }, (_, i) => yearRangeStart + i);

    useEffect(() => {
        if (isVisible) {
            setMode("month");
            setSelectedYear(initialYear);
            setYearRangeStart(Math.floor(initialYear / 10) * 10);
        }
    }, [isVisible]);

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
        if (mode === "month") {
            const prevYear = selectedYear - 1;
            if (prevYear >= currentYear) setSelectedYear(prevYear);
        } else {
            const prevRange = yearRangeStart - 10;
            if (prevRange + 9 >= currentYear) setYearRangeStart(prevRange);
        }
    };

    const handleArrowRight = () => {
        if (mode === "month") {
            setSelectedYear(selectedYear + 1);
        } else {
            setYearRangeStart(yearRangeStart + 10);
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
                            <Icon name="close" size={24} color="#000" />
                        </TouchableOpacity>
                    </View>

                    {/* Header Title */}
                    <Text style={styles.headerMainTitle}>Select travel date</Text>

                    {/* Year Header */}
                    <View style={styles.header}>
                        <TouchableOpacity onPress={handleArrowLeft}>
                            <Icon name="chevron-left" size={28} color="#000" />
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

                        <TouchableOpacity onPress={handleArrowRight}>
                            <Icon name="chevron-right" size={28} color="#000" />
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
                                        key={month}
                                        disabled={isDisabled}
                                        onPress={() => handleMonthPress(i)}
                                        style={[
                                            styles.monthItem,
                                            {
                                                opacity: isDisabled ? 0.4 : 1,
                                            },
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
                            renderItem={({ item }) => {
                                const isDisabled = item < currentYear;
                                return (
                                    <TouchableOpacity
                                        disabled={isDisabled}
                                        onPress={() => handleYearPress(item)}
                                        style={styles.yearItem}
                                    >
                                        <Text
                                            style={[
                                                styles.yearText,
                                                { color: isDisabled ? "#A0A5B6" : "#494E50" }, // ✅ Added color condition
                                            ]}
                                        >
                                            {item}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            }}
                        />

                    )}

                    {/* Disabled Continue Button (for design consistency) */}
                    <View
                        style={[
                            styles.continueButton,
                            { backgroundColor: "#D3D3D3" },
                        ]}
                    >
                        <Text style={styles.continueText}>Continue</Text>
                    </View>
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
    },
    monthText: {
        fontFamily: Fonts.PoppinsRegular,
        fontSize: ScaleFont(14),
        textAlign: "center",
    },
    yearItem: {
        flex: 1,
        margin: ScaleFont(8),
        paddingVertical: ScaleFont(12),
        alignItems: "center",
        borderRadius: ScaleFont(10),
    },
    yearText: {
        fontFamily: Fonts.PoppinsRegular,
        fontSize: ScaleFont(14),
        color: "#494E50",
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
