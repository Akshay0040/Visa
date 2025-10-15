import React, { useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ImageSourcePropType,
} from "react-native";
import { ScaleFont } from "../../common/ScaleFonts";
import { Fonts } from "../../common/Fonts";

interface DocumentItem {
    id: string;
    name: string;
    desc: string;
    icon: ImageSourcePropType;
}

interface Props {
    documents: DocumentItem[];
}

const DocumentsRequiredCard: React.FC<Props> = ({ documents }) => {
    const [showAll, setShowAll] = useState(false);

    const displayedDocs = showAll ? documents : documents.slice(0, 3);
    const totalDocs = documents.length;

    return (
        <View style={styles.docsCard}>
            <Text style={styles.docsTitle}>Documents required</Text>

            {displayedDocs.map((item) => (
                <View key={item.id} style={styles.docItem}>
                    <Image source={item.icon} style={styles.docIcon} />
                    <View>
                        <Text style={styles.docName}>{item.name}</Text>
                        <Text style={styles.docDesc}>{item.desc}</Text>
                    </View>
                </View>
            ))}

            {totalDocs > 3 && (
                <TouchableOpacity onPress={() => setShowAll(!showAll)} activeOpacity={0.8}>
                    <View style={styles.viewAllContainer}>
                        <Text style={styles.viewAllText}>
                            {showAll
                                ? "View less"
                                : `View all ${totalDocs} documents`}
                        </Text>
                    </View>
                </TouchableOpacity>
            )}
        </View>
    );
};

export default DocumentsRequiredCard;

const styles = StyleSheet.create({
    docsCard: {
        backgroundColor: "#fff",
        borderRadius: ScaleFont(20),
        borderWidth: ScaleFont(2),
        borderColor: "#F2F2F8",
        marginTop: ScaleFont(20),
        overflow: "hidden", 
    },
    docsTitle: {
        fontSize: ScaleFont(16),
        marginTop: ScaleFont(20),
        color: "#00366B",
        fontFamily: Fonts.PoppinsMedium,
        paddingHorizontal: ScaleFont(16),
    },
    docItem: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: ScaleFont(20),
        marginVertical: ScaleFont(8),
        paddingHorizontal: ScaleFont(16),
    },
    docIcon: {
        width: ScaleFont(40),
        height: ScaleFont(40),
        marginRight: ScaleFont(20),
    },
    docName: {
        fontSize: ScaleFont(12),
        color: "#00366B",
        fontFamily: Fonts.PoppinsMedium,
    },
    docDesc: {
        fontSize: ScaleFont(12),
        color: "#54595E",
        fontFamily: Fonts.PoppinsRegular,
    },
    viewAllContainer: {
        backgroundColor: "#E6F2FF4D",
        borderTopWidth: ScaleFont(2),
        borderTopColor: "#F2F2F8",
        paddingVertical: ScaleFont(16),
        borderBottomLeftRadius: ScaleFont(15),
        borderBottomRightRadius: ScaleFont(15),
        alignItems: "center",
        justifyContent: "center",
    },
    viewAllText: {
        color: "#0080FF",
        fontFamily: Fonts.PoppinsMedium,
        fontSize: ScaleFont(12),
    },
});
