// import React, { useState, useRef } from 'react';
// import {
//   View,
//   Text,
//   ScrollView,
//   TouchableOpacity,
//   StyleSheet,
//   Modal,
//   Pressable,
//   Image,
//   I18nManager,
//   Platform
// } from 'react-native';
// import Icon from 'react-native-vector-icons/MaterialIcons';
// import { ScaleFont } from '../common/ScaleFonts';
// import { Fonts } from '../common/Fonts';
// import { NativeStackNavigationProp } from '@react-navigation/native-stack';
// import { RootStackParamList } from '../navigations/AppNavigator';
// import { useNavigation } from '@react-navigation/native';

// const expressVisaIcon = "https://cdn-icons-png.flaticon.com/512/3388/3388651.png";

// const visaListMock = [
//   {
//     title: "Tourist",
//     tag: "Best value",
//     stayDuration: "Up to 14 days",
//     entryType: "Single",
//     validity: "30 days",
//     stayWindow: "",
//     getInDays: "5 days on 11 Oct 2025",
//     totalFees: "₹2100",
//     feeLabel: "Standard",
//     visaType: 'Standard visa',
//     icon: null
//   },
//   {
//     title: "Tourist",
//     tag: "Best price",
//     stayDuration: "Up to 30 days",
//     entryType: "Multiple",
//     validity: "60 days",
//     stayWindow: "90 days within 180 days (rolling)",
//     getInDays: "3 days on 09 Oct 2025",
//     totalFees: "₹2600",
//     feeLabel: "Express visa",
//     visaType: 'Express visa',
//     icon: expressVisaIcon
//   },
//   {
//     title: "Business",
//     tag: "Fastest",
//     stayDuration: "Up to 14 days",
//     entryType: "Single",
//     validity: "30 days",
//     stayWindow: "90 days within 180 days (rolling)",
//     getInDays: "5 days on 11 Oct 2025",
//     totalFees: "₹2100",
//     feeLabel: "Standard",
//     visaType: 'Standard visa',
//     icon: null,
//   },
//   {
//     title: "Business",
//     tag: "Popular",
//     stayDuration: "Up to 30 days",
//     entryType: "Multiple",
//     validity: "60 days",
//     stayWindow: "90 days within 180 days (rolling)",
//     getInDays: "3 days on 09 Oct 2025",
//     totalFees: "₹2600",
//     feeLabel: "Express visa",
//     visaType: 'Express visa',
//     icon: expressVisaIcon
//   },
//   {
//     title: "Transit",
//     tag: "Best value",
//     stayDuration: "Up to 90 days",
//     entryType: "Multiple",
//     validity: "60 days",
//     stayWindow: "90 days within 180 days (rolling)",
//     getInDays: "5 days on 11 Oct 2025",
//     totalFees: "₹2100",
//     feeLabel: "Standard",
//     visaType: 'Standard visa',
//     icon: null
//   },
// ];

// const visaProcessingSpeedMock = [
//   { label: 'All', value: 'All', icon: null },
//   { label: 'Standard Visa', value: 'Standard visa', icon: null },
//   { label: 'Express Visa', value: 'Express visa', icon: expressVisaIcon },
//   { label: "Premium visa", value: "Premium visa", icon: null },
//   { label: "VIP visa", value: "VIP visa", icon: null },
// ];

// const visaPurposeMock = [
//   { label: 'All', value: 'All' },
//   { label: 'Tourist', value: 'Tourist' },
//   { label: 'Business', value: 'Business' },
//   { label: 'Transit', value: 'Transit' },
// ];

// const CompareVisaScreen = () => {
//   const [selectedPurpose, setSelectedPurpose] = useState('All');
//   const [selectedSpeed, setSelectedSpeed] = useState('All');
//   const [showPurposeModal, setShowPurposeModal] = useState(false);
//   const [showSpeedModal, setShowSpeedModal] = useState(false);
//   const [viewMode, setViewMode] = useState('table'); // 'list' or 'table'
//   const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

//   const filteredVisas = visaListMock.filter(visa => {
//     const purposeMatch = selectedPurpose === 'All' || visa.title === selectedPurpose;
//     const speedMatch = selectedSpeed === 'All' || visa.visaType === selectedSpeed;
//     return purposeMatch && speedMatch;
//   });

//   const renderDropdown = (label, value, onPress, infoIcon = false) => (
//     <View style={styles.dropdownContainer}>
//       <View style={styles.dropdownHeader}>
//         <Text style={styles.dropdownLabel}>{label}</Text>
//         {/* {infoIcon && <Text style={styles.infoIcon}>ⓘ</Text>} */}
//         <Image
//           source={require('../assets/info.png')}
//           style={styles.info}
//           resizeMode="contain"
//         />
//       </View>
//       <TouchableOpacity style={styles.dropdown} onPress={onPress}>
//         <Text style={styles.dropdownText}>{value}</Text>
//         {/* <Text style={styles.dropdownArrow}>▼</Text> */}
//         <Image
//           source={require('../assets/downArrow.png')}
//           style={styles.downArrow}
//           resizeMode="contain"
//         />
//       </TouchableOpacity>
//     </View>
//   );

//   const renderModal = (visible, onClose, title, options, onSelect, selectedValue) => (
//     <Modal
//       visible={visible}
//       transparent
//       animationType="fade"
//       onRequestClose={onClose}
//     >
//       <Pressable style={styles.modalOverlay} onPress={onClose}>
//         <View style={styles.modalContent}>
//           <View style={styles.modalHeader}>
//             <Text style={styles.modalTitle}>{title}</Text>

//             <View style={styles.closeWrapper}>
//               <TouchableOpacity style={styles.closeCircle} onPress={onClose}>
//                 <Icon name="close" size={24} color="#000000" />
//               </TouchableOpacity>
//             </View>
//           </View>
//           <View style={styles.modalOptionsContainer}>
//             {options.map((option, index) => {
//               const isSelected = selectedValue === 'All' 
//                 ? true 
//                 : selectedValue === option.value;
//               return (
//                 <TouchableOpacity
//                   key={index}
//                   style={[
//                     styles.modalOption,
//                     isSelected && styles.modalOptionSelected
//                   ]}
//                   onPress={() => {
//                     onSelect(option.value);
//                     onClose();
//                   }}
//                 >
//                   {option.icon && (
//                     <Image source={{ uri: option.icon }} style={styles.optionIcon} />
//                   )}
//                   <Text style={[
//                     styles.modalOptionText,
//                     isSelected && styles.modalOptionTextSelected
//                   ]}>{option.label}</Text>
//                 </TouchableOpacity>
//               );
//             })}
//           </View>
//         </View>
//       </Pressable>
//     </Modal>
//   );

//   const renderListView = () => (
//     <ScrollView style={styles.listContainer}>
//       {filteredVisas.map((visa, index) => (
//         <View key={index} style={styles.card}>
//           {/* Header */}
//           <View style={styles.cardHeader}>
//             <View>
//               <Text style={styles.cardTitle}>{visa.title}</Text>
//               {visa.tag && (
//                 <View style={styles.cardTag}>
//                   <Text style={styles.cardTagText}>{visa.tag}</Text>
//                 </View>
//               )}
//             </View>
//             <View style={styles.priceContainer}>
//               <Text style={styles.cardPrice}>{visa.totalFees}</Text>
//               <View style={styles.cardFeeLabel}>
//                 {visa.icon && (
//                   <Image source={{ uri: visa.icon }} style={styles.cardFeeIcon} />
//                 )}
//                 <Text style={styles.cardFeeLabelText}>{visa.feeLabel}</Text>
//               </View>
//             </View>
//           </View>

//           {/* Details Grid */}
//           <View style={styles.detailsGrid}>
//             <View style={styles.detailRow}>
//               <View style={styles.detailItem}>
//                 <Text style={styles.detailLabel}>Stay duration</Text>
//                 <Text style={styles.detailValue}>{visa.stayDuration}</Text>
//               </View>
//               <View style={styles.detailItem}>
//                 <Text style={styles.detailLabel}>Entry type</Text>
//                 <Text style={styles.detailValue}>{visa.entryType}</Text>
//               </View>
//             </View>

//             <View style={styles.detailRow}>
//               <View style={styles.detailItem}>
//                 <Text style={styles.detailLabel}>Validity period</Text>
//                 <Text style={styles.detailValue}>{visa.validity}</Text>
//               </View>
//               <View style={styles.detailItem}>
//                 <Text style={styles.detailLabel}>Stay window</Text>
//                 <Text style={styles.detailValue}>
//                   {visa.stayWindow || 'Subject to immigration approval'}
//                 </Text>
//               </View>
//             </View>

//             <View style={styles.detailRowFull}>
//               <Text style={styles.detailLabel}>Get in</Text>
//               <Text style={styles.detailValue}>{visa.getInDays}</Text>
//             </View>
//           </View>

//           {/* Select Button */}
//           {/* <TouchableOpacity style={styles.cardSelectButton}>
//             <Text style={styles.cardSelectButtonText}>Select</Text>
//           </TouchableOpacity> */}
//           <TouchableOpacity
//             style={[
//               styles.cardSelectButton,
//               {
//                 backgroundColor: "#0080FF",
//                 borderColor: "#0868cf",
//               },
//             ]}
//           // onPress={() => handleVerify(otp.join(''))}
//           >
//             <Text style={styles.cardSelectButtonText}>Select</Text>
//           </TouchableOpacity>
//         </View>
//       ))}
//     </ScrollView>
//   );

//   const renderTableView = () => {
//     const rowData = [
//       { label: 'Stay duration', key: 'stayDuration', type: 'text' },
//       { label: 'Entry type', key: 'entryType', type: 'text' },
//       { label: 'Validity period', key: 'validity', type: 'text' },
//       { label: 'Stay window', key: 'stayWindow', type: 'text' },
//       { label: 'Get in', key: 'getInDays', type: 'text' },
//       { label: 'Total', key: 'total', type: 'price' },
//       { label: '', key: 'button', type: 'button' },
//     ];

//     const scrollViewRef = useRef<ScrollView>(null);
//     const fixedColumnRef = useRef<ScrollView>(null);
//     const scrollingMainRef = useRef(false);
//     const scrollingFixedRef = useRef(false);

//     const handleScroll = (event: any) => {
//       if (scrollingFixedRef.current) return;
//       const offsetY = event.nativeEvent.contentOffset.y;
//       scrollingMainRef.current = true;
//       if (fixedColumnRef.current) {
//         fixedColumnRef.current.scrollTo({ y: offsetY, animated: false });
//       }
//       requestAnimationFrame(() => {
//         scrollingMainRef.current = false;
//       });
//     };

//     const handleFixedScroll = (event: any) => {
//       if (scrollingMainRef.current) return;
//       const offsetY = event.nativeEvent.contentOffset.y;
//       scrollingFixedRef.current = true;
//       if (scrollViewRef.current) {
//         scrollViewRef.current.scrollTo({ y: offsetY, animated: false });
//       }
//       requestAnimationFrame(() => {
//         scrollingFixedRef.current = false;
//       });
//     };

//     return (
//       <View style={styles.tableWrapper}>
//         {/* Fixed First Column */}
//         <View style={styles.fixedColumnContainer}>
//           <ScrollView
//             ref={fixedColumnRef}
//             onScroll={handleFixedScroll}
//             scrollEventThrottle={16}
//             showsVerticalScrollIndicator={false}
//             style={styles.fixedColumnScroll}
//           >
//             <View style={styles.fixedColumn}>
//               {/* Header Row - First Column */}
//               <View style={[styles.fixedCell, styles.headerCell, styles.firstRowCell]}>
//                 <Text style={styles.headerText}></Text>
//               </View>

//               {/* Data Rows - First Column */}
//               {rowData.map((row, rowIndex) => (
//                 <View
//                   key={rowIndex}
//                   style={[
//                     styles.fixedCell,
//                     styles.labelCell,
//                     rowIndex === rowData.length - 1 && styles.fixedLastRowCell
//                   ]}
//                 >
//                   <Text style={styles.labelText}>{row.label}</Text>
//                 </View>
//               ))}
//             </View>
//           </ScrollView>
//         </View>

//         {/* Scrollable Content */}
//         <ScrollView
//           style={styles.scrollableContainer}
//           horizontal
//           showsHorizontalScrollIndicator={true}
//         >
//           <ScrollView
//             ref={scrollViewRef}
//             onScroll={handleScroll}
//             scrollEventThrottle={16}
//             showsVerticalScrollIndicator={false}
//           >
//             <View style={styles.scrollableTable}>
//               {/* Header Row */}
//               <View style={styles.tableRow}>
//                 {filteredVisas.map((visa, index) => (
//                   <View 
//                     key={index} 
//                     style={[
//                       styles.tableCell, 
//                       styles.headerCell, 
//                       styles.firstRowCell,
//                       index === filteredVisas.length - 1 && styles.lastCell
//                     ]}
//                   >
//                     <View style={styles.visaHeader}>
//                       <Text style={styles.visaTitle}>{visa.title}</Text>
//                       {visa.tag && (
//                         <View style={styles.tagContainer}>
//                           <Text style={styles.tagText}>{visa.tag}</Text>
//                         </View>
//                       )}
//                     </View>
//                   </View>
//                 ))}
//               </View>

