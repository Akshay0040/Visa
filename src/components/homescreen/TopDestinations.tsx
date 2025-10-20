// import React from 'react';
// import {
//     View,
//     Text,
//     Image,
//     FlatList,
//     StyleSheet,
//     TouchableOpacity,
// } from 'react-native';
// import { ScaleFont } from '../../common/ScaleFonts';
// import { Fonts } from '../../common/Fonts';
// import { BlurView } from '@react-native-community/blur';

// interface DestinationItem {
//     image: string;
//     visaType?: string;
//     country: string;
//     price: number;
//     duration: string;
// }


// const TopDestinations = () => {
//     const destinations = [
//         {
//             id: '1',
//             country: 'India',
//             image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=80',
//             visaType: 'Sticker visa',
//             price: '2100',
//             duration: '3 days',
//         },
//         {
//             id: '2',
//             country: 'India',
//             image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=80',
//             visaType: 'E-visa',
//             price: '2100',
//             duration: '10 days',
//         },
//         {
//             id: '3',
//             country: 'Italy',
//             image: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=80',
//             visaType: 'E-visa',
//             price: '2100',
//             duration: '9 days',
//         },
//         {
//             id: '4',
//             country: 'India',
//             image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=80',
//             visaType: '',
//             price: '2100',
//             duration: '7 days',
//         },

//     ];

//     const renderItem = ({ item }) => (
//         <TouchableOpacity style={styles.card}>
//             <Image source={{ uri: item.image }} style={styles.image} />

//             {/* Visa badge in TOP-LEFT */}
//             {item.visaType && (
//                 <View style={styles.visaBadgeContainer}>
//                     <View style={styles.visaBadge}>
//                         <Text style={styles.visaText}>{item.visaType}</Text>
//                     </View>
//                 </View>
//             )}

//             <View style={styles.overlay}>
//                 {/* Left side: Country and Price */}
//                 <View style={styles.leftSide}>
//                     <Text style={styles.country}>{item.country}</Text>
//                     <Text style={styles.price}>Starts ₹{item.price}</Text>
//                 </View>

//                 {/* Right side: Duration */}
//                 <View style={styles.rightSide}>
//                     <Text style={styles.duration}>In {item.duration}</Text>
//                 </View>
//             </View>

//         </TouchableOpacity>
//     );

//     const renderItem1 = ({ item }) => (
//         <TouchableOpacity style={styles.card}>
//             <Image source={{ uri: item.image }} style={styles.image} />

//             {/* Visa badge in TOP-LEFT */}
//             {item.visaType && (
//                 <View style={styles.visaBadgeContainer}>
//                     <View style={styles.visaBadge}>
//                         <Text style={styles.visaText}>{item.visaType}</Text>
//                     </View>
//                 </View>
//             )}

//             {/* Blur overlay */}
//             <BlurView
//                 style={styles.overlay}
//                 blurType="light"
//                 blurAmount={1} // stronger blur
//                 overlayColor="rgba(255, 255, 255, 0.2)" // optional for subtle tint
//             >
//                 {/* Left side: Country and Price */}
//                 <View style={styles.leftSide}>
//                     <Text style={styles.country}>{item.country}</Text>
//                     <Text style={styles.price}>Starts ₹{item.price}</Text>
//                 </View>

//                 {/* Right side: Duration */}
//                 <View>
//                     <Text style={styles.duration}>In {item.duration}</Text>
//                 </View>
//             </BlurView>
//         </TouchableOpacity>
//     );


//     return (
//         <View style={styles.container}>
//             <Text style={styles.header}>Top destinations</Text>
//             <FlatList
//                 data={destinations}
//                 renderItem={renderItem}
//                 keyExtractor={(item) => item.id}
//                 numColumns={2}
//                 columnWrapperStyle={styles.row}
//                 showsVerticalScrollIndicator={false}
//             />
//             {/* <FlatList
//                 data={destinations}
//                 renderItem={renderItem}  // use the blur version
//                 keyExtractor={(item) => item.id}
//                 horizontal={true}          // enable horizontal scroll
//                 showsHorizontalScrollIndicator={false}
//                 contentContainerStyle={{ paddingHorizontal: 16 }}
//             /> */}

//         </View>
//     );
// };

// const styles = StyleSheet.create({
//     container: {
//         flex: 1,
//         padding: 16,
//         backgroundColor: '#fff',
//     },
//     leftSide: {
//         flexDirection: 'column', // stack country and price vertically
//     },
//     overlayContainer: {
//         position: 'absolute',
//         bottom: 0,
//         left: 0,
//         right: 0,
//         height: 60,
//         overflow: 'hidden',
//         borderBottomLeftRadius: 16,
//         borderBottomRightRadius: 16,
//     },

//     blurImage: {
//         ...StyleSheet.absoluteFillObject,
//         width: '100%',
//         height: '100%',
//     },

