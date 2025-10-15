import React, { useRef, useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    FlatList,
    Dimensions,
    Image,
    Animated,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { ScaleFont } from '../common/ScaleFonts';
import { Fonts } from '../common/Fonts';
import { useNavigation } from "@react-navigation/native";

import Svg, { Text as SvgText, Defs, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigations/AppNavigator';
import { black } from 'react-native-paper/lib/typescript/styles/themes/v2/colors';
import FastImage from 'react-native-fast-image';


// const { width } = Dimensions.get('window');
const { width, height } = Dimensions.get('window');

const InspireScreen = () => {
    const [input, setInput] = useState('Inspire me');
    const options = [
        'visa based on my interest',
        'family visa packages',
        'most popular instagram destinations',
        'cheapest visa options',
        'Based on my mood',
        'which visas are easiest',
        'help me choose',
    ];
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
    const [showOptions, setShowOptions] = useState(true);
    const [chatMessages, setChatMessages] = useState<{ text: string; sender: 'user' | 'bot' }[]>([]);
    const scrollY = useRef(new Animated.Value(0)).current;
    const [contentHeight, setContentHeight] = useState(1);
    const SCROLL_INDICATOR_MAX_HEIGHT = ScaleFont(100); // max height for indicator
    const flatListRef = useRef<FlatList>(null);



    React.useEffect(() => {
        if (flatListRef.current && chatMessages.length > 0) {
            flatListRef.current.scrollToEnd({ animated: true });
        }
    }, [chatMessages]);

    const handleSearch = () => {
        if (input.trim() !== '') {
            const userMessage = input.trim();
            setChatMessages(prev => [...prev, { text: userMessage, sender: 'user' }]);
            setInput('');
            setShowOptions(false);
            setTimeout(() => {
                setChatMessages(prev => [
                    ...prev,
                    { text: "Here’s a suggestion for you! Here’s a suggestion for you! Here’s a suggestion for you! Here’s a suggestion for you!", sender: 'bot' },
                ]);
            }, 500);
        }
    };

    const sendMessage = (message: string) => {
        // Add user message
        setChatMessages(prev => [...prev, { text: message, sender: 'user' }]);
        setShowOptions(false);

        setInput('');
        // Simulate bot response
        setTimeout(() => {
            setChatMessages(prev => [
                ...prev,
                { text: "Here’s a suggestion for you! Here’s a suggestion for you! Here’s a suggestion for you!", sender: 'bot' },
            ]);
        }, 500);
    };

    const renderChatItem = ({ item }: { item: { text: string; sender: 'user' | 'bot' } }) => {
        if (item.sender === 'user') {
            return (
                <View style={styles.userChatContainer}>
                    <Text style={styles.userChatText}>{item.text}</Text>
                </View>
            );
        } else {
            return (
                <LinearGradient
                    colors={['#D536F6', '#0AB1BA']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.chatBotrGradientContainer}
                >
                    <View style={styles.chatBotContainer}>
                        <Text style={styles.chatBotText}>{item.text}</Text>
                    </View>
                </LinearGradient>
            );
        }
    };

    return (
        <LinearGradient
            colors={['#F3E8FF', '#D7F0FF']}
            style={styles.container}
        >
            {/* Header with back arrow and logo */}
            <View style={styles.header}>
                <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    style={styles.backButton}
                >
                    <Image
                        source={require('../assets/back_arrow.png')}
                        style={styles.backarrowicon}
                    />
                </TouchableOpacity>
                <Image
                    source={require("../assets/logo.png")}
                    style={styles.logo}
                    resizeMode="contain"
                />
                {!showOptions &&
                    <Svg height="50" width="100" style={{ marginLeft: 10, marginTop: 5 }}>
                        <Defs>
                            <SvgLinearGradient id="grad" x1="0" y1="0" x2="1" y2="0">
                                <Stop offset="0" stopColor="#D536F6" stopOpacity="1" />
                                <Stop offset="1" stopColor="#0AB1BA" stopOpacity="1" />
                            </SvgLinearGradient>
                        </Defs>
                        <SvgText
                            fill="url(#grad)"
                            fontSize="16"
                            fontWeight="700"
                            x="0"           // center horizontally
                            y="50%"           // center vertically
                            alignmentBaseline="middle" // vertical alignment
                            fontFamily="Poppins-SemiBold"
                        >
                            Inspire me
                        </SvgText>
                    </Svg>
                }

            </View>
            {/* Circular Icon */}
            {showOptions &&
                <View style={styles.iconContainer}>
                    <LinearGradient
                        colors={['#D536F6', '#0AB1BA']} // gradient colors
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.gradientCircle}
                    >
                        <View style={styles.innerCircle}>
                            {/* <Image
                                source={require("../assets/inspireMe.png")}
                                style={styles.inspirelogo}
                                resizeMode="contain"
                            /> */}
                            <FastImage
                                style={styles.inspirelogo}
                                source={require('../assets/inspire_me.gif')}
                                // resizeMode={FastImage.resizeMode.contain}
                            />
                        </View>
                    </LinearGradient>
                    <Svg height="50" width="250">
                        <Defs>
                            <SvgLinearGradient id="grad" x1="0" y1="0" x2="1" y2="0">
                                <Stop offset="0" stopColor="#D536F6" stopOpacity="1" />
                                <Stop offset="1" stopColor="#0AB1BA" stopOpacity="1" />
                            </SvgLinearGradient>
                        </Defs>
                        <SvgText
                            fill="url(#grad)"
                            fontSize="16"
                            x="50%"           // center horizontally
                            y="50%"           // center vertically
                            textAnchor="middle" // horizontal alignment
                            alignmentBaseline="middle" // vertical alignment
                            fontFamily="Poppins-SemiBold"
                        >
                            Inspire me
                        </SvgText>
                    </Svg>

                </View>
            }

            {showOptions ? (
                <FlatList
                    contentContainerStyle={styles.buttonsContainer}
                    data={options}
                    keyExtractor={(item, index) => index.toString()}
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            style={styles.button}
                            onPress={() => {
                                setInput(item);
                                sendMessage(item);
                            }}
                        >
                            <Text style={styles.buttonText}>{item}</Text>
                            <Image
                                source={require('../assets/arrow_top.png')}
                                style={styles.icon}
                            />
                        </TouchableOpacity>
                    )}
                    showsVerticalScrollIndicator={false}
                />
            ) : (
                // <FlatList
                //     data={chatMessages}
                //     keyExtractor={(_, index) => index.toString()}
                //     contentContainerStyle={{ paddingHorizontal: 10, paddingTop: 20 }}
                //     renderItem={({ item }) => {
                //         if (item.sender === 'user') {
                //             return (
                //                 <View style={styles.userChatContainer}>
                //                     <Text style={styles.userChatText}>{item.text}</Text>
                //                 </View>
                //             );
                //         } else {
                //             return (
                //                 <LinearGradient
                //                     colors={['#D536F6', '#0AB1BA']}
                //                     start={{ x: 0, y: 0 }}
                //                     end={{ x: 1, y: 1 }}
                //                     style={styles.chatBotrGradientContainer}
                //                 >
                //                     <View style={styles.chatBotContainer}>
                //                         <Text style={styles.chatBotText}>{item.text}</Text>
                //                     </View>
                //                 </LinearGradient>
                //             );
                //         }
                //     }}
                //     // showsVerticalScrollIndicator={false}
                //     showsVerticalScrollIndicator={true}
                //     indicatorStyle="white"
                //     scrollIndicatorInsets={{ right: 1 }} 
                // />


                <View style={{ flex: 1, }}>
                    <FlatList
                    
                        ref={flatListRef}
                        data={chatMessages}
                        keyExtractor={(_, index) => index.toString()}
                        contentContainerStyle={{ paddingHorizontal: 10, paddingTop: 20, paddingBottom: 20,marginEnd:ScaleFont(10) }}
                        renderItem={renderChatItem}
                        onContentSizeChange={(_, h) => setContentHeight(h)}
                        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: false })}
                        scrollEventThrottle={16}
                        showsVerticalScrollIndicator={false}
                    />

                    {/* Custom Right-side White Scroll Indicator */}

                    <Animated.View
                        style={[
                            styles.scrollIndicator,
                            {
                                height: scrollY.interpolate({
                                    inputRange: [0, Math.max(1, contentHeight - height)],
                                    outputRange: [
                                        Math.min((height / contentHeight) * height, SCROLL_INDICATOR_MAX_HEIGHT),
                                        Math.min((height / contentHeight) * height, SCROLL_INDICATOR_MAX_HEIGHT),
                                    ],
                                    extrapolate: 'clamp',
                                }),
                                transform: [
                                    {
                                        translateY: scrollY.interpolate({
                                            inputRange: [0, Math.max(1, contentHeight - height)],
                                            outputRange: [
                                                0,
                                                height - SCROLL_INDICATOR_MAX_HEIGHT - 20, // 20 for bottom padding/input
                                            ],
                                            extrapolate: 'clamp',
                                        }),
                                    },
                                ],
                            },
                        ]}
                    />


                </View>
            )}
            {/* Input Bar */}
            <LinearGradient
                colors={['#c28fff', '#91b0ff']} // lighter gradient colors
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.gradientBorder}
            >
                <View style={styles.inputInner}>
                    <TextInput
                        style={styles.input}
                        placeholder=""
                        value={input}
                        onChangeText={setInput}
                        cursorColor={"#000000"}
                    />
                    <TouchableOpacity
                        style={[
                            styles.buttonSearch,
                            {
                                backgroundColor: input.trim() === '' ? '#cccccc' : '#0087FA',
                                borderBottomColor: input.trim() === '' ? '#7a7878' : '#0868cfff',
                            }
                        ]}
                        activeOpacity={0.7}
                        onPress={handleSearch}
                        disabled={input.trim() === ''}
                    >
                        <Image
                            source={require('../assets/inspire_search.png')}
                            style={styles.searcharrow}
                        />
                    </TouchableOpacity>
                </View>
            </LinearGradient>

        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollIndicator: {
        width: 4,
        backgroundColor: 'white',
        position: 'absolute',
        right: 5,
        top: 0,
        borderRadius: 2,
    },
    micButton: {
        height: ScaleFont(40),
        width: ScaleFont(40),
        borderRadius: ScaleFont(8),
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: ScaleFont(10),
    },
    micIcon: {
        width: ScaleFont(30),
        height: ScaleFont(30),
    },
    gradientCircle: {
        width: ScaleFont(47),
        height: ScaleFont(47),
        borderRadius: ScaleFont(35),
        alignItems: 'center',
        justifyContent: 'center',
        padding: ScaleFont(3),
    },
    inspirelogo: {
        width: ScaleFont(45),
        height: ScaleFont(45),
        borderRadius: ScaleFont(30),
    },
    innerCircle: {
        flex: 1,
        borderRadius: ScaleFont(50),
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
    },
    chatbotText: {
        fontSize: ScaleFont(13),
        fontFamily: Fonts.PoppinsMedium,
        marginBottom: ScaleFont(6),
    },
    gradientBorder: {
        margin: ScaleFont(20),
        borderRadius: ScaleFont(16),
        padding: ScaleFont(2),
    }, inputInner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: ScaleFont(14),
        paddingHorizontal: ScaleFont(5),
        paddingVertical: ScaleFont(5),
    },
    userChatContainer: {
        backgroundColor: '#fff',
        alignSelf: 'flex-end',
        borderRadius: 12,
        padding: 10,
        marginVertical: 5,
        maxWidth: '60%',
    },
    userChatText: {
        textAlign: 'left',
        color: '#00366B',
        fontFamily: Fonts.PoppinsRegular
    },
    chatBotrGradientContainer: {
        borderRadius: 12,
        padding: 1,
        marginVertical: 5,
        alignSelf: 'flex-start',
    },
    chatBotContainer: {
        backgroundColor: '#fff',
        borderRadius: 10,
        padding: 9,
        maxWidth: '70%',
    },
    chatBotText: {
        textAlign: 'left', color: '#00366B', fontFamily: Fonts.PoppinsRegular
    },



    input: {
        flex: 1,
        fontSize: ScaleFont(14),
    },

    header: {
        marginTop: ScaleFont(10),
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 15,
    },
    backButton: {
        marginRight: ScaleFont(10),
    },

    logo: {
        width: ScaleFont(150),
        height: ScaleFont(60),
        marginStart: ScaleFont(10)
    },
    iconContainer: {
        marginTop: ScaleFont(40),
        alignItems: 'center',
    },
    iconText: {
        marginTop: ScaleFont(10),
        fontSize: ScaleFont(18),
        color: '#9B59B6',
    },
    buttonsContainer: {
        marginTop: ScaleFont(30),
        paddingHorizontal: ScaleFont(10),
        alignItems: 'center',
    },
    messageContainer: {
        marginTop: ScaleFont(30),
        paddingHorizontal: ScaleFont(10),
    },
    button: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        paddingVertical: ScaleFont(10),
        paddingHorizontal: ScaleFont(15),
        borderRadius: ScaleFont(30),
        margin: ScaleFont(10),
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    chotView: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        paddingVertical: ScaleFont(10),
        paddingHorizontal: ScaleFont(15),
        borderRadius: ScaleFont(10),
        margin: ScaleFont(10),
        maxWidth: '70%',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    buttonSearch: {
        height: ScaleFont(50),
        width: ScaleFont(50),
        backgroundColor: '#0087FA',
        borderRadius: ScaleFont(8),
        borderBottomWidth: ScaleFont(4),
        borderBottomColor: '#0868cfff',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: ScaleFont(3),
        },
        shadowOpacity: 0.1,
        shadowRadius: ScaleFont(4),
        elevation: 3,
    },
    text: {
        fontSize: ScaleFont(16),
        color: '#007AFF',
    },
    buttonText: {
        fontSize: ScaleFont(12),
        color: '#000',
        fontFamily: Fonts.PoppinsRegular,
        flexShrink: 1,
    },
    icon: {
        width: ScaleFont(10),
        height: ScaleFont(10),
        marginLeft: ScaleFont(5),
    },
    backarrowicon: {
        width: ScaleFont(25),
        height: ScaleFont(15),
    },
    searcharrow: {
        width: ScaleFont(20),
        height: ScaleFont(20),
    },
    inputContainer: {
        flexDirection: 'row',
        margin: ScaleFont(20),
        borderRadius: ScaleFont(16),
        backgroundColor: '#fff',
        alignItems: 'center',
        paddingHorizontal: ScaleFont(15),
        paddingVertical: ScaleFont(5),
        borderWidth: ScaleFont(2),
        borderColor: 'red'
    },

    sendButton: {
        backgroundColor: '#0078FF',
        borderRadius: ScaleFont(25),
        padding: ScaleFont(10),
        marginLeft: ScaleFont(10),
    },
});

export default InspireScreen;