//               {/* Stay Duration Row */}
//               <View style={styles.tableRow}>
//                 {filteredVisas.map((visa, index) => (
//                   <View 
//                     key={index} 
//                     style={[
//                       styles.tableCell,
//                       index === filteredVisas.length - 1 && styles.lastCell
//                     ]}
//                   >
//                     <Text style={styles.cellText}>{visa.stayDuration}</Text>
//                   </View>
//                 ))}
//               </View>

//               {/* Entry Type Row */}
//               <View style={styles.tableRow}>
//                 {filteredVisas.map((visa, index) => (
//                   <View 
//                     key={index} 
//                     style={[
//                       styles.tableCell,
//                       index === filteredVisas.length - 1 && styles.lastCell
//                     ]}
//                   >
//                     <Text style={styles.cellText}>{visa.entryType}</Text>
//                   </View>
//                 ))}
//               </View>

//               {/* Validity Period Row */}
//               <View style={styles.tableRow}>
//                 {filteredVisas.map((visa, index) => (
//                   <View 
//                     key={index} 
//                     style={[
//                       styles.tableCell,
//                       index === filteredVisas.length - 1 && styles.lastCell
//                     ]}
//                   >
//                     <Text style={styles.cellText}>{visa.validity}</Text>
//                   </View>
//                 ))}
//               </View>

//               {/* Stay Window Row */}
//               <View style={styles.tableRow}>
//                 {filteredVisas.map((visa, index) => (
//                   <View 
//                     key={index} 
//                     style={[
//                       styles.tableCell,
//                       index === filteredVisas.length - 1 && styles.lastCell
//                     ]}
//                   >
//                     <Text style={styles.cellText}>
//                       {visa.stayWindow || 'Subject to immigration approval'}
//                     </Text>
//                   </View>
//                 ))}
//               </View>

//               {/* Get in Days Row */}
//               <View style={styles.tableRow}>
//                 {filteredVisas.map((visa, index) => (
//                   <View 
//                     key={index} 
//                     style={[
//                       styles.tableCell,
//                       index === filteredVisas.length - 1 && styles.lastCell
//                     ]}
//                   >
//                     <Text style={styles.cellText}>{visa.getInDays}</Text>
//                   </View>
//                 ))}
//               </View>

//               {/* Total Fees Row */}
//               <View style={styles.tableRow}>
//                 {filteredVisas.map((visa, index) => (
//                   <View 
//                     key={index} 
//                     style={[
//                       styles.tableCell,
//                       index === filteredVisas.length - 1 && styles.lastCell
//                     ]}
//                   >
//                     <Text style={styles.priceText}>{visa.totalFees}</Text>
//                     <View style={styles.feeLabelContainer}>
//                       {visa.icon && (
//                         <Image source={{ uri: visa.icon }} style={styles.feeIcon} />
//                       )}
//                       <Text style={styles.feeLabel}>{visa.feeLabel}</Text>
//                     </View>
//                   </View>
//                 ))}
//               </View>

//               {/* Select Button Row */}
//               <View style={[styles.tableRow, styles.lastRowCell]}>
//                 {filteredVisas.map((visa, index) => (
//                   <View 
//                     key={index} 
//                     style={[
//                       styles.tableCell, 
//                       styles.buttonCell,
//                       index === filteredVisas.length - 1 && styles.lastCell
//                     ]}
//                   >
//                     <TouchableOpacity
//                       style={[
//                         styles.tableSelectButton,
//                         {
//                           backgroundColor: "#0080FF",
//                           borderColor: "#0868cf",
//                         },
//                       ]}
//                     >
//                       <Text style={styles.tableSelectButtonText}>Select</Text>
//                     </TouchableOpacity>
//                   </View>
//                 ))}
//               </View>
//             </View>
//           </ScrollView>
//         </ScrollView>
//       </View>
//     );
//   };

//   return (
//     <View style={styles.container}>
//       {/* Header */}
//       <View style={styles.header}>
//         {/* <TouchableOpacity>
//           <Text style={styles.backButton}>←</Text>
//         </TouchableOpacity> */}
//         <TouchableOpacity
//           onPress={() => navigation.goBack()}
//           style={styles.iconButton}>
//           <Image
//             source={require('../assets/back_arrow_black.png')}
//             // style={styles.icon}
//             style={[styles.icon, I18nManager.isRTL && { transform: [{ scaleX: -1 }] }]}
//           />
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>Compare German visa</Text>
//         <View style={styles.viewToggleContainer}>
//           <TouchableOpacity
//             style={[
//               styles.viewToggleSection,
//               styles.viewToggleLeft,
//               viewMode === 'table' && styles.viewToggleActive
//             ]}
//             onPress={() => setViewMode('table')}
//             activeOpacity={0.8}
//           >
//             <Icon
//               name="format-list-bulleted"
//               size={ScaleFont(20)}
//               color={viewMode === 'table' ? '#FFFFFF' : '#00366B'}
//             />
//           </TouchableOpacity>
//           <TouchableOpacity
//             style={[
//               styles.viewToggleSection,
//               styles.viewToggleRight,
//               viewMode === 'list' && styles.viewToggleActive
//             ]}
//             onPress={() => setViewMode('list')}
//             activeOpacity={0.8}
//           >
//             <Icon
//               name="grid-view"
//               size={ScaleFont(20)}
//               color={viewMode === 'list' ? '#FFFFFF' : '#00366B'}
//             />
//           </TouchableOpacity>
//         </View>
//       </View>

//       {/* Filters */}
//       <View style={styles.filtersContainer}>
//         <View style={styles.filterRow}>
//           {renderDropdown(
//             'Visa purpose',
//             selectedPurpose,
//             () => setShowPurposeModal(true),
//             true
//           )}
//           {renderDropdown(
//             'Processing speed',
//             selectedSpeed,
//             () => setShowSpeedModal(true),
//             true
//           )}
//         </View>
//       </View>

//       {/* Content - List or Table View */}
//       {viewMode === 'list' ? renderListView() : renderTableView()}

//       {/* Modals */}
//       {renderModal(
//         showPurposeModal,
//         () => setShowPurposeModal(false),
//         'Visa purpose',
//         visaPurposeMock,
//         setSelectedPurpose,
//         selectedPurpose
//       )}
//       {renderModal(
//         showSpeedModal,
//         () => setShowSpeedModal(false),
//         'Processing speed',
//         visaProcessingSpeedMock,
//         setSelectedSpeed,
//         selectedSpeed
//       )}
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#FFFFFF',
//   },
//   info: {
//     height: 15,
//     width: 15,

//   },
//   iconButton: {
//     padding: ScaleFont(6),
//   },
//   closeWrapper: {
//     alignItems: 'center',
//     position: 'absolute',
//     top: -85,
//     left: 0,
//     right: 0,
//   },
//   closeCircle: {
//     backgroundColor: '#fff',
//     width: ScaleFont(33.67),
//     height: ScaleFont(33.67),
//     borderRadius: ScaleFont(21),
//     alignItems: 'center',
//     justifyContent: 'center',
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 3 },
//     shadowOpacity: 0.3,
//     shadowRadius: 3,
//     elevation: 5,
//   },
//   icon: {
//     width: ScaleFont(20),
//     height: ScaleFont(20),
//     resizeMode: 'contain',
//   },
//   downArrow: {
//     height: 10,
//     width: 10,

//   },
//   header: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     backgroundColor: '#FFFFFF',
//     borderBottomWidth: 1,
//     borderBottomColor: '#E0E0E0',
//     marginTop: Platform.OS === "ios" ? ScaleFont(30) : 0

//   },
//   backButton: {
//     fontSize: 24,
//     color: '#000',
//   },
//   headerTitle: {
//     fontSize: 16,
//     fontWeight: '600',
//     color: '#000',
//     flex: 1,
//     marginLeft: 12,
//   },
//   viewToggleContainer: {
//     flexDirection: 'row',
//     backgroundColor: '#FFFFFF',
//     borderRadius: ScaleFont(8),
//     borderWidth: 1,
//     borderColor: '#B3D9FF',
//     overflow: 'hidden',
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 1 },
//     shadowOpacity: 0.05,
//     shadowRadius: 2,
//     elevation: 1,
//   },
//   viewToggleSection: {
//     width: ScaleFont(35),
//     height: ScaleFont(25),
//     justifyContent: 'center',
//     alignItems: 'center',
//     backgroundColor: '#FFFFFF',
//   },
//   viewToggleLeft: {
//     borderTopLeftRadius: ScaleFont(7),
//     borderBottomLeftRadius: ScaleFont(7),
//   },
//   viewToggleRight: {
//     borderTopRightRadius: ScaleFont(7),
//     borderBottomRightRadius: ScaleFont(7),
//   },
//   viewToggleActive: {
//     backgroundColor: '#0080FF',
//   },
//   filtersContainer: {
//     backgroundColor: '#FFFFFF',
//     paddingHorizontal: 16,
//     paddingTop: 16,
//     paddingBottom: 12,
//   },
//   filterRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//   },
//   dropdownContainer: {
//     flex: 1,
//     marginHorizontal: 4,
//   },
//   dropdownHeader: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginBottom: 8,
//   },
//   dropdownLabel: {
//     fontSize: ScaleFont(14),
//     fontFamily: Fonts.PoppinsRegular,
//     color: '#00366B',
//     marginRight: 4,
//   },
//   infoIcon: {
//     fontSize: ScaleFont(15),
//     color: '#00366B',
//   },
//   dropdown: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     backgroundColor: '#EAEAEB',

//     borderRadius: ScaleFont(14),
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//   },
//   dropdownText: {
//     fontSize: ScaleFont(12),
//     fontFamily: Fonts.PoppinsMedium,
//     color: '#00366B',
//   },
//   dropdownArrow: {
//     fontSize: 10,
//     color: '#666',
//   },

//   // List View Styles
//   listContainer: {
//     flex: 1,
//     padding: 16,
//     backgroundColor: '#FFFFFF',
//   },
//   card: {
//     backgroundColor: '#FFFFFF',
//     borderRadius: 12,
//     padding: 16,
//     marginBottom: 16,
//     shadowColor: '#000',
//     borderWidth: 1,
//     borderColor: '#F2F2F8'
//     // shadowOffset: { width: 0, height: 2 },
//     // shadowOpacity: 0.1,
//     // shadowRadius: 4,
//     // elevation: 3,
//   },
//   cardHeader: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'flex-start',
//     marginBottom: 16,
//   },
//   cardTitle: {
//     fontSize: ScaleFont(14),
//     fontFamily: Fonts.PoppinsMedium,
//     color: '#00366B',
//     marginBottom: 6,
//   },
//   cardTag: {
//     backgroundColor: '#B0D8FF',
//     paddingHorizontal: 10,
//     paddingVertical: 4,
//     borderRadius: 12,
//     alignSelf: 'flex-start',
//   },
//   cardTagText: {
//     fontSize: ScaleFont(10),
//     fontFamily: Fonts.PoppinsRegular,
//     color: '#007AFF',
//     fontWeight: '500',
//   },
//   priceContainer: {
//     // alignItems: 'flex-end',
//   },
//   cardPrice: {
//     fontSize: ScaleFont(16),
//     fontFamily: Fonts.PoppinsMedium,
//     color: '#0087FA',
//     alignItems: 'flex-start',
//     marginBottom: 4,

