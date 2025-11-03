// import React, { useState } from 'react';
// import {
//     View,
//     Text,
//     TextInput,
//     TouchableOpacity,
//     StyleSheet,
//     SafeAreaView,
//     StatusBar,
//     KeyboardAvoidingView,
//     Platform,
//     ScrollView,
//     Dimensions,
//     Image,
// } from 'react-native';
// import { Fonts } from '../../common/Fonts';
// // import { CountryPicker } from 'react-native-country-codes-picker';
// import { countryCodes, CountryPicker } from "react-native-country-codes-picker";



// const { width, height } = Dimensions.get('window');
// const ScaleFont = (size: number) => (width / 375) * size;
// const verticalScale = (size: number) => (height / 812) * size;

// const Header = () => (
//     <View style={styles.header}>
//         <TouchableOpacity
//             // onPress={onBack}
//             style={styles.backButton}>
//             <Image
//                 source={require("../../assets/back_arrow_black.png")}
//                 style={styles.backarrowImage}
//                 resizeMode="contain"
//             />
//         </TouchableOpacity>
//         <View style={styles.logoSection}>
//             <Image
//                 source={require("../../assets/logo.png")}
//                 style={styles.logoImage}
//                 resizeMode="contain"
//             />
//         </View>

//     </View>



// );

// export const RegisterScreen = () => {
//     const [fullName, setFullName] = useState('');
//     const [phoneNumber, setPhoneNumber] = useState('');
//     const [selectedCountryCode, setSelectedCountryCode] = useState('+91');
//     const [selectedCountryFlag, setSelectedCountryFlag] = useState('🇮🇳');
//     const [selectedCountryName, setSelectedCountryName] = useState('India');
//     const [showCountryPicker, setShowCountryPicker] = useState(true);

//     const handleSendCode = () => {
//         console.log('Send code for:', { fullName, phoneNumber });
//     };

//     return (
//         <SafeAreaView style={styles.container}>
//             <StatusBar barStyle="dark-content" />
//             <Header />

//             <KeyboardAvoidingView
//                 behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
//                 style={styles.flex}>
//                 <ScrollView
//                     contentContainerStyle={styles.scrollContent}
//                     showsVerticalScrollIndicator={false}>

//                     <View style={styles.formSection}>
//                         <Text style={styles.label}>Full name</Text>
//                         <TextInput
//                             style={styles.input}
//                             value={fullName}
//                             onChangeText={setFullName}
//                             placeholder="Enter Name"
//                             placeholderTextColor="#A0AEC0"
//                         />
//                     </View>

//                     <View style={styles.formSection}>
//                         <Text style={styles.label}>Phone number</Text>
//                         <Text style={styles.description}>
//                             Enter your mobile number to receive updates, sign in and recover your account easily.
//                         </Text>

//                         <View style={styles.phoneInputContainer}>
//                             <TouchableOpacity
//                                 style={styles.countryCodeContainer}
//                                 onPress={() => setShowCountryPicker(true)}
//                             >
//                                 <View style={styles.flagCircle}>
//                                     <Text style={styles.flag}>{selectedCountryFlag}</Text>
//                                 </View>
//                                 <Text style={styles.countryCode}>{selectedCountryCode}</Text>
//                             </TouchableOpacity>
//                             <TextInput
//                                 style={styles.phoneInput}
//                                 value={phoneNumber}
//                                 onChangeText={setPhoneNumber}
//                                 placeholder="9325451346"
//                                 placeholderTextColor="#A0AEC0"
//                                 keyboardType="phone-pad"
//                                 maxLength={10}
//                             />
//                         </View>

//                         <Text style={styles.hint}>
//                             We'll send you a 6-digit verification code to continue
//                         </Text>
//                     </View>

//                     <TouchableOpacity style={styles.button} onPress={handleSendCode}>
//                         <Text style={styles.buttonText}>Send code</Text>
//                     </TouchableOpacity>
//                     <CountryPicker
//                         show={showCountryPicker}
//                         pickerButtonOnPress={(item) => {
//                             console.log("##country", item.dial_code)
//                             setSelectedCountryCode(item.dial_code); // Some libs use 'dial_code' instead of 'code'
//                             setSelectedCountryFlag(item.flag); // Or item.emoji based on picker
//                             setSelectedCountryName(item.name);
//                             setShowCountryPicker(false);
//                         }}
//                         lang='en'
//                     />
//                 </ScrollView>
//             </KeyboardAvoidingView>
//         </SafeAreaView>
//     );
// };

