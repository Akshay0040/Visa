import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    Image,
    FlatList,
    StyleSheet,
    TouchableOpacity,
} from 'react-native';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import ApiService from '../../services/ApiService';
import TopDestinationsSkeleton from '../skeletons/TopDestinationsSkeleton';


interface DestinationItem {
    id: string;
    image: string;
    visaType?: string;
    country: string;
    price: number;
    duration: string;
}

// Utility: split array into chunks of given size
const chunkArray = (arr: DestinationItem[], size: number) => {
    const result: DestinationItem[][] = [];
    for (let i = 0; i < arr.length; i += size) {
        result.push(arr.slice(i, i + size));
    }
    return result;
};
const backgroundImage = require("../../assets/rectangle_background.png"); // your background image

const TopDestinations = () => {
    const destinations1: DestinationItem[] = [
        {
            id: '1',
            country: 'France',
            image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80',
            visaType: 'Sticker visa',
            price: 2100,
            duration: '3 days',
        },
        {
            id: '2',
            country: 'India',
            image: 'https://www.envoyage.com/sites/default/files/styles/full_size/public/Dest_Germany_Landing.jpg?itok=y07g1pPo',
            visaType: 'E-visa',
            price: 2100,
            duration: '10 days',
        },
        {
            id: '3',
            country: 'Germany',
            image: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=800&q=80',
            visaType: 'E-visa',
            price: 2100,
            duration: '9 days',
        },
        {
            id: '4',
            country: 'UK',
            image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80',
            visaType: '',
            price: 2100,
            duration: '7 days',
        },
        {
            id: '5',
            country: 'USA',
            image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80',
            visaType: '',
            price: 2100,
            duration: '7 days',
        },
    ];
    const [destinations, setDestinations] = useState<DestinationItem[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        // 1️⃣ Use JSON to set destinations
        // const mappedData: DestinationItem[] = topDestinationsJson.Response.map(
        //   (item: any, index: number) => ({
        //     id: item.IsoCode2 || index.toString(),
        //     country: item.Name,
        //     image: item.Images?.[0]?.Filename
        //       ? `https://your-base-url.com/images/${item.Images[0].Filename}` // replace with your real base URL
        //       : 'https://via.placeholder.com/300',
        //     visaType: item.Type === 'COUNTRY' ? 'E-Visa' : undefined,
        //     price: 2100, // static price
        //     duration: `${item.GetVisaDays} ${item.Unit?.toLowerCase() || 'days'}`,
        //   })
        // );

        // setDestinations(mappedData);
        setDestinations(destinations1);
        setLoading(false);

        // 2️⃣ Optional: fetch API and replace later
        // fetchTopDestinations();

    }, []);

    const fetchTopDestinations = async () => {
        try {
            setLoading(true);
            const geoResultq: any = await ApiService.request(
                `destination/topdestinations?entityId=1&count=5`,
                "",
                "GET"
            );
            if (geoResultq?.Context?.StatusCode === 200 && Array.isArray(geoResultq.Response)) {
                console.log("####geoResultq", geoResultq)
                const apiMapped = geoResultq.Response.map((item: any, index: number) => ({
                    id: item.IsoCode2 || index.toString(),
                    country: item.Name,
                    image: item.Images?.[0]?.Filename
                        ? `https://your-base-url.com/images/${item.Images[0].Filename}`
                        : 'https://via.placeholder.com/300',
                    visaType: item.Type === 'COUNTRY' ? 'E-Visa' : undefined,
                    price: 2100,
                    duration: `${item.GetVisaDays} ${item.Unit?.toLowerCase() || 'days'}`,
                }));
                setDestinations(apiMapped);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const chunks = chunkArray(destinations, 2); // 2 cards per column

    const renderColumn = ({ item }: { item: DestinationItem[] }) => (
        <View style={styles.column}>
            {item.map((dest) => (
                <TouchableOpacity key={dest.id} style={styles.card}>
                    <Image source={{ uri: dest.image }} style={styles.image} />
                    {dest.visaType && (
                        <View style={styles.visaBadgeContainer}>
                            <View style={styles.visaBadge}>
                                <Text style={styles.visaText}>{dest.visaType}</Text>
                            </View>
                        </View>
                    )}
                    <View style={styles.overlay}>
                        <View style={styles.leftSide}>
                            <Text
                                style={styles.country}
                                numberOfLines={1}
                                adjustsFontSizeToFit
                                minimumFontScale={0.2}
                            >
                                {dest.country}
                            </Text>

                            <Text style={styles.price}>Starts ₹{dest.price}</Text>
                        </View>

                        <View style={{ marginStart: 0 }}>
                            <Text style={styles.duration}>In {dest.duration}</Text>
                        </View>
                    </View>
                </TouchableOpacity>
            ))}
        </View>
    );

    return (
        <View style={styles.container}>
            {loading ? (
                <TopDestinationsSkeleton />
            ) : (
                <View>
                    <Text style={styles.header}>Top destinations</Text>
                    <FlatList
                        data={chunks}
                        renderItem={renderColumn}
                        keyExtractor={(_, index) => index.toString()}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{ paddingHorizontal: 16 }}
                    />
                </View>
            )}
        </View>
    );
};
//{loading ? <TopDestinationsSkeleton /> : <TopDestinations />}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',

        paddingHorizontal: ScaleFont(10),
        paddingVertical: ScaleFont(10),
        marginVertical: ScaleFont(10),
    },
    overlayImage: {
        // width: 50,
        // height: 50,
        position: "absolute",
        top: 10,
        right: 10,
        resizeMode: "contain",
    },
    column: {
        flexDirection: 'column',
        marginRight: ScaleFont(30),
        width: ScaleFont(180),
    },
    
    image: {
        width: '100%',
        height: 180,
        resizeMode: 'cover',
    },
    visaBadgeContainer: {
        position: 'absolute',
        zIndex: 1,
    },
    visaBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        backgroundColor: 'rgba(255, 255, 255, 0.39)',
        borderTopLeftRadius: 0,
        borderBottomLeftRadius: 0,
        borderBottomRightRadius: 10,
    },
    visaText: {
        color: '#3F6B96',
        fontSize: ScaleFont(10),
        fontFamily: Fonts.PoppinsRegular,
    },
    overlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 8,
        paddingStart: 8,
        paddingBottom: 8,
        borderBottomLeftRadius: 12,
        borderBottomRightRadius: 12,
        overflow: 'hidden',
        backgroundColor: 'rgba(0,0,0,0.3)',
    },
    leftSide: {
        flexDirection: 'column',
    },
    country: {
        fontSize: ScaleFont(14),
        color: '#fff',
        fontFamily: Fonts.PoppinsMedium,
        width: ScaleFont(90)
    },
    price: {
        color: '#fff',
        fontSize: ScaleFont(12),
        fontFamily: Fonts.PoppinsRegular,
    },
    duration: {
        color: '#fff',
        fontSize: 12,
        backgroundColor: 'rgba(255, 255, 255, 0.53)',
        paddingHorizontal: 8,
        paddingVertical: 6,
        borderTopLeftRadius: 20,
        borderBottomLeftRadius: 20,

    },
    card: {
        width: 180,
        height: 240,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#F2F2F8',
        overflow: 'hidden',
        marginBottom: 16,
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        backgroundColor: '#fff',
    },
    header: {
        fontSize: ScaleFont(16),
        fontFamily: Fonts.PoppinsSemiBold,
        marginBottom: ScaleFont(16),
        color: '#003669',
        paddingHorizontal: 16,
    },
});

export default TopDestinations;