//   },
//   cardFeeLabel: {
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   cardFeeIcon: {
//     width: 14,
//     height: 14,
//     marginRight: 4,
//   },
//   cardFeeLabelText: {
//     fontSize: ScaleFont(12),
//     fontFamily: Fonts.PoppinsRegular,
//     color: '#00366B',
//   },
//   detailsGrid: {
//     marginBottom: 16,
//   },
//   detailRow: {
//     flexDirection: 'row',
//     marginBottom: 12,
//   },
//   detailItem: {
//     flex: 1,
//     marginRight: 8,
//   },
//   detailRowFull: {
//     marginBottom: 12,
//   },
//   detailLabel: {
//     fontSize: ScaleFont(10),
//     fontFamily: Fonts.PoppinsRegular,
//     color: '#54595E',
//     marginBottom: 4,
//   },
//   detailValue: {
//     fontSize: ScaleFont(12),
//     fontFamily: Fonts.PoppinsRegular,
//     color: '#00366B',
//   },
//   cardSelectButton: {
//     width: "100%",
//     paddingVertical: ScaleFont(7),
//     borderRadius: ScaleFont(10),
//     borderBottomWidth: ScaleFont(6),
//     elevation: ScaleFont(3),
//     alignItems: 'center',
//     marginBottom: ScaleFont(40),
//     marginTop: 'auto',
//   },
//   cardSelectButtonText: {
//     color: '#FFFFFF',
//     fontSize: ScaleFont(10),
//     fontFamily: Fonts.PoppinsMedium
//   },

//   // Table View Styles
//   tableWrapper: {
//     flex: 1,
//     flexDirection: 'row',
//     backgroundColor: '#FFFFFF',
//   },
//   fixedColumnContainer: {
//     zIndex: 10,
//     backgroundColor: '#FFFFFF',
//     borderRightWidth: 1,
//     borderRightColor: '#D0D0D0',
//   },
//   fixedColumnScroll: {
//     flex: 1,
//   },
//   fixedColumn: {
//     backgroundColor: '#FFFFFF',
//   },
//   fixedCell: {
//     width: 120,
//     paddingHorizontal: 12,
//     paddingVertical: 12,
//     height:80,
//     justifyContent: 'center',
//     backgroundColor: '#E6F3FF',
//     borderBottomWidth: 1,
//     borderBottomColor: '#D0D0D0',
//     borderRightWidth: 1,
//     borderRightColor: '#D0D0D0',
//   },
//   scrollableContainer: {
//     flex: 1,
//     backgroundColor: '#FFFFFF',
//   },
//   scrollableTable: {
//     paddingBottom: 20,
//   },
//   tableRow: {
//     flexDirection: 'row',
//     borderBottomWidth: 1,
//     borderBottomColor: '#D0D0D0',
//   },
//   tableCell: {
//     width: 140,
//     paddingHorizontal: 12,
//     paddingVertical: 12,
//     height: 80,
//     justifyContent: 'center',
//     borderRightWidth: 1,
//     borderRightColor: '#D0D0D0',
//     backgroundColor: '#FFFFFF',
//   },
//   firstColumn: {
//     width: 120,
//     backgroundColor: '#E6F3FF',
//   },
//   headerCell: {
//     // Height is already set in tableCell/fixedCell
//   },
//   firstRowCell: {
//     backgroundColor: '#E6F3FF',
//   },
//   lastRowCell: {
//     borderBottomWidth: 0,
//   },
//   fixedLastRowCell: {
//     borderBottomWidth: 0,
//   },
//   lastCell: {
//     borderRightWidth: 0,
//   },
//   labelCell: {
//     justifyContent: 'center',
//   },
//   buttonCell: {
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   tableSelectButton: {
//     paddingHorizontal: ScaleFont(20),
//     paddingVertical: ScaleFont(8),
//     borderRadius: ScaleFont(8),
//     borderBottomWidth: ScaleFont(3),
//     elevation: ScaleFont(2),
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   tableSelectButtonText: {
//     color: '#FFFFFF',
//     fontSize: ScaleFont(12),
//     fontFamily: Fonts.PoppinsMedium,
//   },
//   visaHeader: {
//     // alignItems: 'center',
//   },
//   visaTitle: {
//     fontSize: ScaleFont(12),
//     fontFamily:Fonts.PoppinsMedium,
//     color: '#00366B',
//     marginBottom: 4,
//   },
//   tagContainer: {
//     backgroundColor: '#B0D8FF',
//     paddingHorizontal: 6,
//     paddingVertical: 2,
//     borderRadius: 10,
//     alignSelf: 'flex-start',
//   },
//   tagText: {
//     fontSize: ScaleFont(10),
//      fontFamily:Fonts.PoppinsRegular,
//     color: '#007AFF',
//   },
//   headerText: {
//     fontSize: 14,
//     fontWeight: '600',
//     color: '#000',
//   },
//   labelText: {
//     fontSize: ScaleFont(12),
//      fontFamily:Fonts.PoppinsRegular,
//     color: '#00366B',
//   },
//   cellText: {
//      fontSize: ScaleFont(12),
//       fontFamily:Fonts.PoppinsMedium,
//     color: '#00366B',
//   },
//   priceText: {
//      fontSize: ScaleFont(16),
//       fontFamily:Fonts.PoppinsMedium,
//     color: '#0087FA',
//     marginBottom: 4,
//   },
//   feeLabelContainer: {
//     flexDirection: 'row',
//     // alignItems: 'center',
//     // justifyContent: 'center',
//   },
//   feeIcon: {
//     width: 14,
//     height: 14,
//     marginRight: 4,
//   },
//   feeLabel: {
//     fontSize: ScaleFont(12),
//       fontFamily:Fonts.PoppinsRegular,
//     color: '#0087FA',
//   },
//   selectButton: {
//     backgroundColor: '#007AFF',
//     paddingHorizontal: 32,
//     paddingVertical: 10,
//     borderRadius: 8,
//   },
//   selectButtonText: {
//     color: '#FFFFFF',
//     fontSize: 14,
//     fontWeight: '600',
//   },

//   // Modal Styles
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: 'rgba(0, 0, 0, 0.5)',
//     justifyContent: 'flex-end',

//   },
//   modalContent: {
//     backgroundColor: '#FFFFFF',
//     borderTopLeftRadius: 20,
//     borderTopRightRadius: 20,
//     padding:ScaleFont(30),
//     maxHeight: '50%',
//   },
//   modalHeader: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     marginBottom: 20,
//   },
//   modalTitle: {
//     fontSize: ScaleFont(16),
//    fontFamily:Fonts.PoppinsBold,
//     color: '#003669',
//   },
//   closeButton: {
//     padding: 4,
//   },
//   closeButtonText: {
//     fontSize: 24,
//     color: '#666',
//   },
//   modalOptionsContainer: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     marginHorizontal: -6,
//   },
//   modalOption: {
//     paddingHorizontal: 20,
//     paddingVertical: 12,
//     borderRadius: 20,
//     backgroundColor: '#F0F0F0',
//     flexDirection: 'row',
//     alignItems: 'center',
//     borderWidth: 2,
//     borderColor: 'transparent',
//     marginRight: 12,
//     marginBottom: 12,
//     marginHorizontal: 6,
//   },
//   modalOptionSelected: {
//     borderColor: '#0080FF',
//     backgroundColor: '#E6F3FF',
//   },
//   optionIcon: {
//     width: 16,
//     height: 16,
//     marginRight: 6,
//   },
//   modalOptionText: {
//     fontSize: 14,
//     color: '#000',
//     fontFamily: Fonts.PoppinsRegular,
//   },
//   modalOptionTextSelected: {
//     color: '#0080FF',
//     fontFamily: Fonts.PoppinsMedium,
//   },
// });

// export default CompareVisaScreen;



// import React, { useRef, useState } from 'react';
// import {
//   View,
//   Text,
//   ScrollView,
//   TouchableOpacity,
//   StyleSheet,
//   Modal,
//   Pressable,
//   Image,
//   I18nManager,
//   Platform
// } from 'react-native';
// import Icon from 'react-native-vector-icons/MaterialIcons';
// import { ScaleFont } from '../common/ScaleFonts';
// import { Fonts } from '../common/Fonts';
// import { NativeStackNavigationProp } from '@react-navigation/native-stack';
// import { RootStackParamList } from '../navigations/AppNavigator';
// import { useNavigation } from '@react-navigation/native';

// const expressVisaIcon = "https://cdn-icons-png.flaticon.com/512/3388/3388651.png";

// const visaListMock = [
//   {
//     title: "Tourist",
//     tag: "Best value",
//     stayDuration: "Up to 14 days",
//     entryType: "Single",
//     validity: "30 days",
//     stayWindow: "",
//     getInDays: "5 days on 11 Oct 2025",
//     totalFees: "₹2100",
//     feeLabel: "Standard",
//     visaType: 'Standard visa',
//     icon: null
//   },
//   {
//     title: "Tourist",
//     tag: "Best price",
//     stayDuration: "Up to 30 days",
//     entryType: "Multiple",
//     validity: "60 days",
//     stayWindow: "90 days within 180 days (rolling)",
//     getInDays: "3 days on 09 Oct 2025",
//     totalFees: "₹2600",
//     feeLabel: "Express visa",
//     visaType: 'Express visa',
//     icon: expressVisaIcon
//   },
//   {
//     title: "Business",
//     tag: "Fastest",
//     stayDuration: "Up to 14 days",
//     entryType: "Single",
//     validity: "30 days",
//     stayWindow: "90 days within 180 days (rolling)",
//     getInDays: "5 days on 11 Oct 2025",
//     totalFees: "₹2100",
//     feeLabel: "Standard",
//     visaType: 'Standard visa',
//     icon: null,
//   },
//   {
//     title: "Business",
//     tag: "Popular",
//     stayDuration: "Up to 30 days",
//     entryType: "Multiple",
//     validity: "60 days",
//     stayWindow: "90 days within 180 days (rolling)",
//     getInDays: "3 days on 09 Oct 2025",
//     totalFees: "₹2600",
//     feeLabel: "Express visa",
//     visaType: 'Express visa',
//     icon: expressVisaIcon
//   },
//   {
//     title: "Transit",
//     tag: "Best value",
//     stayDuration: "Up to 90 days",
//     entryType: "Multiple",
//     validity: "60 days",
//     stayWindow: "90 days within 180 days (rolling)",
//     getInDays: "5 days on 11 Oct 2025",
//     totalFees: "₹2100",
//     feeLabel: "Standard",
//     visaType: 'Standard visa',
//     icon: null
//   },
// ];

// const visaProcessingSpeedMock = [
//   { label: 'All', value: 'All', icon: null },
//   { label: 'Standard Visa', value: 'Standard visa', icon: null },
//   { label: 'Express Visa', value: 'Express visa', icon: expressVisaIcon },
//   { label: "Premium visa", value: "Premium visa", icon: null },
//   { label: "VIP visa", value: "VIP visa", icon: null },
// ];

// const visaPurposeMock = [
//   { label: 'All', value: 'All' },
//   { label: 'Tourist', value: 'Tourist' },
//   { label: 'Business', value: 'Business' },
//   { label: 'Transit', value: 'Transit' },
// ];

// const CompareVisaScreen = () => {
//   const [selectedPurpose, setSelectedPurpose] = useState('All');
//   const [selectedSpeed, setSelectedSpeed] = useState('All');
//   const [showPurposeModal, setShowPurposeModal] = useState(false);
//   const [showSpeedModal, setShowSpeedModal] = useState(false);
//   const [viewMode, setViewMode] = useState('table'); // 'list' or 'table'
//   const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

//   const filteredVisas = visaListMock.filter(visa => {
//     const purposeMatch = selectedPurpose === 'All' || visa.title === selectedPurpose;
//     const speedMatch = selectedSpeed === 'All' || visa.visaType === selectedSpeed;
//     return purposeMatch && speedMatch;
//   });

//   const renderDropdown = (label, value, onPress, infoIcon = false) => (
//     <View style={styles.dropdownContainer}>
//       <View style={styles.dropdownHeader}>
//         <Text style={styles.dropdownLabel}>{label}</Text>
//         {/* {infoIcon && <Text style={styles.infoIcon}>ⓘ</Text>} */}
//         <Image
//           source={require('../assets/info.png')}
//           style={styles.info}
//           resizeMode="contain"
//         />
//       </View>
//       <TouchableOpacity style={styles.dropdown} onPress={onPress}>
//         <Text style={styles.dropdownText}>{value}</Text>
//         {/* <Text style={styles.dropdownArrow}>▼</Text> */}
//         <Image
//           source={require('../assets/downArrow.png')}
//           style={styles.downArrow}
//           resizeMode="contain"
//         />
//       </TouchableOpacity>
//     </View>
//   );

//   const renderModal = (visible, onClose, title, options, onSelect, selectedValue) => (
//     <Modal
//       visible={visible}
//       transparent
//       animationType="fade"
//       onRequestClose={onClose}
//     >
//       <Pressable style={styles.modalOverlay} onPress={onClose}>
//         <View style={styles.modalContent}>
//           <View style={styles.modalHeader}>
//             <Text style={styles.modalTitle}>{title}</Text>

//             <View style={styles.closeWrapper}>
//               <TouchableOpacity style={styles.closeCircle} onPress={onClose}>
//                 <Icon name="close" size={24} color="#000000" />
//               </TouchableOpacity>
//             </View>
//           </View>
//           <View style={styles.modalOptionsContainer}>
//             {options.map((option, index) => {
//               const isSelected = selectedValue === 'All'
//                 ? true
//                 : selectedValue === option.value;
//               return (
//                 <TouchableOpacity
//                   key={index}
//                   style={[
//                     styles.modalOption,
//                     isSelected && styles.modalOptionSelected
//                   ]}
//                   onPress={() => {
//                     onSelect(option.value);
//                     onClose();
//                   }}
//                 >
//                   {option.icon && (
//                     <Image source={{ uri: option.icon }} style={styles.optionIcon} />
//                   )}
//                   <Text style={[
//                     styles.modalOptionText,
//                     isSelected && styles.modalOptionTextSelected
//                   ]}>{option.label}</Text>
//                 </TouchableOpacity>
//               );
//             })}
//           </View>
//         </View>
//       </Pressable>
//     </Modal>
//   );

//   const renderListView = () => (
//     <ScrollView style={styles.listContainer}>
//       {filteredVisas.map((visa, index) => (
//         <View key={index} style={styles.card}>
//           {/* Header */}
//           <View style={styles.cardHeader}>
//             <View>
//               <Text style={styles.cardTitle}>{visa.title}</Text>
//               {visa.tag && (
//                 <View style={styles.cardTag}>
//                   <Text style={styles.cardTagText}>{visa.tag}</Text>
//                 </View>
//               )}
//             </View>
//             <View style={styles.priceContainer}>
//               <Text style={styles.cardPrice}>{visa.totalFees}</Text>
//               <View style={styles.cardFeeLabel}>
//                 {visa.icon && (
//                   <Image source={{ uri: visa.icon }} style={styles.cardFeeIcon} />
//                 )}
//                 <Text style={styles.cardFeeLabelText}>{visa.feeLabel}</Text>
//               </View>
//             </View>
//           </View>

//           {/* Details Grid */}
//           <View style={styles.detailsGrid}>
//             <View style={styles.detailRow}>
//               <View style={styles.detailItem}>
//                 <Text style={styles.detailLabel}>Stay duration</Text>
//                 <Text style={styles.detailValue}>{visa.stayDuration}</Text>
//               </View>
//               <View style={styles.detailItem}>
//                 <Text style={styles.detailLabel}>Entry type</Text>
//                 <Text style={styles.detailValue}>{visa.entryType}</Text>
//               </View>
//             </View>

//             <View style={styles.detailRow}>
//               <View style={styles.detailItem}>
//                 <Text style={styles.detailLabel}>Validity period</Text>
//                 <Text style={styles.detailValue}>{visa.validity}</Text>
//               </View>
//               <View style={styles.detailItem}>
//                 <Text style={styles.detailLabel}>Stay window</Text>
//                 <Text style={styles.detailValue}>
//                   {visa.stayWindow || 'Subject to immigration approval'}
//                 </Text>
//               </View>
//             </View>

//             <View style={styles.detailRowFull}>
//               <Text style={styles.detailLabel}>Get in</Text>
//               <Text style={styles.detailValue}>{visa.getInDays}</Text>
//             </View>
//           </View>

//           {/* Select Button */}
//           {/* <TouchableOpacity style={styles.cardSelectButton}>
//             <Text style={styles.cardSelectButtonText}>Select</Text>
//           </TouchableOpacity> */}
//           <TouchableOpacity
//             style={[
//               styles.cardSelectButton,
//               {
//                 backgroundColor: "#0080FF",
//                 borderColor: "#0868cf",
//               },
//             ]}
//           // onPress={() => handleVerify(otp.join(''))}
//           >
//             <Text style={styles.cardSelectButtonText}>Select</Text>
//           </TouchableOpacity>
//         </View>
//       ))}
//     </ScrollView>
//   );

//   const renderTableView = () => (
//     <ScrollView style={styles.tableContainer}>
//       <ScrollView horizontal showsHorizontalScrollIndicator={true}>
//         <View style={styles.table}>
//           {/* Header Row */}
//           <View style={styles.tableRow}>
//             <View style={[styles.tableCell, styles.firstColumn, styles.headerCell]}>
//               <Text style={styles.headerText}></Text>
//             </View>
//             {filteredVisas.map((visa, index) => (
//               <View key={index} style={[styles.tableCell, styles.headerCell]}>
//                 <View style={styles.visaHeader}>
//                   <Text style={styles.visaTitle}>{visa.title}</Text>
//                   {visa.tag && (
//                     <View style={styles.tagContainer}>
//                       <Text style={styles.tagText}>{visa.tag}</Text>
//                     </View>
//                   )}
//                 </View>
//               </View>
//             ))}
//           </View>

//           {/* Stay Duration Row */}
//           <View style={styles.tableRow}>
//             <View style={[styles.tableCell, styles.firstColumn, styles.labelCell]}>
//               <Text style={styles.labelText}>Stay duration</Text>
//             </View>
//             {filteredVisas.map((visa, index) => (
//               <View key={index} style={styles.tableCell}>
//                 <Text style={styles.cellText}>{visa.stayDuration}</Text>
//               </View>
//             ))}
//           </View>

//           {/* Entry Type Row */}
//           <View style={styles.tableRow}>
//             <View style={[styles.tableCell, styles.firstColumn, styles.labelCell]}>
//               <Text style={styles.labelText}>Entry type</Text>
//             </View>
//             {filteredVisas.map((visa, index) => (
//               <View key={index} style={styles.tableCell}>
//                 <Text style={styles.cellText}>{visa.entryType}</Text>
//               </View>
//             ))}
//           </View>

//           {/* Validity Period Row */}
//           <View style={styles.tableRow}>
//             <View style={[styles.tableCell, styles.firstColumn, styles.labelCell]}>
//               <Text style={styles.labelText}>Validity period</Text>
//             </View>
//             {filteredVisas.map((visa, index) => (
//               <View key={index} style={styles.tableCell}>
//                 <Text style={styles.cellText}>{visa.validity}</Text>
//               </View>
//             ))}
//           </View>

//           {/* Stay Window Row */}
//           <View style={styles.tableRow}>
//             <View style={[styles.tableCell, styles.firstColumn, styles.labelCell]}>
//               <Text style={styles.labelText}>Stay window</Text>
//             </View>
//             {filteredVisas.map((visa, index) => (
//               <View key={index} style={styles.tableCell}>
//                 <Text style={styles.cellText}>
//                   {visa.stayWindow || 'Subject to immigration approval'}
//                 </Text>
//               </View>
//             ))}
//           </View>

//           {/* Get in Days Row */}
//           <View style={styles.tableRow}>
//             <View style={[styles.tableCell, styles.firstColumn, styles.labelCell]}>
//               <Text style={styles.labelText}>Get in</Text>
//             </View>
//             {filteredVisas.map((visa, index) => (
//               <View key={index} style={styles.tableCell}>
//                 <Text style={styles.cellText}>{visa.getInDays}</Text>
//               </View>
//             ))}
//           </View>

//           {/* Total Fees Row */}
//           <View style={styles.tableRow}>
//             <View style={[styles.tableCell, styles.firstColumn, styles.labelCell]}>
//               <Text style={styles.labelText}>Total</Text>
//             </View>
//             {filteredVisas.map((visa, index) => (
//               <View key={index} style={styles.tableCell}>
//                 <Text style={styles.priceText}>{visa.totalFees}</Text>
//                 <View style={styles.feeLabelContainer}>
//                   {visa.icon && (
//                     <Image source={{ uri: visa.icon }} style={styles.feeIcon} />
//                   )}
//                   <Text style={styles.feeLabel}>{visa.feeLabel}</Text>
//                 </View>
//               </View>
//             ))}
//           </View>

//           {/* Select Button Row */}
//           <View style={styles.tableRow}>
//             <View style={[styles.tableCell, styles.firstColumn]}>
//               <Text></Text>
//             </View>
//             {filteredVisas.map((visa, index) => (
//               <View key={index} style={[styles.tableCell, styles.buttonCell]}>
//                 {/* <TouchableOpacity style={styles.selectButton}>
//                   <Text style={styles.selectButtonText}>Select</Text>
//                 </TouchableOpacity> */}
//                 <TouchableOpacity
//                   style={[
//                     styles.cardSelectButton,
//                     {
//                       backgroundColor: "#0080FF",
//                       borderColor: "#0868cf",
//                     },
//                   ]}
//                 // onPress={() => handleVerify(otp.join(''))}
//                 >
//                   <Text style={styles.cardSelectButtonText}>Select</Text>
//                 </TouchableOpacity>
//               </View>
//             ))}
//           </View>
//         </View>
//       </ScrollView>
//     </ScrollView>
//   );

  
//   const renderTableView2 = (filteredVisas: any[]) => {
//   const scrollViewRef = useRef<ScrollView>(null);
//   const fixedColumnRef = useRef<ScrollView>(null);
//   const scrollingMainRef = useRef(false);
//   const scrollingFixedRef = useRef(false);

//   const handleScroll = (event: any) => {
//     if (scrollingFixedRef.current) return;
//     const offsetY = event.nativeEvent.contentOffset.y;
//     scrollingMainRef.current = true;
//     if (fixedColumnRef.current) {
//       fixedColumnRef.current.scrollTo({ y: offsetY, animated: false });
//     }
//     requestAnimationFrame(() => {
//       scrollingMainRef.current = false;
//     });
//   };

//   const handleFixedScroll = (event: any) => {
//     if (scrollingMainRef.current) return;
//     const offsetY = event.nativeEvent.contentOffset.y;
//     scrollingFixedRef.current = true;
//     if (scrollViewRef.current) {
//       scrollViewRef.current.scrollTo({ y: offsetY, animated: false });
//     }
//     requestAnimationFrame(() => {
//       scrollingFixedRef.current = false;
//     });
//   };

//   const ROW_HEIGHT = 90;

//   return (
//     <View style={styles.tableWrapper}>
//       {/* Fixed First Column */}
//       <View style={styles.fixedColumnContainer}>
//         <ScrollView
//           ref={fixedColumnRef}
//           onScroll={handleFixedScroll}
//           scrollEventThrottle={16}
//           showsVerticalScrollIndicator={false}
//           style={styles.fixedColumnScroll}
//         >
//           <View style={styles.fixedColumn}>
//             {/* Header Row - First Column */}
//             <View style={[styles.fixedCell, styles.headerCell, { height: ROW_HEIGHT }]}>
//               <Text style={styles.headerText}></Text>
//             </View>

//             {/* Data Rows - First Column */}
//             <View style={[styles.fixedCell, styles.labelCell, { height: ROW_HEIGHT }]}>
//               <Text style={styles.labelText}>Stay duration</Text>
//             </View>
            
//             <View style={[styles.fixedCell, styles.labelCell, { height: ROW_HEIGHT }]}>
//               <Text style={styles.labelText}>Entry type</Text>
//             </View>
            
//             <View style={[styles.fixedCell, styles.labelCell, { height: ROW_HEIGHT }]}>
//               <Text style={styles.labelText}>Validity period</Text>
//             </View>
            
//             <View style={[styles.fixedCell, styles.labelCell, { height: ROW_HEIGHT }]}>
//               <Text style={styles.labelText}>Stay window</Text>
//             </View>
            
//             <View style={[styles.fixedCell, styles.labelCell, { height: ROW_HEIGHT }]}>
//               <Text style={styles.labelText}>Get in</Text>
//             </View>
            
//             <View style={[styles.fixedCell, styles.labelCell, { height: ROW_HEIGHT }]}>
//               <Text style={styles.labelText}>Total</Text>
//             </View>
            
//             <View style={[styles.fixedCell, { height: ROW_HEIGHT }]}>
//               <Text></Text>
//             </View>
//           </View>
//         </ScrollView>
//       </View>

//       {/* Scrollable Content */}
//       <ScrollView
//         style={styles.scrollableContainer}
//         horizontal
//         showsHorizontalScrollIndicator={true}
//       >
//         <ScrollView
//           ref={scrollViewRef}
//           onScroll={handleScroll}
//           scrollEventThrottle={16}
//           showsVerticalScrollIndicator={false}
//         >
//           <View style={styles.scrollableTable}>
//             {/* Header Row */}
//             <View style={styles.tableRow}>
//               {filteredVisas.map((visa, index) => (
//                 <View 
//                   key={index} 
//                   style={[
//                     styles.tableCell, 
//                     styles.headerCell,
//                     { height: ROW_HEIGHT },
//                     index === filteredVisas.length - 1 && styles.lastCell
//                   ]}
//                 >
//                   <View style={styles.visaHeader}>
//                     <Text style={styles.visaTitle}>{visa.title}</Text>
//                     {visa.tag && (
//                       <View style={styles.tagContainer}>
//                         <Text style={styles.tagText}>{visa.tag}</Text>
//                       </View>
//                     )}
//                   </View>
//                 </View>
//               ))}
//             </View>

//             {/* Stay Duration Row */}
//             <View style={styles.tableRow}>
//               {filteredVisas.map((visa, index) => (
//                 <View 
//                   key={index} 
//                   style={[
//                     styles.tableCell,
//                     { height: ROW_HEIGHT },
//                     index === filteredVisas.length - 1 && styles.lastCell
//                   ]}
//                 >
//                   <Text style={styles.cellText}>{visa.stayDuration}</Text>
//                 </View>
//               ))}
//             </View>

//             {/* Entry Type Row */}
//             <View style={styles.tableRow}>
//               {filteredVisas.map((visa, index) => (
//                 <View 
//                   key={index} 
//                   style={[
//                     styles.tableCell,
//                     { height: ROW_HEIGHT },
//                     index === filteredVisas.length - 1 && styles.lastCell
//                   ]}
//                 >
//                   <Text style={styles.cellText}>{visa.entryType}</Text>
//                 </View>
//               ))}
//             </View>

//             {/* Validity Period Row */}
//             <View style={styles.tableRow}>
//               {filteredVisas.map((visa, index) => (
//                 <View 
//                   key={index} 
//                   style={[
//                     styles.tableCell,
//                     { height: ROW_HEIGHT },
//                     index === filteredVisas.length - 1 && styles.lastCell
//                   ]}
//                 >
//                   <Text style={styles.cellText}>{visa.validity}</Text>
//                 </View>
//               ))}
//             </View>

//             {/* Stay Window Row */}
//             <View style={styles.tableRow}>
//               {filteredVisas.map((visa, index) => (
//                 <View 
//                   key={index} 
//                   style={[
//                     styles.tableCell,
//                     { height: ROW_HEIGHT },
//                     index === filteredVisas.length - 1 && styles.lastCell
//                   ]}
//                 >
//                   <Text style={styles.cellText}>
//                     {visa.stayWindow || 'Subject to immigration approval'}
//                   </Text>
//                 </View>
//               ))}
//             </View>

//             {/* Get in Days Row */}
//             <View style={styles.tableRow}>
//               {filteredVisas.map((visa, index) => (
//                 <View 
//                   key={index} 
//                   style={[
//                     styles.tableCell,
//                     { height: ROW_HEIGHT },
//                     index === filteredVisas.length - 1 && styles.lastCell
//                   ]}
//                 >
//                   <Text style={styles.cellText}>{visa.getInDays}</Text>
//                 </View>
//               ))}
//             </View>

//             {/* Total Fees Row */}
//             <View style={styles.tableRow}>
//               {filteredVisas.map((visa, index) => (
//                 <View 
//                   key={index} 
//                   style={[
//                     styles.tableCell,
//                     { height: ROW_HEIGHT },
//                     index === filteredVisas.length - 1 && styles.lastCell
//                   ]}
//                 >
//                   <Text style={styles.priceText}>{visa.totalFees}</Text>
//                   <View style={styles.feeLabelContainer}>
//                     {visa.icon && (
//                       <Image source={{ uri: visa.icon }} style={styles.feeIcon} />
//                     )}
//                     <Text style={styles.feeLabel}>{visa.feeLabel}</Text>
//                   </View>
//                 </View>
//               ))}
//             </View>

//             {/* Select Button Row */}
//             <View style={styles.tableRow}>
//               {filteredVisas.map((visa, index) => (
//                 <View 
//                   key={index} 
//                   style={[
//                     styles.tableCell, 
//                     styles.buttonCell,
//                     { height: ROW_HEIGHT },
//                     index === filteredVisas.length - 1 && styles.lastCell
//                   ]}
//                 >
//                   <TouchableOpacity
//                     style={[
//                       styles.tableSelectButton,
//                       {
//                         backgroundColor: "#0080FF",
//                         borderColor: "#0868cf",
//                       },
//                     ]}
//                   >
//                     <Text style={styles.tableSelectButtonText}>Select</Text>
//                   </TouchableOpacity>
//                 </View>
//               ))}
//             </View>
//           </View>
//         </ScrollView>
//       </ScrollView>
//     </View>
//   );
// };

//   return (
//     <View style={styles.container}>
//       {/* Header */}
//       <View style={styles.header}>
//         {/* <TouchableOpacity>
//           <Text style={styles.backButton}>←</Text>
//         </TouchableOpacity> */}
//         <TouchableOpacity
//           onPress={() => navigation.goBack()}
//           style={styles.iconButton}>
//           <Image
//             source={require('../assets/back_arrow_black.png')}
//             // style={styles.icon}
//             style={[styles.icon, I18nManager.isRTL && { transform: [{ scaleX: -1 }] }]}
//           />
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>Compare German visa</Text>
//         <View style={styles.viewToggleContainer}>
//           <TouchableOpacity
//             style={[
//               styles.viewToggleSection,
//               styles.viewToggleLeft,
//               viewMode === 'table' && styles.viewToggleActive
//             ]}
//             onPress={() => setViewMode('table')}
//             activeOpacity={0.8}
//           >
//             <Icon
//               name="format-list-bulleted"
//               size={ScaleFont(20)}
//               color={viewMode === 'table' ? '#FFFFFF' : '#00366B'}
//             />
//           </TouchableOpacity>
//           <TouchableOpacity
//             style={[
//               styles.viewToggleSection,
//               styles.viewToggleRight,
//               viewMode === 'list' && styles.viewToggleActive
//             ]}
//             onPress={() => setViewMode('list')}
//             activeOpacity={0.8}
//           >
//             <Icon
//               name="grid-view"
//               size={ScaleFont(20)}
//               color={viewMode === 'list' ? '#FFFFFF' : '#00366B'}
//             />
//           </TouchableOpacity>
//         </View>
//       </View>

//       {/* Filters */}
//       <View style={styles.filtersContainer}>
//         <View style={styles.filterRow}>
//           {renderDropdown(
//             'Visa purpose',
//             selectedPurpose,
//             () => setShowPurposeModal(true),
//             true
//           )}
//           {renderDropdown(
//             'Processing speed',
//             selectedSpeed,
//             () => setShowSpeedModal(true),
//             true
//           )}
//         </View>
//       </View>

//       {/* Content - List or Table View */}
//       {/* {viewMode === 'list' ? renderListView() : renderTableView()} */}
//       {viewMode === 'list' ? renderListView() : renderTableView()}

//       {/* Modals */}
//       {renderModal(
//         showPurposeModal,
//         () => setShowPurposeModal(false),
//         'Visa purpose',
//         visaPurposeMock,
//         setSelectedPurpose,
//         selectedPurpose
//       )}
//       {renderModal(
//         showSpeedModal,
//         () => setShowSpeedModal(false),
//         'Processing speed',
//         visaProcessingSpeedMock,
//         setSelectedSpeed,
//         selectedSpeed
//       )}
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#FFFFFF',
//   },
//   info: {
//     height: 15,
//     width: 15,

//   },

//   tableWrapper: {
//     flex: 1,
//     flexDirection: 'row',
//     backgroundColor: '#FFFFFF',
//   },
//   fixedColumnContainer: {
//     zIndex: 10,
//     backgroundColor: '#FFFFFF',
//     borderRightWidth: 1,
//     borderRightColor: '#D0D0D0',
//     elevation: 5,
//     shadowColor: '#000',
//     shadowOffset: { width: 2, height: 0 },
//     shadowOpacity: 0.1,
//     shadowRadius: 3,
//   },
//   fixedColumnScroll: {
//     flex: 1,
//   },
//   fixedColumn: {
//     backgroundColor: '#FFFFFF',
//   },
//   fixedCell: {
//     width: 120,
//     paddingHorizontal: 12,
//     paddingVertical: 12,
//     justifyContent: 'center',
//     backgroundColor: '#E6F3FF',
//     borderBottomWidth: 1,
//     borderBottomColor: '#D0D0D0',
//   },
//   scrollableContainer: {
//     flex: 1,
//     backgroundColor: '#FFFFFF',
//   },
//   scrollableTable: {
//     paddingBottom: 20,
//   },
//   tableRow: {
//     flexDirection: 'row',
//     borderBottomWidth: 1,
//     borderBottomColor: '#D0D0D0',
   
//   },
//   tableCell: {
//     width: 140,
//     paddingHorizontal: 12,
//     paddingVertical: 12,
//     justifyContent: 'center',
//     borderRightWidth: 1,
//     borderRightColor: '#D0D0D0',
//     backgroundColor: '#FFFFFF',
    
//   },
//   headerCell: {
//     backgroundColor: '#E6F3FF',
//   },
//   labelCell: {
//     justifyContent: 'center',
//   },
//   buttonCell: {
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   lastCell: {
//     borderRightWidth: 0,
//   },
//   visaHeader: {
//     // alignItems: 'flex-start',
//   },
//   visaTitle: {
//     fontSize: 12,
//     fontWeight: '600',
//     color: '#00366B',
//     marginBottom: 4,
//   },
//   tagContainer: {
//     backgroundColor: '#B0D8FF',
//     paddingHorizontal: 6,
//     paddingVertical: 2,
//     borderRadius: 10,
//     alignSelf: 'flex-start',
//   },
//   tagText: {
//     fontSize: 10,
//     color: '#007AFF',
//   },
//   headerText: {
//     fontSize: 14,
//     fontWeight: '600',
//     color: '#000',
//   },
//   labelText: {
//     fontSize: 12,
//     color: '#00366B',
//     fontWeight: '500',
//   },
//   cellText: {
//     fontSize: 12,
//     color: '#00366B',
//     fontWeight: '500',
//   },
//   priceText: {
//     fontSize: 16,
//     color: '#0087FA',
//     marginBottom: 4,
//     fontWeight: '600',
//   },
//   feeLabelContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   feeIcon: {
//     width: 14,
//     height: 14,
//     marginRight: 4,
//   },
//   feeLabel: {
//     fontSize: 12,
//     color: '#0087FA',
//   },
//   tableSelectButton: {
//     paddingHorizontal: 20,
//     paddingVertical: 8,
//     borderRadius: 8,
//     borderBottomWidth: 3,
//     elevation: 2,
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   tableSelectButtonText: {
//     color: '#FFFFFF',
//     fontSize: 12,
//     fontWeight: '600',
//   },
//   tableContainer: {
//     flex: 1,
//     backgroundColor: '#FFFFFF',
//   },
//   tableScrollVertical: {
//     flex: 1,
//   },
//   // tableWrapper: {
//   //   position: 'relative',
//   // },
//   tableScrollContent: {
//     paddingLeft: 120, // Match firstColumn width
//   },
//   table: {
//     paddingBottom: 20,
//     margin:10,
     
   
//   },
//   // tableRow: {
//   //   flexDirection: 'row',
//   //   borderBottomWidth: 1,
//   //   borderBottomColor: '#E8E8E8',
//   //   position: 'relative',
//   // },
//   // tableCell: {
//   //   width: 140,
//   //   padding: 16,
//   //   justifyContent: 'center',
//   // },
//   firstColumn: {
//     width: 120,
//     backgroundColor: '#E6F2FF',
//   },
//   stickyColumn: {
//     position: 'absolute',
//     left: 0,
//     zIndex: 10,
//     elevation: 5,
//     shadowColor: '#000',
//     shadowOffset: { width: 2, height: 0 },
//     shadowOpacity: 0.1,
//     shadowRadius: 3,
//     borderRightWidth: 1,
//     borderRightColor: '#D0E8FF',
//   },
//   dataColumn: {
//     // Ensures proper spacing for data columns
//   },
//   // headerCell: {
//   //   paddingVertical: 20,
//   //   minHeight: 80, // Ensures consistent height
//   // },
//   // labelCell: {
//   //   justifyContent: 'center',
//   //   minHeight: 60, // Ensures consistent height
//   // },
//   // buttonCell: {
//   //   justifyContent: 'center',
//   //   alignItems: 'center',
//   //   minHeight: 80, // Ensures consistent height
//   // },
//   // visaHeader: {
//   //   // alignItems: 'center',
//   // },
//   // visaTitle: {
//   //   fontSize: 12,
//   //   fontWeight: '600',
//   //   color: '#00366B',
//   //   marginBottom: 8,
//   // },
//   // tagContainer: {
//   //   backgroundColor: '#B0D8FF',
//   //   paddingHorizontal: 8,
//   //   paddingVertical: 4,
//   //   borderRadius: 12,
//   //   alignSelf: 'flex-start',
//   // },
//   // tagText: {
//   //   fontSize: 10,
//   //   color: '#007AFF',
//   // },
//   // headerText: {
//   //   fontSize: 14,
//   //   fontWeight: '600',
//   //   color: '#000',
//   // },
//   // labelText: {
//   //   fontSize: 12,
//   //   color: '#00366B',
//   //   fontWeight: '500',
//   // },
//   // cellText: {
//   //   fontSize: 12,
//   //   color: '#00366B',
//   //   fontWeight: '500',
//   // },
//   // priceText: {
//   //   fontSize: 16,
//   //   color: '#0087FA',
//   //   marginBottom: 4,
//   //   fontWeight: '600',
//   // },
//   // feeLabelContainer: {
//   //   flexDirection: 'row',
//   //   alignItems: 'center',
//   // },
//   // feeIcon: {
//   //   width: 14,
//   //   height: 14,
//   //   marginRight: 4,
//   // },
//   // feeLabel: {
//   //   fontSize: 12,
//   //   color: '#0087FA',
//   // },
//   selectButton: {
//     backgroundColor: '#007AFF',
//     paddingHorizontal: 32,
//     paddingVertical: 10,
//     borderRadius: 8,
//     borderBottomWidth: 3,
//     elevation: 2,
//   },
//   selectButtonText: {
//     color: '#FFFFFF',
//     fontSize: 14,
//     fontWeight: '600',
//   },
//   iconButton: {
//     padding: ScaleFont(6),
//   },
//   closeWrapper: {
//     alignItems: 'center',
//     position: 'absolute',
//     top: -85,
//     left: 0,
//     right: 0,
//   },
//   closeCircle: {
//     backgroundColor: '#fff',
//     width: ScaleFont(33.67),
//     height: ScaleFont(33.67),
//     borderRadius: ScaleFont(21),
//     alignItems: 'center',
//     justifyContent: 'center',
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 3 },
//     shadowOpacity: 0.3,
//     shadowRadius: 3,
//     elevation: 5,
//   },
//   icon: {
//     width: ScaleFont(20),
//     height: ScaleFont(20),
//     resizeMode: 'contain',
//   },
//   downArrow: {
//     height: 10,
//     width: 10,

//   },
//   header: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     backgroundColor: '#FFFFFF',
//     borderBottomWidth: 1,
//     borderBottomColor: '#E0E0E0',
//     marginTop: Platform.OS === "ios" ? ScaleFont(30) : 0

//   },
//   backButton: {
//     fontSize: 24,
//     color: '#000',
//   },
//   headerTitle: {
//     fontSize: 16,
//     fontWeight: '600',
//     color: '#000',
//     flex: 1,
//     marginLeft: 12,
//   },
//   viewToggleContainer: {
//     flexDirection: 'row',
//     backgroundColor: '#FFFFFF',
//     borderRadius: ScaleFont(8),
//     borderWidth: 1,
//     borderColor: '#B3D9FF',
//     overflow: 'hidden',
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 1 },
//     shadowOpacity: 0.05,
//     shadowRadius: 2,
//     elevation: 1,
//   },
//   viewToggleSection: {
//     width: ScaleFont(35),
//     height: ScaleFont(25),
//     justifyContent: 'center',
//     alignItems: 'center',
//     backgroundColor: '#FFFFFF',
//   },
//   viewToggleLeft: {
//     borderTopLeftRadius: ScaleFont(7),
//     borderBottomLeftRadius: ScaleFont(7),
//   },
//   viewToggleRight: {
//     borderTopRightRadius: ScaleFont(7),
//     borderBottomRightRadius: ScaleFont(7),
//   },
//   viewToggleActive: {
//     backgroundColor: '#0080FF',
//   },
//   filtersContainer: {
//     backgroundColor: '#FFFFFF',
//     paddingHorizontal: 16,
//     paddingTop: 16,
//     paddingBottom: 12,
//   },
//   filterRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',

//   },
//   dropdownContainer: {
//     flex: 1,
//     marginHorizontal: 4,
//   },
//   dropdownHeader: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginBottom: 8,
//   },
//   dropdownLabel: {
//     fontSize: ScaleFont(14),
//     fontFamily: Fonts.PoppinsRegular,
//     color: '#00366B',
//     marginRight: 4,
//   },
//   infoIcon: {
//     fontSize: ScaleFont(15),
//     color: '#00366B',
//   },
//   dropdown: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     backgroundColor: '#EAEAEB',

//     borderRadius: ScaleFont(14),
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//   },
//   dropdownText: {
//     fontSize: ScaleFont(12),
//     fontFamily: Fonts.PoppinsMedium,
//     color: '#00366B',
//   },
//   dropdownArrow: {
//     fontSize: 10,
//     color: '#666',
//   },

//   // List View Styles
//   listContainer: {
//     flex: 1,
//     padding: 16,
//     backgroundColor: '#FFFFFF',
//   },
//   card: {
//     backgroundColor: '#FFFFFF',
//     borderRadius: 12,
//     padding: 16,
//     marginBottom: 16,
//     shadowColor: '#000',
//     borderWidth: 1,
//     borderColor: '#F2F2F8'
//     // shadowOffset: { width: 0, height: 2 },
//     // shadowOpacity: 0.1,
//     // shadowRadius: 4,
//     // elevation: 3,
//   },
//   cardHeader: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'flex-start',
//     marginBottom: 16,
//   },
//   cardTitle: {
//     fontSize: ScaleFont(14),
//     fontFamily: Fonts.PoppinsMedium,
//     color: '#00366B',
//     marginBottom: 6,
//   },
//   cardTag: {
//     backgroundColor: '#B0D8FF',
//     paddingHorizontal: 10,
//     paddingVertical: 4,
//     borderRadius: 12,
//     alignSelf: 'flex-start',
//   },
//   cardTagText: {
//     fontSize: ScaleFont(10),
//     fontFamily: Fonts.PoppinsRegular,
//     color: '#007AFF',
//     fontWeight: '500',
//   },
//   priceContainer: {
//     // alignItems: 'flex-end',
//   },
//   cardPrice: {
//     fontSize: ScaleFont(16),
//     fontFamily: Fonts.PoppinsMedium,
//     color: '#0087FA',
//     alignItems: 'flex-start',
//     marginBottom: 4,

//   },
//   cardFeeLabel: {
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   cardFeeIcon: {
//     width: 14,
//     height: 14,
//     marginRight: 4,
//   },
//   cardFeeLabelText: {
//     fontSize: ScaleFont(12),
//     fontFamily: Fonts.PoppinsRegular,
//     color: '#00366B',
//   },
//   detailsGrid: {
//     marginBottom: 16,

//   },
//   detailRow: {
//     flexDirection: 'row',
//     marginBottom: 12,
//   },
//   detailItem: {
//     flex: 1,
//     marginRight: 8,
//   },
//   detailRowFull: {
//     marginBottom: 12,
//   },
//   detailLabel: {
//     fontSize: ScaleFont(10),
//     fontFamily: Fonts.PoppinsRegular,
//     color: '#54595E',
//     marginBottom: 4,
//   },
//   detailValue: {
//     fontSize: ScaleFont(12),
//     fontFamily: Fonts.PoppinsRegular,
//     color: '#00366B',
//   },
//   cardSelectButton: {
//     width: "100%",
//     paddingVertical: ScaleFont(7),
//     borderRadius: ScaleFont(10),
//     borderBottomWidth: ScaleFont(6),
//     elevation: ScaleFont(3),
//     alignItems: 'center',
//     marginBottom: ScaleFont(40),
//     marginTop: 'auto',
//   },
//   cardSelectButtonText: {
//     color: '#FFFFFF',
//     fontSize: ScaleFont(10),
//     fontFamily: Fonts.PoppinsMedium
//   },

//   // Table View Styles
//   // tableContainer: {
//   //   flex: 1,
//   //   backgroundColor: '#FFFFFF',

//   // },
//   // table: {
//   //   paddingBottom: 20,

//   // },
//   // tableRow: {
//   //   flexDirection: 'row',
//   //   borderBottomWidth: 1,
//   //   borderBottomColor: '#E8E8E8',

//   // },
//   // tableCell: {
//   //   width: 140,
//   //   padding: 16,
//   //   justifyContent: 'center',

//   // },
//   // firstColumn: {
//   //   width: 120,
//   //   backgroundColor: '#E6F2FF'

//   // },
//   // headerCell: {
//   //   paddingVertical: 20,
//   // },
//   // labelCell: {
//   //   justifyContent: 'center',
//   // },
//   // buttonCell: {
//   //   justifyContent: 'center',
//   //   alignItems: 'center',
//   // },
//   // visaHeader: {
//   //   // alignItems: 'center',
//   // },
//   // visaTitle: {
//   //   fontSize: ScaleFont(12),
//   //   fontFamily: Fonts.PoppinsMedium,
//   //   color: '#00366B',
//   //   marginBottom: 8,
//   // },
//   // tagContainer: {
//   //   backgroundColor: '#B0D8FF',
//   //   paddingHorizontal: 8,
//   //   paddingVertical: 4,
//   //   borderRadius: 12,
//   // },
//   // tagText: {
//   //   fontSize: ScaleFont(10),
//   //   fontFamily: Fonts.PoppinsRegular,
//   //   color: '#007AFF',
//   // },
//   // headerText: {
//   //   fontSize: 14,
//   //   fontWeight: '600',
//   //   color: '#000',
//   // },
//   // labelText: {
//   //   fontSize: ScaleFont(12),
//   //   fontFamily: Fonts.PoppinsRegular,
//   //   color: '#00366B',
//   // },
//   // cellText: {
//   //   fontSize: ScaleFont(12),
//   //   fontFamily: Fonts.PoppinsMedium,
//   //   color: '#00366B',
//   // },
//   // priceText: {
//   //   fontSize: ScaleFont(16),
//   //   fontFamily: Fonts.PoppinsMedium,
//   //   color: '#0087FA',
//   //   marginBottom: 4,
//   // },
//   // feeLabelContainer: {
//   //   flexDirection: 'row',
//   //   // alignItems: 'center',
//   //   // justifyContent: 'center',
//   // },
//   // feeIcon: {
//   //   width: 14,
//   //   height: 14,
//   //   marginRight: 4,
//   // },
//   // feeLabel: {
//   //   fontSize: ScaleFont(12),
//   //   fontFamily: Fonts.PoppinsRegular,
//   //   color: '#0087FA',
//   // },
//   // selectButton: {
//   //   backgroundColor: '#007AFF',
//   //   paddingHorizontal: 32,
//   //   paddingVertical: 10,
//   //   borderRadius: 8,
//   // },
//   // selectButtonText: {
//   //   color: '#FFFFFF',
//   //   fontSize: 14,
//   //   fontWeight: '600',
//   // },

//   // Modal Styles
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: 'rgba(0, 0, 0, 0.5)',
//     justifyContent: 'flex-end',

//   },
//   modalContent: {
//     backgroundColor: '#FFFFFF',
//     borderTopLeftRadius: 20,
//     borderTopRightRadius: 20,
//     padding: ScaleFont(30),
//     maxHeight: '50%',
//   },
//   modalHeader: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     marginBottom: 20,
//   },
//   modalTitle: {
//     fontSize: ScaleFont(16),
//     fontFamily: Fonts.PoppinsBold,
//     color: '#003669',
//   },
//   closeButton: {
//     padding: 4,
//   },
//   closeButtonText: {
//     fontSize: 24,
//     color: '#666',
//   },
//   modalOptionsContainer: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     marginHorizontal: -6,
//   },
//   modalOption: {
//     paddingHorizontal: 10,
//     paddingVertical: 5,
//     borderRadius: 20,
//     backgroundColor: '#F0F0F0',
//     flexDirection: 'row',
//     alignItems: 'center',
//     borderWidth: 2,
//     borderColor: 'transparent',
//     marginRight: 12,
//     marginBottom: 12,
//     marginHorizontal: 6,
//   },
//   modalOptionSelected: {
//     borderColor: '#0080FF',
//     backgroundColor: '#E6F3FF',
//   },
//   optionIcon: {
//     width: 16,
//     height: 16,
//     marginRight: 6,
//   },
//   modalOptionText: {
//     fontSize: ScaleFont(12),
//     color: '#00366B',
//     fontFamily: Fonts.PoppinsMedium,
//   },
//   modalOptionTextSelected: {
//     color: '#0080FF',
//     fontFamily: Fonts.PoppinsMedium,
//   },
// });

// export default CompareVisaScreen;

import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Pressable,
  Image,
  I18nManager,
  Platform
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

// Replace these with your actual imports
// import { ScaleFont } from '../common/ScaleFonts';
// import { Fonts } from '../common/Fonts';
// import { NativeStackNavigationProp } from '@react-navigation/native-stack';
// import { RootStackParamList } from '../navigations/AppNavigator';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';

// Mock functions - replace with your actual imports
const ScaleFont = (size) => size;
const Fonts = {
  PoppinsRegular: 'Poppins-Regular',
  PoppinsMedium: 'Poppins-Medium',
  PoppinsBold: 'Poppins-Bold',
};

const expressVisaIcon = "https://cdn-icons-png.flaticon.com/512/3388/3388651.png";

const visaListMockEn = [
  {
    title: "Tourist",
    tag: "Best value",
    stayDuration: "Up to 14 days",
    entryType: "Single",
    validity: "30 days",
    stayWindow: "",
    getInDays: "5 days on 11 Oct 2025",
    totalFees: "₹2100",
    feeLabel: "Standard",
    visaType: "Standard visa",
    icon: null,
  },
  {
    title: "Tourist",
    tag: "Best price",
    stayDuration: "Up to 30 days",
    entryType: "Multiple",
    validity: "60 days",
    stayWindow: "90 days within 180 days (rolling)",
    getInDays: "3 days on 09 Oct 2025",
    totalFees: "₹2600",
    feeLabel: "Express visa",
    visaType: "Express visa",
    icon: expressVisaIcon,
  },
  {
    title: "Business",
    tag: "Fastest",
    stayDuration: "Up to 14 days",
    entryType: "Single",
    validity: "30 days",
    stayWindow: "90 days within 180 days (rolling)",
    getInDays: "5 days on 11 Oct 2025",
    totalFees: "₹2100",
    feeLabel: "Standard",
    visaType: "Standard visa",
    icon: null,
  },
  {
    title: "Business",
    tag: "Popular",
    stayDuration: "Up to 30 days",
    entryType: "Multiple",
    validity: "60 days",
    stayWindow: "90 days within 180 days (rolling)",
    getInDays: "3 days on 09 Oct 2025",
    totalFees: "₹2600",
    feeLabel: "Express visa",
    visaType: "Express visa",
    icon: expressVisaIcon,
  },
  {
    title: "Transit",
    tag: "Best value",
    stayDuration: "Up to 90 days",
    entryType: "Multiple",
    validity: "60 days",
    stayWindow: "90 days within 180 days (rolling)",
    getInDays: "5 days on 11 Oct 2025",
    totalFees: "₹2100",
    feeLabel: "Standard",
    visaType: "Standard visa",
    icon: null,
  },
];

const visaListMockAr = [
  {
    title: "سياحة",
    tag: "أفضل قيمة",
    stayDuration: "حتى 14 يومًا",
    entryType: "دخول واحد",
    validity: "30 يومًا",
    stayWindow: "",
    getInDays: "5 أيام بتاريخ 11 أكتوبر 2025",
    totalFees: "₹2100",
    feeLabel: "قياسي",
    visaType: "تأشيرة قياسية",
    icon: null,
  },
  {
    title: "سياحة",
    tag: "أفضل سعر",
    stayDuration: "حتى 30 يومًا",
    entryType: "دخول متعدد",
    validity: "60 يومًا",
    stayWindow: "90 يومًا خلال 180 يومًا (متتابعة)",
    getInDays: "3 أيام بتاريخ 09 أكتوبر 2025",
    totalFees: "₹2600",
    feeLabel: "تأشيرة سريعة",
    visaType: "تأشيرة سريعة",
    icon: expressVisaIcon,
  },
  {
    title: "عمل",
    tag: "الأسرع",
    stayDuration: "حتى 14 يومًا",
    entryType: "دخول واحد",
    validity: "30 يومًا",
    stayWindow: "90 يومًا خلال 180 يومًا (متتابعة)",
    getInDays: "5 أيام بتاريخ 11 أكتوبر 2025",
    totalFees: "₹2100",
    feeLabel: "قياسي",
    visaType: "تأشيرة قياسية",
    icon: null,
  },
  {
    title: "عمل",
    tag: "الأكثر شيوعًا",
    stayDuration: "حتى 30 يومًا",
    entryType: "دخول متعدد",
    validity: "60 يومًا",
    stayWindow: "90 يومًا خلال 180 يومًا (متتابعة)",
    getInDays: "3 أيام بتاريخ 09 أكتوبر 2025",
    totalFees: "₹2600",
    feeLabel: "تأشيرة سريعة",
    visaType: "تأشيرة سريعة",
    icon: expressVisaIcon,
  },
  {
    title: "ترانزيت",
    tag: "أفضل قيمة",
    stayDuration: "حتى 90 يومًا",
    entryType: "دخول متعدد",
    validity: "60 يومًا",
    stayWindow: "90 يومًا خلال 180 يومًا (متتابعة)",
    getInDays: "5 أيام بتاريخ 11 أكتوبر 2025",
    totalFees: "₹2100",
    feeLabel: "قياسي",
    visaType: "تأشيرة قياسية",
    icon: null,
  },
];

const visaProcessingSpeedMockEn = [
  { label: "All", value: "All", icon: null },
  { label: "Standard Visa", value: "Standard visa", icon: null },
  { label: "Express Visa", value: "Express visa", icon: expressVisaIcon },
  { label: "Premium visa", value: "Premium visa", icon: null },
  { label: "VIP visa", value: "VIP visa", icon: null },
];

const visaProcessingSpeedMockAr = [
  { label: "الكل", value: "الكل", icon: null },
  { label: "تأشيرة قياسية", value: "تأشيرة قياسية", icon: null },
  { label: "تأشيرة سريعة", value: "تأشيرة سريعة", icon: expressVisaIcon },
  { label: "تأشيرة فاخرة", value: "تأشيرة فاخرة", icon: null },
  { label: "تأشيرة كبار الشخصيات", value: "تأشيرة كبار الشخصيات", icon: null },
];

const visaPurposeMockEn = [
  { label: "All", value: "All" },
  { label: "Tourist", value: "Tourist" },
  { label: "Business", value: "Business" },
  { label: "Transit", value: "Transit" },
];

const visaPurposeMockAr = [
  { label: "الكل", value: "الكل" },
  { label: "سياحة", value: "سياحة" },
  { label: "عمل", value: "عمل" },
  { label: "ترانزيت", value: "ترانزيت" },
];

const CompareVisaScreen = () => {
  const isRTL = I18nManager.isRTL;
  const [selectedPurpose, setSelectedPurpose] = useState(isRTL ? 'الكل' : 'All');
  const [selectedSpeed, setSelectedSpeed] = useState(isRTL ? 'الكل' : 'All');
  const [showPurposeModal, setShowPurposeModal] = useState(false);
  const [showSpeedModal, setShowSpeedModal] = useState(false);
  const [viewMode, setViewMode] = useState('table');
  const navigation = useNavigation();
  const { t } = useTranslation();

  const purposeOptions = isRTL ? visaPurposeMockAr : visaPurposeMockEn;
  const speedOptions = isRTL ? visaProcessingSpeedMockAr : visaProcessingSpeedMockEn;
  const visaList = isRTL ? visaListMockAr : visaListMockEn;

  const scrollViewRef = useRef(null);
  const fixedColumnRef = useRef(null);
  const scrollingMainRef = useRef(false);
  const scrollingFixedRef = useRef(false);

  const isAllPurpose = isRTL ? selectedPurpose === 'الكل' : selectedPurpose === 'All';
  const isAllSpeed = isRTL ? selectedSpeed === 'الكل' : selectedSpeed === 'All';

  const filteredVisas = visaList.filter(visa => {
    const purposeMatch = isAllPurpose || visa.title === selectedPurpose;
    const speedMatch = isAllSpeed || visa.visaType === selectedSpeed;
    return purposeMatch && speedMatch;
  });

  const handleScroll = (event) => {
    if (scrollingFixedRef.current) return;
    const offsetY = event.nativeEvent.contentOffset.y;
    scrollingMainRef.current = true;
    if (fixedColumnRef.current) {
      fixedColumnRef.current.scrollTo({ y: offsetY, animated: false });
    }
    requestAnimationFrame(() => {
      scrollingMainRef.current = false;
    });
  };

  const handleFixedScroll = (event) => {
    if (scrollingMainRef.current) return;
    const offsetY = event.nativeEvent.contentOffset.y;
    scrollingFixedRef.current = true;
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollTo({ y: offsetY, animated: false });
    }
    requestAnimationFrame(() => {
      scrollingFixedRef.current = false;
    });
  };

  const renderDropdown = (label, value, onPress) => (
    <View style={styles.dropdownContainer}>
      <View style={styles.dropdownHeader}>
        <Text style={styles.dropdownLabel}>{label}</Text>
        <Text style={styles.infoIcon}>ⓘ</Text>
      </View>
      <TouchableOpacity style={styles.dropdown} onPress={onPress}>
        <Text style={styles.dropdownText}>{value}</Text>
        <Text style={styles.dropdownArrow}>▼</Text>
      </TouchableOpacity>
    </View>
  );

  const renderModal = (visible, onClose, title, options, onSelect, selectedValue) => (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.modalOverlay} onPress={onClose}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{title}</Text>
            <View style={styles.closeWrapper}>
              <TouchableOpacity style={styles.closeCircle} onPress={onClose}>
                <Icon name="close" size={24} color="#000000" />
              </TouchableOpacity>
            </View>
          </View>
          <View style={styles.modalOptionsContainer}>
            {options.map((option, index) => {
              const isSelected = selectedValue === option.value;
              return (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.modalOption,
                    isSelected && styles.modalOptionSelected
                  ]}
                  onPress={() => {
                    onSelect(option.value);
                    onClose();
                  }}
                >
                  {/* {option.icon && (
                    <Image source={{ uri: option.icon }} style={styles.optionIcon} />
                  )} */}
                  <Text style={[
                    styles.modalOptionText,
                    isSelected && styles.modalOptionTextSelected
                  ]}>{option.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </Pressable>
    </Modal>
  );

  const renderListView = () => (
    <ScrollView style={styles.listContainer}>
      {filteredVisas.map((visa, index) => (
        <View key={index} style={styles.card}>
          <View style={styles.cardHeader}>
            <View>
              <Text style={styles.cardTitle}>{visa.title}</Text>
              {visa.tag && (
                <View style={styles.cardTag}>
                  <Text style={styles.cardTagText}>{visa.tag}</Text>
                </View>
              )}
            </View>
            <View style={styles.priceContainer}>
              <Text style={styles.cardPrice}>{visa.totalFees}</Text>
              <View style={styles.cardFeeLabel}>
                {visa.icon && (
                  // <Image source={""} style={styles.cardFeeIcon} />
                  <Image source={require("../assets/express_iocn.png")} style={styles.cardFeeIcon} />
                )}
                <Text style={styles.cardFeeLabelText}>{visa.feeLabel}</Text>
              </View>
            </View>
          </View>

          <View style={styles.detailsGrid}>
            <View style={styles.detailRow}>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>{t('stay_duration')}</Text>
                <Text style={styles.detailValue}>{visa.stayDuration}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>{t('entry_type')}</Text>
                <Text style={styles.detailValue}>{visa.entryType}</Text>
              </View>
            </View>

            <View style={styles.detailRow}>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>{t('validity_period')}</Text>
                <Text style={styles.detailValue}>{visa.validity}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>{t('stay_window')}</Text>
                <Text style={styles.detailValue}>
                  {visa.stayWindow || t('subject_to_immigration_approval')}
                </Text>
              </View>
            </View>

            <View style={styles.detailRowFull}>
              <Text style={styles.detailLabel}>{t('get_in')}</Text>
              <Text style={styles.detailValue}>{visa.getInDays}</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.cardSelectButton}  onPress={() => navigation.goBack()}>
            <Text style={styles.cardSelectButtonText}>{t('select')}</Text>
          </TouchableOpacity>
        </View>
      ))}
    </ScrollView>
  );

  const renderTableView = () => {
    const ROW_HEIGHT = 90;
    const rowLabels = [
      '',
      t('stay_duration'),
      t('entry_type'),
      t('validity_period'),
      t('stay_window'),
      t('get_in'),
      t('total'),
      '',
    ];

    return (
      <View style={styles.tableWrapper}>
        {/* Fixed First Column */}
        <View style={styles.fixedColumnContainer}>
          <ScrollView
            ref={fixedColumnRef}
            onScroll={handleFixedScroll}
            scrollEventThrottle={16}
            showsVerticalScrollIndicator={false}
            style={styles.fixedColumnScroll}
          >
            <View style={styles.fixedColumn}>
              {rowLabels.map((label, idx) => (
                <View
                  key={idx}
                  style={[
                    styles.fixedCell,
                    { height: ROW_HEIGHT },
                    idx === 0 && styles.firstRowCell,
                    idx === rowLabels.length - 1 && styles.lastRowFixed
                  ]}
                >
                  <Text style={styles.labelText}>{label}</Text>
                </View>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Scrollable Content */}
        <ScrollView
          style={styles.scrollableContainer}
          horizontal
          showsHorizontalScrollIndicator={true}
        >
          <ScrollView
            ref={scrollViewRef}
            onScroll={handleScroll}
            scrollEventThrottle={16}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.scrollableTable}>
              {/* Header Row */}
              <View style={styles.tableRow}>
                {filteredVisas.map((visa, index) => (
                  <View 
                    key={index} 
                    style={[
                      styles.tableCell,
                      { height: ROW_HEIGHT },
                      styles.headerCellData,
                      index === filteredVisas.length - 1 && styles.lastCellTopRight
                    ]}
                  >
                    <View style={styles.visaHeader}>
                      <Text style={styles.visaTitle}>{visa.title}</Text>
                      {visa.tag && (
                        <View style={styles.tagContainer}>
                          <Text style={styles.tagText}>{visa.tag}</Text>
                        </View>
                      )}
                    </View>
                  </View>
                ))}
              </View>

              {/* Stay Duration Row */}
              <View style={styles.tableRow}>
                {filteredVisas.map((visa, index) => (
                  <View 
                    key={index} 
                    style={[
                      styles.tableCell,
                      { height: ROW_HEIGHT },
                      index === filteredVisas.length - 1 && styles.lastCell
                    ]}
                  >
                    <Text style={styles.cellText}>{visa.stayDuration}</Text>
                  </View>
                ))}
              </View>

              {/* Entry Type Row */}
              <View style={styles.tableRow}>
                {filteredVisas.map((visa, index) => (
                  <View 
                    key={index} 
                    style={[
                      styles.tableCell,
                      { height: ROW_HEIGHT },
                      index === filteredVisas.length - 1 && styles.lastCell
                    ]}
                  >
                    <Text style={styles.cellText}>{visa.entryType}</Text>
                  </View>
                ))}
              </View>

              {/* Validity Period Row */}
              <View style={styles.tableRow}>
                {filteredVisas.map((visa, index) => (
                  <View 
                    key={index} 
                    style={[
                      styles.tableCell,
                      { height: ROW_HEIGHT },
                      index === filteredVisas.length - 1 && styles.lastCell
                    ]}
                  >
                    <Text style={styles.cellText}>{visa.validity}</Text>
                  </View>
                ))}
              </View>

              {/* Stay Window Row */}
              <View style={styles.tableRow}>
                {filteredVisas.map((visa, index) => (
                  <View 
                    key={index} 
                    style={[
                      styles.tableCell,
                      { height: ROW_HEIGHT },
                      index === filteredVisas.length - 1 && styles.lastCell
                    ]}
                  >
                  <Text style={styles.cellText}>
                    {visa.stayWindow || t('subject_to_immigration_approval')}
                  </Text>
                  </View>
                ))}
              </View>

              {/* Get in Days Row */}
              <View style={styles.tableRow}>
                {filteredVisas.map((visa, index) => (
                  <View 
                    key={index} 
                    style={[
                      styles.tableCell,
                      { height: ROW_HEIGHT },
                      index === filteredVisas.length - 1 && styles.lastCell
                    ]}
                  >
                    <Text style={styles.cellText}>{visa.getInDays}</Text>
                  </View>
                ))}
              </View>

              {/* Total Fees Row */}
              <View style={styles.tableRow}>
                {filteredVisas.map((visa, index) => (
                  <View 
                    key={index} 
                    style={[
                      styles.tableCell,
                      { height: ROW_HEIGHT },
                      index === filteredVisas.length - 1 && styles.lastCell
                    ]}
                  >
                    <Text style={styles.priceText}>{visa.totalFees}</Text>
                    <View style={styles.feeLabelContainer}>
                      
                      <Text style={styles.feeLabel}>{visa.feeLabel}</Text>
                      {visa.icon && (
                        // <Image source={{ uri: visa.icon }} style={styles.feeIcon} />
                          <Image source={require("../assets/express_iocn.png")} style={styles.cardFeeIcon} />
                      )}
                    </View>
                  </View>
                ))}
              </View>

              {/* Select Button Row */}
              <View style={styles.tableRow}>
                {filteredVisas.map((visa, index) => (
                  <View 
                    key={index} 
                    style={[
                      styles.tableCell, 
                      styles.buttonCell,
                      { height: ROW_HEIGHT },
                      index === filteredVisas.length - 1 && [styles.lastCell, styles.lastCellBottomRight]
                    ]}
                  >
                    <TouchableOpacity style={styles.tableSelectButton}  onPress={() => navigation.goBack()}>
                      <Text style={styles.tableSelectButtonText}>{t('select')}</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            </View>
          </ScrollView>
        </ScrollView>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.iconButton}>
          <Image
            source={require('../assets/back_arrow_black.png')}
            // style={styles.icon}
            style={[styles.icon, I18nManager.isRTL && { transform: [{ scaleX: -1 }] }]}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('compare_german_visa')}</Text>
        <View style={styles.viewToggleContainer}>
          <TouchableOpacity
            style={[
              styles.viewToggleSection,
              styles.viewToggleLeft,
              viewMode === 'table' && styles.viewToggleActive
            ]}
            onPress={() => setViewMode('table')}
            activeOpacity={0.8}
          >
            <Icon
              name="format-list-bulleted"
              size={ScaleFont(20)}
              color={viewMode === 'table' ? '#FFFFFF' : '#00366B'}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.viewToggleSection,
              styles.viewToggleRight,
              viewMode === 'list' && styles.viewToggleActive
            ]}
            onPress={() => setViewMode('list')}
            activeOpacity={0.8}
          >
            <Icon
              name="grid-view"
              size={ScaleFont(20)}
              color={viewMode === 'list' ? '#FFFFFF' : '#00366B'}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Filters */}
      <View style={styles.filtersContainer}>
        <View style={styles.filterRow}>
          {renderDropdown(t('visa_purpose'), selectedPurpose, () => setShowPurposeModal(true))}
          {renderDropdown(t('processing_speed'), selectedSpeed, () => setShowSpeedModal(true))}
        </View>
      </View>

      {/* Content */}
      {viewMode === 'list' ? renderListView() : renderTableView()}

      {/* Modals */}
      {renderModal(
        showPurposeModal,
        () => setShowPurposeModal(false),
        t('visa_purpose'),
        purposeOptions,
        setSelectedPurpose,
        selectedPurpose
      )}
      {renderModal(
        showSpeedModal,
        () => setShowSpeedModal(false),
        t('processing_speed'),
        speedOptions,
        setSelectedSpeed,
        selectedSpeed
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  icon: {
    width: ScaleFont(20),
    height: ScaleFont(20),
    resizeMode: 'contain',
  },
  iconButton: {
    padding: ScaleFont(6),
  },
  closeWrapper: {
    alignItems: 'center',
    position: 'absolute',
    top: -85,
    left: 0,
    right: 0,
  },
  closeCircle: {
    backgroundColor: '#fff',
    width: ScaleFont(33.67),
    height: ScaleFont(33.67),
    borderRadius: ScaleFont(21),
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    marginTop: Platform.OS === "ios" ? ScaleFont(30) : 0
  },
  backButton: {
    fontSize: 24,
    color: '#000',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    flex: 1,
    marginLeft: 12,
    textAlign:'left'
  },
  viewToggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: ScaleFont(8),
    borderWidth: 1,
    borderColor: '#B3D9FF',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  viewToggleSection: {
    width: ScaleFont(35),
    height: ScaleFont(25),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  viewToggleLeft: {
    borderTopLeftRadius: ScaleFont(7),
    borderBottomLeftRadius: ScaleFont(7),
  },
  viewToggleRight: {
    borderTopRightRadius: ScaleFont(7),
    borderBottomRightRadius: ScaleFont(7),
  },
  viewToggleActive: {
    backgroundColor: '#0080FF',
  },
  filtersContainer: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },
  filterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dropdownContainer: {
    flex: 1,
    marginHorizontal: 4,
  },
  dropdownHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  dropdownLabel: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsRegular,
    color: '#00366B',
    marginRight: 4,
  },
  infoIcon: {
    fontSize: ScaleFont(15),
    color: '#00366B',
  },
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#EAEAEB',
    borderRadius: ScaleFont(14),
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  dropdownText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
    color: '#00366B',
  },
  dropdownArrow: {
    fontSize: 10,
    color: '#666',
  },

  // List View Styles
  listContainer: {
    flex: 1,
    padding: 16,
    backgroundColor: '#FFFFFF',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    borderWidth: 1,
    borderColor: '#F2F2F8'
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: '#00366B',
    marginBottom: 6,
    textAlign:'left'
  },
  cardTag: {
    backgroundColor: '#B0D8FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  cardTagText: {
    fontSize: ScaleFont(10),
    fontFamily: Fonts.PoppinsRegular,
    color: '#007AFF',
     textAlign:'left'
  },
  priceContainer: {
  },
  cardPrice: {
    fontSize: ScaleFont(16),
    fontFamily: Fonts.PoppinsMedium,
    color: '#0087FA',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  cardFeeLabel: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardFeeIcon: {
    width: 14,
    height: 14,
    marginRight: 4,
  },
  cardFeeLabelText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: '#00366B',
  },
  detailsGrid: {
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  detailItem: {
    flex: 1,
    marginRight: 8,
  },
  detailRowFull: {
    marginBottom: 12,
  },
  detailLabel: {
    fontSize: ScaleFont(10),
    fontFamily: Fonts.PoppinsRegular,
    color: '#54595E',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: '#00366B',
  },
  cardSelectButton: {
    width: "100%",
    paddingVertical: ScaleFont(7),
    borderRadius: ScaleFont(10),
    backgroundColor: "#0080FF",
    borderBottomWidth: ScaleFont(6),
    borderColor: "#0868cf",
    elevation: ScaleFont(3),
    alignItems: 'center',
    marginBottom: ScaleFont(10),
    marginTop: 'auto',
  },
  cardSelectButtonText: {
    color: '#FFFFFF',
    fontSize: ScaleFont(10),
    fontFamily: Fonts.PoppinsMedium
  },

  // Table View Styles
  tableWrapper: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    margin: 16,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E6F2FF',
  },
  fixedColumnContainer: {
    zIndex: 10,
    backgroundColor: '#FFFFFF',
    borderRightWidth: 1,
    borderRightColor: '#fff',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  fixedColumnScroll: {
    flex: 1,
  },
  fixedColumn: {
    backgroundColor: '#FFFFFF',
  },
  fixedCell: {
    width: 120,
    paddingHorizontal: 12,
    paddingVertical: 12,
    justifyContent: 'center',
    backgroundColor: '#E6F3FF',
    borderBottomWidth: 1,
    borderBottomColor: '#fff',
  },
  firstRowCell: {
    borderTopLeftRadius: 16,
  },
  lastRowFixed: {
    borderBottomLeftRadius: 16,
    borderBottomWidth: 0,
  },
  scrollableContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollableTable: {
  },
  tableRow: {
    flexDirection: 'row',
  },
  tableCell: {
    width: 140,
    paddingHorizontal: 12,
    paddingVertical: 12,
    justifyContent: 'center',
    borderRightWidth: 1,
    borderRightColor: '#EEEEEE',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  headerCellData: {
    backgroundColor: '#E6F3FF',
  },
  lastCell: {
    borderRightWidth: 0,
  },
  lastCellTopRight: {
    borderTopRightRadius: 16,
    borderRightWidth: 0,
  },
  lastCellBottomRight: {
    borderBottomRightRadius: 16,
    borderBottomWidth: 0,
  },
  buttonCell: {
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomWidth: 0,
  },
  visaHeader: {
  },
  visaTitle: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
    color: '#00366B',
    marginBottom: 4,
    textAlign:'left'

  },
  tagContainer: {
    backgroundColor: '#B0D8FF',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  tagText: {
    fontSize: ScaleFont(10),
    fontFamily: Fonts.PoppinsRegular,
    color: '#007AFF',
  },
  labelText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: '#00366B',
  },
  cellText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
    color: '#00366B',
    textAlign:'left'

  },
  priceText: {
    fontSize: ScaleFont(16),
    fontFamily: Fonts.PoppinsMedium,
    color: '#0087FA',
    marginBottom: 4,
    textAlign:'left'

  },
  feeLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  feeIcon: {
    width: 14,
    height: 14,
    marginRight: 4,
  },
  feeLabel: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: '#0087FA',
  },
  tableSelectButton: {
    paddingHorizontal: ScaleFont(20),
    paddingVertical: ScaleFont(8),
    borderRadius: ScaleFont(8),
    backgroundColor: '#0080FF',
    borderBottomWidth: ScaleFont(3),
    borderColor: '#0868cf',
    elevation: ScaleFont(2),
    alignItems: 'center',
    justifyContent: 'center',
  },
  tableSelectButtonText: {
    color: '#FFFFFF',
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: ScaleFont(30),
    maxHeight: '50%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: ScaleFont(16),
    fontFamily: Fonts.PoppinsBold,
    color: '#003669',
  },
  modalOptionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  modalOption: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    marginRight: 12,
    marginBottom: 12,
    marginHorizontal: 6,
  },
  modalOptionSelected: {
    borderColor: '#0080FF',
    backgroundColor: '#E6F3FF',
  },
  optionIcon: {
    width: 16,
    height: 16,
    marginRight: 6,
  },
  modalOptionText: {
    fontSize: 14,
    color: '#000',
    fontFamily: Fonts.PoppinsRegular,
    
  },
  modalOptionTextSelected: {
    color: '#0080FF',
    fontFamily: Fonts.PoppinsMedium,
  },
});

export default CompareVisaScreen;