// const styles = StyleSheet.create({
//     container: {
//         flex: 1,
//         backgroundColor: '#FFFFFF',
//     },
//     flex: {
//         flex: 1,
//     },
//     logoSection: { alignItems: "center", marginTop: ScaleFont(10) },
//     logoImage: { width: ScaleFont(110), height: ScaleFont(60), marginBottom: ScaleFont(15) },
//     scrollContent: {
//         flexGrow: 1,
//         paddingHorizontal: ScaleFont(20),
//         paddingBottom: verticalScale(30),
//     },
//     backarrowImage:
//     {
//         width: ScaleFont(20),
//         height: ScaleFont(20),
//     },

//     backButton: {
//         marginRight: ScaleFont(20),
//     },
//     backArrow: {
//         fontSize: 24,
//         color: '#007AFF',
//     },
//     flagCircle: {
//         width: 32,
//         height: 32,
//         borderRadius: 16, // half the width & height for circle
//         backgroundColor: '#F0F0F0', // optional: subtle background
//         alignItems: 'center',
//         justifyContent: 'center',
//         marginRight: 8, // adjust as needed
//     },
//     header: {
//         flexDirection: 'row',
//         alignItems: 'center',
//         paddingHorizontal: ScaleFont(20),
//         paddingVertical: verticalScale(16),
//         borderBottomWidth: 1,
//         borderBottomColor: '#F0F0F0',
//     },

//     logo: {
//         fontSize: ScaleFont(20),
//         marginLeft: ScaleFont(8),
//     },
//     logoBlue: {
//         color: '#0066CC',
//     },
//     logoOrange: {
//         color: '#FF6B35',
//     },
//     logoDomain: {
//         color: '#0066CC',
//     },
//     formSection: {
//         marginTop: verticalScale(24),
//     },
//     label: {
//         fontSize: ScaleFont(14),
//         fontFamily: Fonts.PoppinsMedium,
//         color: '#00366B',
//         marginBottom: verticalScale(8),
//     },
//     description: {
//         fontSize: ScaleFont(12),
//         fontFamily: Fonts.PoppinsRegular,
//         color: '#4A5568',
//         lineHeight: ScaleFont(18),
//         marginBottom: verticalScale(16),
//     },
//     input: {
//         backgroundColor: '#FFFFFF',
//         borderWidth: 2,
//         borderColor: '#F2F2F8',
//         borderRadius: ScaleFont(14),
//         paddingHorizontal: ScaleFont(16),
//         paddingVertical: verticalScale(14),
//         fontSize: ScaleFont(15),
//         color: '#0A2E52',
//     },
//     phoneInputContainer: {
//         flexDirection: 'row',
//         alignItems: 'center',
//         backgroundColor: '#FFFFFF',
//         borderWidth: 1,
//         borderColor: '#E2E8F0',
//         borderRadius: ScaleFont(14),
//         overflow: 'hidden',
//     },
//     countryCodeContainer: {
//         flexDirection: 'row',
//         alignItems: 'center',
//         paddingStart: ScaleFont(12),
//         paddingVertical: verticalScale(10),
//         borderRightColor: '#E2E8F0',
//     },
//     flag: {
//         fontSize: ScaleFont(20),
//         // marginRight: ScaleFont(6),
//         // borderRadius: 10,

//     },
//     countryCode: {
//         fontSize: ScaleFont(15),
//         // paddingStart: ScaleFont(10),
//         color: '#0A2E52',
//     },
//     phoneInput: {
//         flex: 1,
//         paddingHorizontal: ScaleFont(1),
//         paddingVertical: verticalScale(14),
//         fontSize: ScaleFont(15),
//         color: '#0A2E52',
//     },
//     hint: {
//         fontSize: ScaleFont(12),
//         color: '#718096',
//         marginTop: verticalScale(12),
//         lineHeight: ScaleFont(16),
//     },
//     button: {
//         backgroundColor: '#0066FF',
//         borderRadius: ScaleFont(8),
//         paddingVertical: verticalScale(16),
//         alignItems: 'center',
//         marginTop: verticalScale(32),
//         shadowColor: '#0066FF',
//         shadowOffset: { width: 0, height: 4 },
//         shadowOpacity: 0.2,
//         shadowRadius: 8,
//         elevation: 4,
//     },
//     buttonText: {
//         color: '#FFFFFF',
//         fontSize: ScaleFont(16),
//         fontWeight: '600',
//     },
// });

import React, { useState, useMemo } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    StatusBar,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Dimensions,
    Image,
    FlatList,
} from 'react-native';
import { Fonts } from '../../common/Fonts';
import { countryCodes } from "react-native-country-codes-picker";

