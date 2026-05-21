import React from "react";
import {
    View,
    Text,
    FlatList,
    StyleSheet,
    Dimensions,
    Image,
    TouchableOpacity,
} from "react-native";
import DestinationCard from "./DestinationCard";
import { Fonts } from "../../common/Fonts";
import { ScaleFont } from "../../common/ScaleFonts";
import { useTranslation } from "react-i18next";
import { Images } from "../../assets/images";
import { AppColors } from "../../common/Colors";

const { width } = Dimensions.get("window");

interface Destination {
    id: string;
    name: string;
    price: string;
    time: string;
    image: string;
    visaType?: string;
    isEarliest?: boolean;
}

interface Country {
    name: string;
    flag: string;
    nationality?: string;
    residency?: string;
}

interface Props {
    data: Destination[];
    nationality: Country | null;
    residency: Country | null;
    onEditPress?: () => void; // 👈 optional callback for pencil icon
    module: string | null;
    onCardPress?: (item: Destination) => void; // 👈 callback for card press
    emptyText?: string;
}

const CARD_MARGIN = 8;
const CARD_WIDTH = (width - 16 * 2 - CARD_MARGIN) / 2;

const DestinationGrid: React.FC<Props> = ({
    data,
    nationality,
    residency,
    onEditPress,
    module,
    onCardPress,
    emptyText,
}) => {
    const { t } = useTranslation();

    return (
        <View style={styles.container}>
            {/* ==== Nationality & Residency Info ==== */}
            {module!=="NationalityWidget" &&
            <View style={styles.infoContainer}>
                {/* === Top Line === */}
                <View style={styles.topRow}>
                    <Text style={styles.label}>{t('based_on_your_nationality_&_residency')}</Text>
                    <Text style={styles.dot}> • </Text>
                    <Text style={styles.count}>{data.length} {t('destinations')}</Text>
                </View>

                {/* === Bottom Line === */}
                <View style={styles.bottomRow}>
                    <View style={styles.leftRow}>
                        {nationality && (
                            <View style={styles.inline}>
                                {nationality.flag && (
                                    <Image
                                        source={{ uri: nationality.flag }}
                                        style={styles.flagImage}
                                        resizeMode="stretch"
                                    />
                                )}
                                <Text style={styles.text}>{nationality.name || nationality.nationality} {t('passport')}</Text>
                            </View>
                        )}

                        {nationality && residency && <Text style={styles.flagDot}> • </Text>}

                        {residency && (
                            <View style={styles.inline}>
                                {residency.flag && (
                                    <Image
                                        source={{ uri: residency.flag }}
                                        style={styles.flagImage}
                                        resizeMode="stretch"
                                    />
                                )}
                                <Text style={styles.text}>{t('resident_in')} {residency.name || residency.residency}</Text>
                            </View>
                        )}
                    </View>

                    {/* ✏️ Pencil icon aligned to right & now pressable */}
                    <TouchableOpacity
                        testID="destination-grid-edit-button"
                        activeOpacity={0.7}
                        onPress={onEditPress}
                        hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                    >
                        <Image
                            source={Images.pencilIcon}
                            style={styles.pencilIcon}
                            resizeMode="contain"
                        />
                    </TouchableOpacity>
                </View>
            </View>
}
            {/* ==== Scrollable Cards ==== */}
            <FlatList
                data={data}
                numColumns={2}
                keyExtractor={(item) => item.id}
                columnWrapperStyle={{ justifyContent: "space-between" }}
                renderItem={({ item }) => (
                    <View style={styles.cardContainer}>
                        <DestinationCard
                            image={item.image}
                            name={item.name}
                            price={item.price}
                            time={item.time}
                            width={CARD_WIDTH}
                            module={module ?? ''}
                            isEarliest={item.isEarliest}
                            onPress={onCardPress ? () => onCardPress(item) : undefined}
                        />
                    </View>
                )}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    emptyText ? (
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyText}>{emptyText}</Text>
                        </View>
                    ) : null
                }
                style={{ flexGrow: 0 }}
            />
        </View>
    );
};

export default DestinationGrid;

const styles = StyleSheet.create({
    container: {
        marginHorizontal: ScaleFont(16),
        flex: 1,
        marginTop: ScaleFont(15),
    },
    infoContainer: {
        marginBottom: ScaleFont(10),
    },
    topRow: {
        flexDirection: "row",
        alignItems: "center",
        flexWrap: "wrap",
    },
    bottomRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between", // ✅ keeps pencil to right
        marginTop: -ScaleFont(4),
    },
    leftRow: {
        flexDirection: "row",
        alignItems: "center",
        flexWrap: "wrap",
        flexShrink: 1,
    },
    label: {
        color: AppColors.blue_003,
        fontSize: ScaleFont(10),
        fontFamily: Fonts.PoppinsRegular
    },
    count: {
        color: AppColors.white_004,
        fontSize: ScaleFont(10),
        fontFamily: Fonts.PoppinsRegular
    },
    dot: {
        color: AppColors.black_003,
        transform: [{ translateY: -2 }],
        marginHorizontal: -ScaleFont(2),
        fontSize: ScaleFont(24),
    },
    flagDot: {
        color: AppColors.blue_003,
        marginHorizontal: ScaleFont(1),
        fontSize: ScaleFont(15),
    },
    inline: {
        flexDirection: "row",
        alignItems: "center",
    },
    flagImage: {
        width: ScaleFont(10),
        height: ScaleFont(10),
        borderRadius: ScaleFont(6),
        marginRight: ScaleFont(4),
    },
    text: {
        fontSize: ScaleFont(10),
        marginTop: ScaleFont(2),
        color: AppColors.blue_003,
        fontFamily: Fonts.PoppinsRegular
    },
    pencilIcon: {
        width: ScaleFont(13),
        height: ScaleFont(13),
        marginRight: ScaleFont(5),
        tintColor: AppColors.blue_015,
    },
    cardContainer: {
        marginBottom: ScaleFont(10),
    },
    listContent: {
        paddingBottom: ScaleFont(60),
        paddingTop: ScaleFont(10),
    },
    emptyContainer: {
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: ScaleFont(100),
        paddingHorizontal: ScaleFont(10),
    },
    emptyText: {
        color: AppColors.white_004,
        fontSize: ScaleFont(14),
        fontFamily: Fonts.PoppinsMedium,
        textAlign: "center",
    },
});