//     tintOverlay: {
//         ...StyleSheet.absoluteFillObject,
//         backgroundColor: 'rgba(0, 0, 0, 0.4)', // soft dark tint
//     },

//     overlayContent: {
//         position: 'absolute',
//         bottom: 8,
//         left: 12,
//         right: 12,
//     },

//     header: {
//         fontSize: ScaleFont(16),
//         fontFamily: Fonts.PoppinsSemiBold,
//         marginBottom: ScaleFont(16),
//         color: '#003669',
//     },
//     row: {
//         justifyContent: 'space-between',
//         marginBottom: 16,
//     },
//     card: {
//         width: '48%',
//         borderRadius: 16,
//         borderWidth: 4,
//         borderColor: '#F2F2F8',
//         overflow: 'hidden', // Keep this for image rounding
//         elevation: 3,
//         shadowColor: '#000',
//         shadowOffset: { width: 0, height: 2 },
//         shadowOpacity: 0.1,
//         shadowRadius: 4,
//         backgroundColor: '#fff',

//         // width: ScaleFont(172), // fixed width for horizontal scroll
//         // borderRadius: 16,
//         // borderWidth: 4,
//         // borderColor: '#F2F2F8',
//         // overflow: 'hidden',
//         // elevation: 3,
//         // shadowColor: '#000',
//         // shadowOffset: { width: 0, height: 2 },
//         // shadowOpacity: 0.1,
//         // shadowRadius: 4,
//         // backgroundColor: '#fff',
//         // marginRight: 16,
//     },
//     image: {
//         width: '100%',
//         height: 180,
//         resizeMode: 'cover',
//     },
//     visaBadgeContainer: {
//         position: 'absolute',
//         zIndex: 1,
//     },
//     overlay: {
//         position: 'absolute',
//         bottom: 0,
//         left: 0,
//         right: 0,
//         flexDirection: 'row',           // left & right side in a row
//         justifyContent: 'space-between', // left stays left, right stays right
//         alignItems: 'center',           // vertical center for right side
//         padding: 10,
//         borderBottomLeftRadius: 12,
//         borderBottomRightRadius: 12,
//         overflow: 'hidden',
//         backgroundColor: 'rgba(67, 65, 65, 0.37)',
//     },
//     overlayBlur: {
//         position: 'absolute',
//         bottom: 0,
//         left: 0,
//         right: 0,
//         flexDirection: 'row',           // left & right side in a row
//         justifyContent: 'space-between', // left stays left, right stays right
//         alignItems: 'center',           // vertical center for right side
//         padding: 10,
//         borderBottomLeftRadius: 12,
//         borderBottomRightRadius: 12,
//         overflow: 'hidden',             // for rounded corners
//     },
//     rightSide: {
//         // Added flex to push to the right
//         // justifyContent: 'center',
//         // alignItems: 'flex-end', // ensures duration touches the right edge
//         // flex: 1,

//     },
//     visaBadge: {
//         paddingHorizontal: 10,
//         paddingVertical: 4,
//         backgroundColor: 'rgba(255, 255, 255, 0.39)',
//         borderTopLeftRadius: 0,
//         borderBottomLeftRadius: 0,
//         borderBottomRightRadius: 10,
//     },
//     visaText: {
//         color: '#3F6B96',
//         fontSize: ScaleFont(10),
//         fontFamily: Fonts.PoppinsRegular
//     },
//     country: {
//         fontSize: ScaleFont(14),
//         color: '#FFFFFF',
//         fontFamily: Fonts.PoppinsMedium,
//     },
//     footer: {
//         flexDirection: 'row',
//         justifyContent: 'space-between',
//         alignItems: 'center',
//     },
//     price: {
//         color: '#fff',
//         fontSize: ScaleFont(12),
//         fontFamily: Fonts.PoppinsRegular
//     },
//     duration: {
//         color: '#fff',
//         fontSize: 12,
//         backgroundColor: 'rgba(255, 255, 255, 0.39)',
//         paddingHorizontal: 8,
//         paddingVertical: 2,
//         borderTopLeftRadius: 10,
//         borderBottomLeftRadius: 10,
//         width: 100
//     },
// });

// export default TopDestinations;

import React from 'react';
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
    const destinations: DestinationItem[] = [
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

    const chunks = chunkArray(destinations, 2); // 2 cards per column

    const renderColumn = ({ item }: { item: DestinationItem[] }) => (
        <View style={styles.column}>
            {item.map((dest) => (
                <TouchableOpacity key={dest.id} style={styles.card}>
                    <Image source={{ uri: dest.image }} style={styles.image} />
                    <Image
          source={backgroundImage}
          style={styles.overlayImage}
        />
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
    );
};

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
        marginRight: ScaleFont(5),
        width: ScaleFont(180),
    },
    card: {
        width: 160,
        borderRadius: 16,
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
        paddingVertical: 2,
        borderTopLeftRadius: 10,
        borderBottomLeftRadius: 10,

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