const { width, height } = Dimensions.get('window');
const ScaleFont = (size: number) => (width / 375) * size;
const verticalScale = (size: number) => (height / 812) * size;

const Header = () => (
    <View style={styles.header}>
        <TouchableOpacity style={styles.backButton}>
            <Image
                source={require("../../assets/back_arrow_black.png")}
                style={styles.backarrowImage}
                resizeMode="contain"
            />
        </TouchableOpacity>
        <View style={styles.logoSection}>
            <Image
                source={require("../../assets/logo.png")}
                style={styles.logoImage}
                resizeMode="contain"
            />
        </View>
    </View>
);

export const RegisterScreen = () => {
    const [fullName, setFullName] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [selectedCountryCode, setSelectedCountryCode] = useState('+91');
    const [selectedCountryFlag, setSelectedCountryFlag] = useState('🇮🇳');
    const [selectedCountryName, setSelectedCountryName] = useState('India');
    const [showCountryPicker, setShowCountryPicker] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    // Filter countries based on search query
    const filteredCountries = useMemo(() => {
        if (!searchQuery.trim()) {
            return countryCodes;
        }
        const query = searchQuery.toLowerCase();
        return countryCodes.filter(
            (country) =>
                country.name?.en.toLowerCase().includes(query) ||
                country.dial_code.includes(query)
        );
    }, [searchQuery]);

    const handleSendCode = () => {
        console.log('Send code for:', { fullName, phoneNumber });
    };

    const handleCountrySelect = (item: any) => {
        setSelectedCountryCode(item.dial_code);
        setSelectedCountryFlag(item.flag);
        setSelectedCountryName(item.name?.en || item.name);
        setShowCountryPicker(false);
        setSearchQuery('');
    };

    const renderCountryItem = ({ item }: any) => (
        <TouchableOpacity
            style={styles.countryItem}
            onPress={() => handleCountrySelect(item)}
        >
            <Text style={styles.countryFlag}>{item.flag}</Text>
            <Text style={styles.countryNameText} numberOfLines={1}>
                {item.name?.en || item.name}
            </Text>
            <Text style={styles.dialCodeText}>{item.dial_code}</Text>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            
            <Header />

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.flex}>
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    nestedScrollEnabled={true}>

                    <View style={styles.formSection}>
                        <Text style={styles.label}>Full name</Text>
                        <TextInput
                            style={styles.input}
                            value={fullName}
                            onChangeText={setFullName}
                            placeholder="Enter Name"
                            placeholderTextColor="#A0AEC0"
                        />
                    </View>

                    <View style={styles.formSection}>
                        <Text style={styles.label}>Phone number</Text>
                        <Text style={styles.description}>
                            Enter your mobile number to receive updates, sign in and recover your account easily.
                        </Text>

                        <View style={styles.phoneInputContainer}>
                            <TouchableOpacity
                                style={styles.countryCodeContainer}
                                onPress={() => setShowCountryPicker(!showCountryPicker)}
                            >
                                <View style={styles.flagCircle}>
                                    <Text style={styles.flag}>{selectedCountryFlag}</Text>
                                </View>
                                <Text style={styles.countryCode}>{selectedCountryCode}</Text>

                            </TouchableOpacity>
                            <TextInput
                                style={styles.phoneInput}
                                value={phoneNumber}
                                onChangeText={setPhoneNumber}
                                placeholder="9325451346"
                                placeholderTextColor="#A0AEC0"
                                keyboardType="phone-pad"
                                maxLength={10}
                            />
                        </View>

                        {/* Country Picker Dropdown */}
                        {showCountryPicker && (
                            <View style={styles.pickerContainer}>
                                <View style={styles.searchContainer}>
                                    <TextInput
                                        style={styles.searchInput}
                                        value={searchQuery}
                                        onChangeText={setSearchQuery}
                                        placeholder="Search country or code..."
                                        placeholderTextColor="#A0AEC0"
                                        autoFocus={true}
                                    />
                                    <TouchableOpacity
                                        style={styles.closeButton}
                                        onPress={() => {
                                            setShowCountryPicker(false);
                                            setSearchQuery('');
                                        }}
                                    >
                                        <Text style={styles.closeButtonText}>✕</Text>
                                    </TouchableOpacity>
                                </View>
                                <FlatList
                                    data={filteredCountries}
                                    renderItem={renderCountryItem}
                                    keyExtractor={(item, index) => `${item.code}-${index}`}
                                    style={styles.countryList}
                                    showsVerticalScrollIndicator={true}
                                    keyboardShouldPersistTaps="handled"
                                    nestedScrollEnabled={true}
                                    ListEmptyComponent={
                                        <Text style={styles.emptyText}>
                                            No countries found
                                        </Text>
                                    }
                                />
                            </View>
                        )}

                        <Text style={styles.hint}>
                            We'll send you a 6-digit verification code to continue
                        </Text>
                    </View>

                    <TouchableOpacity style={styles.button} onPress={handleSendCode}>
                        <Text style={styles.buttonText}>Send code</Text>
                    </TouchableOpacity>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    flex: {
        flex: 1,
    },
    logoSection: { alignItems: "center", marginTop: ScaleFont(10) },
    logoImage: { width: ScaleFont(110), height: ScaleFont(60), marginBottom: ScaleFont(15) },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: ScaleFont(20),
        paddingBottom: verticalScale(30),
        // backgroundColor:'red'
    },
    backarrowImage: {
        width: ScaleFont(20),
        height: ScaleFont(20),
    },
    backButton: {
        marginRight: ScaleFont(20),
    },
    flagCircle: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#F0F0F0',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 8,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: ScaleFont(20),
    },
    formSection: {
        marginTop: verticalScale(24),
    },
    label: {
        fontSize: ScaleFont(18),
        fontFamily: Fonts.PoppinsMedium,
        color: '#00366B',
        marginBottom: verticalScale(8),
    },
    description: {
        fontSize: ScaleFont(12),
        fontFamily: Fonts.PoppinsRegular,
        color: '#4A5568',
        lineHeight: ScaleFont(18),
        marginBottom: verticalScale(16),
    },
    input: {
        backgroundColor: '#FFFFFF',
        borderWidth: 2,
        borderColor: '#F2F2F8',
        borderRadius: ScaleFont(14),
        paddingHorizontal: ScaleFont(16),
        paddingVertical: verticalScale(14),
        fontSize: ScaleFont(14),
        color: '#0A2E52',
    },
    phoneInputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: ScaleFont(14),
        overflow: 'hidden',
    },
    countryCodeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingStart: ScaleFont(12),
        paddingVertical: verticalScale(10),
        borderRightColor: '#E2E8F0',
    },
    flag: {
        fontSize: ScaleFont(20),
    },
    countryCode: {
        fontSize: ScaleFont(15),
        color: '#0A2E52',
    },
    dropdownIcon: {
        fontSize: ScaleFont(10),
        color: '#718096',
    },
    phoneInput: {
        flex: 1,
        // paddingHorizontal: ScaleFont(12),
        paddingVertical: verticalScale(14),
        fontSize: ScaleFont(15),
        color: '#0A2E52',
    },
    hint: {
        fontSize: ScaleFont(12),
        color: '#292F36',
        marginTop: verticalScale(12),
        lineHeight: ScaleFont(16),
    },
    button: {
        backgroundColor: '#0066FF',
        borderRadius: ScaleFont(8),
        paddingVertical: verticalScale(16),
        alignItems: 'center',
        marginTop: verticalScale(32),
        shadowColor: '#0066FF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: ScaleFont(16),
        fontWeight: '600',
    },
    // Country Picker Styles
    pickerContainer: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: ScaleFont(14),
        marginTop: verticalScale(8),
        height: verticalScale(300),
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: ScaleFont(12),
        paddingVertical: verticalScale(8),
        borderBottomWidth: 1,
        borderBottomColor: '#E2E8F0',
    },
    searchInput: {
        flex: 1,
        fontSize: ScaleFont(14),
        color: '#0A2E52',
        paddingVertical: verticalScale(8),
        paddingHorizontal: ScaleFont(8),
    },
    closeButton: {
        padding: ScaleFont(8),
    },
    closeButtonText: {
        fontSize: ScaleFont(18),
        color: '#718096',
        fontWeight: 'bold',
    },
    countryList: {
        flex: 1,
    },
    countryItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: ScaleFont(16),
        paddingVertical: verticalScale(12),
        borderBottomWidth: 1,
        borderBottomColor: '#F7FAFC',
    },
    countryFlag: {
        fontSize: ScaleFont(24),
        marginRight: ScaleFont(12),
    },
    countryNameText: {
        flex: 1,
        fontSize: ScaleFont(14),
        color: '#0A2E52',
        fontFamily: Fonts.PoppinsRegular,
    },
    dialCodeText: {
        fontSize: ScaleFont(14),
        color: '#718096',
        fontFamily: Fonts.PoppinsMedium,
    },
    emptyText: {
        textAlign: 'center',
        padding: verticalScale(20),
        fontSize: ScaleFont(14),
        color: '#A0AEC0',
        fontFamily: Fonts.PoppinsRegular,
    },
});