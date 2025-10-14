import React from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity, ImageSourcePropType } from "react-native";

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
    return (
        <View style={styles.docsCard}>
            <Text style={styles.docsTitle}>Documents required</Text>

            {documents.map((item) => (
                <View key={item.id} style={styles.docItem}>
                    <Image source={item.icon} style={styles.docIcon} />
                    <View>
                        <Text style={styles.docName}>{item.name}</Text>
                        <Text style={styles.docDesc}>{item.desc}</Text>
                    </View>
                </View>
            ))}

            <TouchableOpacity>
                <Text style={styles.viewAllText}>View all</Text>
            </TouchableOpacity>
        </View>
    );
};

export default DocumentsRequiredCard;

const styles = StyleSheet.create({
    docsCard: {
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 16,
        marginTop: 20,
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    docsTitle: {
        fontSize: 16,
        fontWeight: "600",
        marginBottom: 10,
    },
    docItem: {
        flexDirection: "row",
        alignItems: "center",
        marginVertical: 8,
    },
    docIcon: {
        width: 32,
        height: 32,
        marginRight: 10,
    },
    docName: {
        fontSize: 14,
        fontWeight: "500",
        color: "#1F2937",
    },
    docDesc: {
        fontSize: 12,
        color: "#6B7280",
    },
    viewAllText: {
        color: "#007AFF",
        textAlign: "center",
        marginTop: 10,
        fontWeight: "500",
    },
});
