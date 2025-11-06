//InfoNote final

import React, { ReactNode } from "react";
import { View, StyleSheet, Image, Text } from "react-native";
import { ScaleFont } from '../../../common/ScaleFonts';
import { Fonts } from '../../../common/Fonts';

interface InfoNoteProps {
    text: string; // message text
    icon?: any;   // optional icon source
    iconSize?: number;
}

const DocumentInfoNote: React.FC<InfoNoteProps> = ({ text, icon, iconSize }) => {
    return (
        <View style={styles.noteContainer}>
            {/* Document Icon Container */}
            <View style={styles.iconCircle}>
                <Image
                    source={icon} // 👈 replace with your document icon
                    style={[
                        styles.icon,
                        { width: ScaleFont(iconSize || 14), height: ScaleFont(iconSize || 14) }
                    ]}
                />
            </View>

            {/* Info Text */}
            <Text style={styles.noteText}>{text}</Text>
        </View>
    );
};

export default DocumentInfoNote;

const styles = StyleSheet.create({
    noteContainer: {
        flexDirection: "row",
        alignItems: "flex-start",
        backgroundColor: "#E8F2FF", // soft blue background
        borderRadius: ScaleFont(12),
        padding: ScaleFont(10),
        marginBottom: ScaleFont(20),
        width: "100%", // 👈 same width as upload container
    },
    iconCircle: {
        width: ScaleFont(30),
        height: ScaleFont(30),
        borderRadius: ScaleFont(20),
        backgroundColor: "#FFFFFF", // inner white
        borderWidth: ScaleFont(3),
        borderColor: "#BBD7FF", // light blue border
        justifyContent: "center",
        alignItems: "center",
        marginRight: ScaleFont(10),
        marginBottom: ScaleFont(10)
    },
    icon: {
        width: ScaleFont(14),
        height: ScaleFont(14),
        resizeMode: "contain",
    },
    noteText: {
        flex: 1,
        color: "#2E3A59",
        fontSize: ScaleFont(12),
        lineHeight: ScaleFont(20),
        fontFamily: Fonts.PoppinsRegular
    },
});
