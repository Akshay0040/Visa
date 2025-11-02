import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    Image,
    FlatList,
    StyleSheet,
    TouchableOpacity,
    Platform,
} from 'react-native';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import ApiService from '../../services/ApiService';
import TopDestinationsSkeleton from '../skeletons/TopDestinationsSkeleton';
import { useTranslation } from "react-i18next";
import TopDestinationCardSkeleton from '../skeletons/TopDestinationCardSkeleton';
import LinearGradient from 'react-native-linear-gradient';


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
const TopDestinationCard = ({ dest }: { dest: DestinationItem }) => {
    const [imgLoaded, setImgLoaded] = React.useState(false);

    return (
        // <TouchableOpacity key={dest.id} style={styles.card}>

        //     {!imgLoaded && <TopDestinationCardSkeleton />}

        //     <Image
        //         source={{ uri: dest.image }}
        //         style={[
        //             styles.image,
        //             {
        //                 position: imgLoaded ? "relative" : "absolute",
        //                 opacity: imgLoaded ? 1 : 0,
        //             },
        //         ]}
        //         onLoad={() => setImgLoaded(true)}
        //     />

        //     {imgLoaded && (
        //         <>
        //             {dest.visaType && (
        //                 <View style={styles.visaBadgeContainer}>
        //                     <View style={styles.visaBadge}>
        //                         <Text style={styles.visaText}>{dest.visaType}</Text>
        //                     </View>
        //                 </View>
        //             )}

        //             {/* <View style={styles.bottomBlurContainer}>
        //                 <Image
        //                     source={{ uri: dest.image }}
        //                     style={[styles.bottomBlurImage, { transform: [{ scale: 2 }] }]}
        //                     blurRadius={4}
        //                 />

        //                 <View style={styles.bottomOverlayContent}>
        //                     <View style={styles.leftSide}>
        //                         <Text style={styles.country}>{dest.country}</Text>
        //                         <Text style={styles.price}>Starts ₹{dest.price}</Text>
        //                     </View>
        //                     <View style={{ marginBottom: 20 }}>
        //                         <Text style={styles.duration}>In {dest.duration}</Text>
        //                     </View>
        //                 </View>
        //             </View> */}
        //         </>
        //     )}
        // </TouchableOpacity>


        <TouchableOpacity key={dest.id} style={styles.card}>
            {!imgLoaded && <TopDestinationCardSkeleton />}
            {/* <Image source={{ uri: dest.image }} style={styles.image} /> */}

            <Image
                source={{ uri: dest.image }}
                style={[
                    styles.image,
                    {
                        position: imgLoaded ? "relative" : "absolute",
                        opacity: imgLoaded ? 1 : 0,
                    },
                ]}
                onLoad={() => setImgLoaded(true)}
            />

            {dest.visaType && (
                <View style={styles.visaBadgeContainer}>
                    <View style={styles.visaBadge}>
                        <Text style={styles.visaText}>{dest.visaType}</Text>
                    </View>
                </View>
            )}

            {/* Gradient overlay at the bottom */}
            <LinearGradient
                colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.5)', 'rgba(0,0,0,0.7)']}
                locations={[0, 0.4878, 1]}
                style={styles.gradientOverlay}
            >
                <View style={styles.overlay}>
                    <View style={styles.leftSide}>
                        <Text style={styles.country}  numberOfLines={1} adjustsFontSizeToFit
                            minimumFontScale={0.9}>{dest.country}</Text>
                        <Text style={styles.price}>Starts ₹{dest.price}</Text>
                    </View>

                    <View style={styles.durationBadge}>
                        <Text style={styles.duration}>In {dest.duration}</Text>
                    </View>
                </View>
            </LinearGradient>
        </TouchableOpacity>
    );
};
const TopDestinations = () => {
    const { t } = useTranslation();
    const destinations1: DestinationItem[] = [
        {
            id: '1',
            country: 'France',
            image: 'https://www.envoyage.com/sites/default/files/styles/full_size/public/Dest_Germany_Landing.jpg?itok=y07g1pPo',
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
            image: 'https://www.envoyage.com/sites/default/files/styles/full_size/public/Dest_Germany_Landing.jpg?itok=y07g1pPo',
            visaType: 'E-visa',
            price: 2100,
            duration: '9 days',
        },
        {
            id: '4',
            country: 'UK',
            image: 'https://www.envoyage.com/sites/default/files/styles/full_size/public/Dest_Germany_Landing.jpg?itok=y07g1pPo',
            visaType: '',
            price: 2100,
            duration: '7 days',
        },
        {
            id: '5',
            country: 'USA',
            image: 'https://www.envoyage.com/sites/default/files/styles/full_size/public/Dest_Germany_Landing.jpg?itok=y07g1pPo',
            visaType: '',
            price: 2100,
            duration: '7 days',
        },
    ];
    const [destinations, setDestinations] = useState<DestinationItem[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        // 1️⃣ Show static fallback
        // setDestinations(destinations1);
        setLoading(false);

        // 2️⃣ Fetch API and replace
        fetchTopDestinations();
    }, []);

    const fetchTopDestinations = async () => {
        try {
            setLoading(true);
            const topdestinations: any = await ApiService.request(
                `destination/topdestinations?entityId=1&count=10`,
                "",
                "GET"
            );

            if (topdestinations?.Context?.StatusCode === 200 && Array.isArray(topdestinations.Response)) {
                const apiMapped: DestinationItem[] = topdestinations.Response.map((item: any, index: number) => ({
                    id: item.IsoCode2 || index.toString(),
                    country: item.Name,
                    image:
                        destinations1[index % destinations1.length]?.image, // ✅ fallback to static image
                    visaType: item.VisaType || (item.Type === 'COUNTRY' ? 'E-Visa' : undefined),
                    price: item.StartingPrice,
                    // duration: `${item.GetVisaDays} ${item.Unit?.toLowerCase() || 'days'}`,
                    duration: `${item.GetVisaDays} day${item.GetVisaDays > 1 ? 's' : ''}`,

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


    const renderColumn2 = ({ item }: { item: DestinationItem[] }) => (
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
                            <Text style={styles.country}>{dest.country}</Text>
                            <Text style={styles.price}>Starts ₹{dest.price}</Text>
                        </View>

                        <View>
                            <Text style={styles.duration}>In {dest.duration}</Text>
                        </View>
                    </View>
                </TouchableOpacity>
            ))}
        </View>
    );
    const renderColumn1 = ({ item }: { item: DestinationItem[] }) => (
        <View style={styles.column}>
            {item.map((dest) => (

                <TopDestinationCard key={dest.id} dest={dest} />



            ))}
        </View>
    );
    const renderColumn = ({ item }: { item: DestinationItem[] }) => (
        <View style={styles.column}>
            {item.map((dest) => (
                <TopDestinationCard key={dest.id} dest={dest} />

            ))}
        </View>
    );


    return (
        <View style={styles.container}>
            {loading ? (
                <TopDestinationsSkeleton />
            ) : (
                <View>
                    <Text style={styles.header}>{t("top_destination")}</Text>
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

const styles = StyleSheet.create({
    bottomBlurContainer: {
        position: 'absolute',
        bottom: 0,
        width: '100%',
        height: 50, // or 20% of image height
        overflow: 'hidden',
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20,

    },
    gradientOverlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 90,
    },
    durationBadge: {
        backgroundColor: 'rgba(255, 255, 255, 0.42)',
        paddingHorizontal: 10,
        // paddingVertical: 1,
        borderTopLeftRadius: 20,
        borderBottomLeftRadius: 20,
        position: 'absolute',
        marginBottom: 15,
        right: 0,
    },

    bottomBlurImage: {
        position: 'absolute',
        width: '100%',
        height: '100%',
    },
    bottomOverlayContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 6,
    },


    container: {
        flex: 1,
        backgroundColor: '#fff',
        paddingHorizontal: ScaleFont(10),
        paddingVertical: ScaleFont(10),
        marginVertical: ScaleFont(10),
    },
    overlayImage: {
        position: "absolute",
        top: 10,
        right: 10,
        resizeMode: "contain",
    },
    column: {
        flexDirection: 'column',
        marginRight: ScaleFont(5),
        width: ScaleFont(180),
    },
    image: {
        width: '100%',
        height: "100%",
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
        // position: 'absolute',
        // bottom: 0,
        // left: 0,
        // right: 0,
        // flexDirection: 'row',
        // justifyContent: 'space-between',
        // alignItems: 'center',
        // paddingTop: 8,
        // paddingStart: 8,
        // paddingBottom: 8,
        // borderBottomLeftRadius: 12,
        // borderBottomRightRadius: 12,
        // overflow: 'hidden',
        // // backgroundColor: 'rgba(0,0,0,0.3)',
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        padding: 10,
    },
    leftSide: {
        // flexDirection: 'column',
        // marginBottom: ScaleFont(20),
        flex: 1,
    },

    country: {
        // fontSize: ScaleFont(14),
        // color: '#fff',
        // fontFamily: Fonts.PoppinsMedium,
        width: ScaleFont(90),
        fontFamily: 'Poppins',
        fontWeight: '500',
        fontSize: 14,
        color: '#ffffff',
        marginBottom: 4,
    },
    price: {
        color: '#fff',
        fontSize: ScaleFont(12),
        fontFamily: Fonts.PoppinsRegular,



    },
    duration: {
        color: '#fff',
        fontSize: ScaleFont(12),
        // backgroundColor: 'rgba(255, 255, 255, 0.53)',
        // paddingHorizontal: 8,
        paddingVertical: 6,
        borderTopLeftRadius: 20,
        borderBottomLeftRadius: 20,

    },
    card: {
        width: Platform.OS === 'ios' ? ScaleFont(180) : ScaleFont(175),
        height: ScaleFont(212),
        borderRadius: 20,
        borderWidth: 3,
        borderColor: '#F2F2F8',
        overflow: 'hidden',
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        // shadowRadius: 4,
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


// import React, { useEffect, useState } from 'react';
// import {
//     View,
//     Text,
//     Image,
//     FlatList,
//     StyleSheet,
//     TouchableOpacity,
// } from 'react-native';
// import { BlurView } from '@react-native-community/blur'; // For bare RN
// // import { BlurView } from 'expo-blur'; // For Expo - use this instead
// import { ScaleFont } from '../../common/ScaleFonts';
// import { Fonts } from '../../common/Fonts';
// import ApiService from '../../services/ApiService';
// import TopDestinationsSkeleton from '../skeletons/TopDestinationsSkeleton';

// interface DestinationItem {
//     id: string;
//     image: string;
//     visaType?: string;
//     country: string;
//     price: number;
//     duration: string;
// }

// const chunkArray = (arr: DestinationItem[], size: number) => {
//     const result: DestinationItem[][] = [];
//     for (let i = 0; i < arr.length; i += size) {
//         result.push(arr.slice(i, i + size));
//     }
//     return result;
// };

// const TopDestinations = () => {
//     const destinations1: DestinationItem[] = [
//         {
//             id: '1',
//             country: 'France',
//             image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80',
//             visaType: 'Sticker visa',
//             price: 2100,
//             duration: '3 days',
//         },
//         {
//             id: '2',
//             country: 'India',
//             image: 'https://www.envoyage.com/sites/default/files/styles/full_size/public/Dest_Germany_Landing.jpg?itok=y07g1pPo',
//             visaType: 'E-visa',
//             price: 2100,
//             duration: '10 days',
//         },
//         {
//             id: '3',
//             country: 'Germany',
//             image: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=800&q=80',
//             visaType: 'E-visa',
//             price: 2100,
//             duration: '9 days',
//         },
//         {
//             id: '4',
//             country: 'UK',
//             image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80',
//             visaType: '',
//             price: 2100,
//             duration: '7 days',
//         },
//         {
//             id: '5',
//             country: 'USA',
//             image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80',
//             visaType: '',
//             price: 2100,
//             duration: '7 days',
//         },
//     ];

//     const [destinations, setDestinations] = useState<DestinationItem[]>([]);
//     const [loading, setLoading] = useState<boolean>(true);

//     useEffect(() => {
//         setLoading(false);
//         fetchTopDestinations();
//     }, []);

//     const fetchTopDestinations = async () => {
//         try {
//             setLoading(true);
//             const geoResultq: any = await ApiService.request(
//                 `destination/topdestinations?entityId=1&count=10`,
//                 "",
//                 "GET"
//             );

//             if (geoResultq?.Context?.StatusCode === 200 && Array.isArray(geoResultq.Response)) {
//                 const apiMapped: DestinationItem[] = geoResultq.Response.map((item: any, index: number) => ({
//                     id: item.IsoCode2 || index.toString(),
//                     country: item.Name,
//                     image: destinations1[index % destinations1.length]?.image,
//                     visaType: item.VisaType || (item.Type === 'COUNTRY' ? 'E-Visa' : undefined),
//                     price: item.StartingPrice,
//                     duration: `${item.GetVisaDays} day${item.GetVisaDays > 1 ? 's' : ''}`,
//                 }));

//                 setDestinations(apiMapped);
//             }
//         } catch (err) {
//             console.error(err);
//         } finally {
//             setLoading(false);
//         }
//     };

//     const chunks = chunkArray(destinations, 2);

//     const renderColumn = ({ item }: { item: DestinationItem[] }) => (
//         <View style={styles.column}>
//             {item.map((dest) => (
//                 <TouchableOpacity key={dest.id} style={styles.card}>
//                     {/* Main image */}
//                     <Image source={{ uri: dest.image }} style={styles.image} />

//                     {/* Visa badge with blur */}
//                     {dest.visaType && (
//                         <View style={styles.visaBadgeContainer}>
//                             <BlurView
//                                 style={styles.visaBadge}
//                                 blurType="light"
//                                 blurAmount={1}
//                                 reducedTransparencyFallbackColor="rgba(255, 255, 255, 0.4)"
//                             >
//                                 <Text style={styles.visaText}>{dest.visaType}</Text>
//                             </BlurView>
//                         </View>
//                     )}

//                     {/* Bottom blur overlay - WRAPPER APPROACH */}
//                     <View style={styles.blurOverlayWrapper}>
//                         <BlurView
//                             style={styles.blurOverlayBlur}
//                             blurType="light"
//                             blurAmount={1}
//                             reducedTransparencyFallbackColor="rgba(0, 0, 0, 0)"
//                         />
//                         <View style={styles.bottomContent}>
//                             <View style={styles.leftSide}>
//                                 <Text style={styles.country} numberOfLines={1}>
//                                     {dest.country}
//                                 </Text>
//                                 <Text style={styles.price}>Starts ₹{dest.price}</Text>
//                             </View>
//                             <View style={styles.durationBadge}>
//                                 <Text style={styles.duration}>in {dest.duration}</Text>
//                             </View>
//                         </View>
//                     </View>
//                 </TouchableOpacity>
//             ))}
//         </View>
//     );

//     return (
//         <View style={styles.container}>
//             {loading ? (
//                 <TopDestinationsSkeleton />
//             ) : (
//                 <View>
//                     <Text style={styles.header}>Top destinations</Text>
//                     <FlatList
//                         data={chunks}
//                         renderItem={renderColumn}
//                         keyExtractor={(_, index) => index.toString()}
//                         horizontal
//                         showsHorizontalScrollIndicator={false}
//                         contentContainerStyle={{ paddingHorizontal: 16 }}
//                     />
//                 </View>
//             )}
//         </View>
//     );
// };

// const styles = StyleSheet.create({
//     container: {
//         flex: 1,
//         backgroundColor: '#fff',
//         paddingHorizontal: ScaleFont(10),
//         paddingVertical: ScaleFont(10),
//         marginVertical: ScaleFont(10),
//     },
//     header: {
//         fontSize: ScaleFont(16),
//         fontFamily: Fonts.PoppinsSemiBold,
//         marginBottom: ScaleFont(16),
//         color: '#003669',
//         paddingHorizontal: 16,
//     },
//     column: {
//         flexDirection: 'column',
//         marginRight: ScaleFont(5),
//         width: ScaleFont(180),
//     },
//     card: {
//         width: 160,
//         height: 200,
//         borderRadius: 20,
//         borderWidth: 1,
//         borderColor: '#F2F2F8',
//         overflow: 'hidden',
//         marginBottom: 16,
//         elevation: 3,
//         shadowColor: '#000',
//         shadowOffset: { width: 0, height: 2 },
//         shadowOpacity: 0.1,
//         shadowRadius: 4,
//         backgroundColor: '#fff',
//     },
//     image: {
//         width: '100%',
//         height: '100%',
//         resizeMode: 'cover',
//     },
//     // Visa badge styles
//     visaBadgeContainer: {
//         position: 'absolute',
//         top: 0,
//         left: 0,
//         zIndex: 2,
//         borderBottomRightRadius: 10,
//         overflow: 'hidden',
//     },
//     visaBadge: {
//         paddingHorizontal: 10,
//         paddingVertical: 6,
//     },
//     visaText: {
//         color: '#3F6B96',
//         fontSize: ScaleFont(10),
//         fontFamily: Fonts.PoppinsRegular,
//     },
//     // Bottom blur overlay - WRAPPER APPROACH
//     blurOverlayWrapper: {
//         position: 'absolute',
//         bottom: 0,
//         left: 0,
//         right: 0,
//         height: 55,
//         borderBottomLeftRadius: 20,
//         borderBottomRightRadius: 20,
//         overflow: 'hidden',
//     },
//     blurOverlayBlur: {
//         position: 'absolute',
//         top: 0,
//         left: 0,
//         right: 0,
//         bottom: 0,
//     },
//     bottomContent: {
//         position: 'absolute',
//         top: 0,
//         left: 0,
//         right: 0,
//         bottom: 0,
//         flexDirection: 'row',
//         justifyContent: 'space-between',
//         alignItems: 'center',
//         paddingLeft: 10,
//         paddingRight: 0,
//         paddingVertical: 8,
//         backgroundColor: 'rgba(0, 0, 0, 0.2)',
//     },
//     leftSide: {
//         flexDirection: 'column',
//         flex: 1,
//         justifyContent: 'center',
//     },
//     country: {
//         fontSize: ScaleFont(14),
//         color: '#FFFFFF',
//         fontFamily: Fonts.PoppinsMedium,
//         maxWidth: ScaleFont(85),
//         marginBottom: 2,
//     },
//     price: {
//         color: '#FFFFFF',
//         fontSize: ScaleFont(12),
//         fontFamily: Fonts.PoppinsRegular,
//     },
//     durationBadge: {
//         backgroundColor: 'rgba(255, 255, 255, 0.6)',
//         borderTopLeftRadius: 20,
//         borderBottomLeftRadius: 20,
//         paddingHorizontal: 12,
//         paddingVertical: 7,
//         alignSelf: 'stretch',
//         justifyContent: 'center',
//     },
//     duration: {
//         color: '#000000',
//         fontSize: 12,
//         fontFamily: Fonts.PoppinsRegular,
//         fontWeight: '500',
//     },
// });

// export default TopDestinations;
