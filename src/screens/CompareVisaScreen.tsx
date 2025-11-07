// // import React, { useState, useEffect, useRef } from 'react';
// // import {
// //   View,
// //   Text,
// //   StyleSheet,
// //   ScrollView,
// //   TouchableOpacity,
// //   Image,
// //   Dimensions,
// //   FlatList,
// // } from 'react-native';
// // import { SafeAreaView } from 'react-native-safe-area-context';
// // import { useNavigation, useRoute } from '@react-navigation/native';
// // import { ScaleFont } from '../common/ScaleFonts';
// // import { Fonts } from '../common/Fonts';
// // import { useTranslation } from 'react-i18next';
// // import { fetchVisaSkus, VisaSku } from '../services/visaSkuService';
// // import { Destination } from '../components/homescreen/RequestDestinationModal';
// // import { Modal } from 'react-native';
// // import { useApiLanguage } from '../hooks/useApiLanguage';
// // import Icon from 'react-native-vector-icons/MaterialIcons';

// // const { width } = Dimensions.get('window');

// // interface CompareVisaScreenParams {
// //   selectedCountry: Destination;
// //   selectedVisaSku?: VisaSku;
// //   selectedProcessingMode?: string;
// // }

// // const CompareVisaScreen: React.FC = () => {
// //   const navigation = useNavigation();
// //   const route = useRoute();
// //   const { selectedCountry } = (route.params as CompareVisaScreenParams) || {};
// //   const { t } = useTranslation();
// //   const currentLang = useApiLanguage();

// //   const [visaSkus, setVisaSkus] = useState<VisaSku[]>([]);
// //   const [filteredSkus, setFilteredSkus] = useState<VisaSku[]>([]);
// //   const [loading, setLoading] = useState(true);
// //   const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  
// //   // Filter states
// //   const [visaPurposeFilter, setVisaPurposeFilter] = useState<string>('All');
// //   const [processingSpeedFilter, setProcessingSpeedFilter] = useState<string>('All');
  
// //   // Modal states for filters
// //   const [showPurposeModal, setShowPurposeModal] = useState(false);
// //   const [showSpeedModal, setShowSpeedModal] = useState(false);

// //   // Get unique values for filters
// //   const visaPurposes = ['All', ...Array.from(new Set(visaSkus.map(sku => sku.visaPurpose)))];
// //   const processingSpeeds = ['All', ...Array.from(new Set(visaSkus.map(sku => sku.processingSpeed)))];

// //   // Fetch visa SKUs
// //   useEffect(() => {
// //     const loadVisaSkus = async () => {
// //       if (!selectedCountry?.code) {
// //         setLoading(false);
// //         return;
// //       }

// //       try {
// //         setLoading(true);
// //         const skus = await fetchVisaSkus(selectedCountry.code, currentLang);
// //         setVisaSkus(skus);
// //         setFilteredSkus(skus);
// //       } catch (error) {
// //         console.error('Error loading visa SKUs:', error);
// //       } finally {
// //         setLoading(false);
// //       }
// //     };

// //     loadVisaSkus();
// //   }, [selectedCountry?.code, currentLang]);

// //   // Apply filters when they change
// //   useEffect(() => {
// //     let filtered = [...visaSkus];

// //     if (visaPurposeFilter !== 'All') {
// //       filtered = filtered.filter(sku => sku.visaPurpose === visaPurposeFilter);
// //     }

// //     if (processingSpeedFilter !== 'All') {
// //       filtered = filtered.filter(sku => sku.processingSpeed === processingSpeedFilter);
// //     }

// //     setFilteredSkus(filtered);
// //   }, [visaPurposeFilter, processingSpeedFilter, visaSkus]);

// //   // Calculate badges
// //   const getBadges = (sku: VisaSku): string[] => {
// //     const badges: string[] = [];
    
// //     // Best value (default SKU)
// //     if (sku.isDefault) {
// //       badges.push('Best value');
// //     }

// //     // Best price (lowest fees)
// //     const lowestPrice = Math.min(...filteredSkus.map(s => s.totalFees));
// //     if (sku.totalFees === lowestPrice) {
// //       badges.push('Best price');
// //     }

// //     // Fastest (lowest processing time)
// //     const fastestTime = Math.min(...filteredSkus.map(s => s.processingTime || s.getInDays));
// //     if ((sku.processingTime || sku.getInDays) === fastestTime) {
// //       badges.push('Fastest');
// //     }

// //     return badges;
// //   };

// //   // Handle select button
// //   const handleSelect = (sku: VisaSku) => {
// //     // Navigate back to CountryScreen with selected SKU
// //     // The CountryScreen can read these params using useRoute and update the visa info card
// //     navigation.navigate('CountryScreen' as never, {
// //       selectedCountry,
// //       selectedVisaSku: sku,
// //       selectedProcessingMode: sku.processingSpeed,
// //     } as never);
// //   };

// //   // Render table view
// //   const renderTableView = () => {
// //     if (filteredSkus.length === 0) {
// //       return (
// //         <View style={styles.emptyContainer}>
// //           <Text style={styles.emptyText}>No visa options match your filters</Text>
// //         </View>
// //       );
// //     }

// //     const attributes = [
// //       { key: 'stayDuration', label: 'Stay duration' },
// //       { key: 'entryType', label: 'Entry type' },
// //       { key: 'validityPeriod', label: 'Validity period' },
// //       { key: 'stayWindow', label: 'Stay window' },
// //       { key: 'getInDate', label: 'Get in days' },
// //       { key: 'totalFees', label: 'Total fees' },
// //     ];

// //     return (
// //       <ScrollView
// //         nestedScrollEnabled
// //         style={styles.tableOuterScroll}
// //         showsVerticalScrollIndicator={false}
// //       >
// //         <ScrollView 
// //           horizontal 
// //           showsHorizontalScrollIndicator={true}
// //           style={styles.tableContainer}
// //           contentContainerStyle={styles.tableContent}
// //         >
// //           <View>
// //             {/* Header Row */}
// //             <View style={styles.tableHeaderRow}>
// //             <View style={[styles.tableHeaderCell, styles.stickyColumn]}>
// //               <Text style={styles.tableHeaderText}></Text>
// //             </View>
// //             {filteredSkus.map((sku, index) => (
// //               <View key={sku.skuId} style={styles.tableHeaderCell}>
// //                 <Text style={styles.visaPurposeText}>{sku.visaPurpose}</Text>
// //                 <View style={styles.badgesContainer}>
// //                   {getBadges(sku).map((badge, idx) => (
// //                     <View key={idx} style={styles.badge}>
// //                       <Text style={styles.badgeText}>{badge}</Text>
// //                     </View>
// //                   ))}
// //                 </View>
// //               </View>
// //             ))}
// //           </View>

// //           {/* Data Rows */}
// //           {attributes.map((attr) => (
// //             <View key={attr.key} style={styles.tableRow}>
// //               <View style={[styles.tableCell, styles.stickyColumn, styles.headerColumn]}>
// //                 <Text style={styles.attributeLabel}>
// //                   {attr.label}
// //                   {attr.key === 'totalFees' && (
// //                     <Image
// //                       source={require('../assets/info.png')}
// //                       style={styles.infoIcon}
// //                     />
// //                   )}
// //                 </Text>
// //               </View>
// //               {filteredSkus.map((sku) => (
// //                 <View key={sku.skuId} style={styles.tableCell}>
// //                   {attr.key === 'totalFees' ? (
// //                     <View>
// //                       <Text style={styles.feesText}>{sku.totalFeesFormatted}</Text>
// //                       <Text style={styles.processingSpeedText}>{sku.processingSpeed}</Text>
// //                       {sku.processingSpeed.toLowerCase().includes('express') && (
// //                         <Image
// //                           source={require('../assets/hour_clock.png')}
// //                           style={styles.clockIcon}
// //                         />
// //                       )}
// //                     </View>
// //                   ) : (
// //                     <Text style={styles.attributeValue}>
// //                       {(sku as any)[attr.key]}
// //                     </Text>
// //                   )}
// //                 </View>
// //               ))}
// //             </View>
// //           ))}

// //           {/* Select Buttons Row */}
// //           <View style={styles.tableRow}>
// //             <View style={[styles.tableCell, styles.stickyColumn]}></View>
// //             {filteredSkus.map((sku) => (
// //               <View key={sku.skuId} style={styles.tableCell}>
// //                 <TouchableOpacity
// //                   style={styles.selectButton}
// //                   onPress={() => handleSelect(sku)}
// //                 >
// //                   <Text style={styles.selectButtonText}>Select</Text>
// //                 </TouchableOpacity>
// //               </View>
// //             ))}
// //           </View>
// //         </View>
// //         </ScrollView>
// //       </ScrollView>
// //     );
// //   };

// //   // Render card view
// //   const renderCardView = () => {
// //     if (filteredSkus.length === 0) {
// //       return (
// //         <View style={styles.emptyContainer}>
// //           <Text style={styles.emptyText}>No visa options match your filters</Text>
// //         </View>
// //       );
// //     }

// //     return (
// //       <ScrollView
// //         style={styles.cardsContainer}
// //         contentContainerStyle={styles.cardsContent}
// //         showsVerticalScrollIndicator={false}
// //       >
// //         {filteredSkus.map((sku) => (
// //           <View key={sku.skuId} style={styles.card}>
// //             {/* Card Header */}
// //             <View style={styles.cardHeader}>
// //               <Text style={styles.cardVisaPurpose}>{sku.visaPurpose}</Text>
// //               <View style={styles.cardBadgesContainer}>
// //                 {getBadges(sku).map((badge, idx) => (
// //                   <View key={idx} style={styles.badge}>
// //                     <Text style={styles.badgeText}>{badge}</Text>
// //                   </View>
// //                 ))}
// //               </View>
// //             </View>

// //             {/* Price and Processing Speed */}
// //             <View style={styles.cardPriceRow}>
// //               <Text style={styles.cardPrice}>{sku.totalFeesFormatted}</Text>
// //               <Text style={styles.cardProcessingSpeed}>{sku.processingSpeed}</Text>
// //             </View>

// //             {/* Attributes */}
// //             <View style={styles.cardAttributes}>
// //               <View style={styles.cardAttributeRow}>
// //                 <Text style={styles.cardAttributeLabel}>Stay Duration</Text>
// //                 <Text style={styles.cardAttributeValue}>{sku.stayDuration}</Text>
// //               </View>
// //               <View style={styles.cardAttributeRow}>
// //                 <Text style={styles.cardAttributeLabel}>Entry Type</Text>
// //                 <Text style={styles.cardAttributeValue}>{sku.entryType}</Text>
// //               </View>
// //               <View style={styles.cardAttributeRow}>
// //                 <Text style={styles.cardAttributeLabel}>Validity Period</Text>
// //                 <Text style={styles.cardAttributeValue}>{sku.validityPeriod}</Text>
// //               </View>
// //               <View style={styles.cardAttributeRow}>
// //                 <Text style={styles.cardAttributeLabel}>Stay Window</Text>
// //                 <Text style={styles.cardAttributeValue}>{sku.stayWindow}</Text>
// //               </View>
// //               <View style={styles.cardAttributeRow}>
// //                 <Text style={styles.cardAttributeLabel}>Get in days</Text>
// //                 <Text style={styles.cardAttributeValue}>{sku.getInDate}</Text>
// //               </View>
// //             </View>

// //             {/* Select Button */}
// //             <TouchableOpacity
// //               style={styles.cardSelectButton}
// //               onPress={() => handleSelect(sku)}
// //             >
// //               <Text style={styles.selectButtonText}>Select</Text>
// //             </TouchableOpacity>
// //           </View>
// //         ))}
// //       </ScrollView>
// //     );
// //   };

// //   // Render filter modal
// //   const renderFilterModal = (
// //     visible: boolean,
// //     onClose: () => void,
// //     options: string[],
// //     selected: string,
// //     onSelect: (value: string) => void,
// //     title: string
// //   ) => {
// //     if (!visible) return null;

// //     return (
// //       <TouchableOpacity
// //         style={styles.modal}
// //         activeOpacity={1}
// //         onPress={onClose}
// //       >
// //         <TouchableOpacity
// //           style={styles.modalContent}
// //           activeOpacity={1}
// //           onPress={(e) => e.stopPropagation()}
// //         >
// //           <Text style={styles.modalTitle}>{title}</Text>
// //           <ScrollView>
// //             {options.map((option) => (
// //               <TouchableOpacity
// //                 key={option}
// //                 style={[
// //                   styles.modalOption,
// //                   selected === option && styles.modalOptionSelected,
// //                 ]}
// //                 onPress={() => {
// //                   onSelect(option);
// //                   onClose();
// //                 }}
// //               >
// //                 <Text
// //                   style={[
// //                     styles.modalOptionText,
// //                     selected === option && styles.modalOptionTextSelected,
// //                   ]}
// //                 >
// //                   {option}
// //                 </Text>
// //                 {selected === option && (
// //                   <Image
// //                     source={require('../assets/option_done.png')}
// //                     style={styles.modalCheckIcon}
// //                   />
// //                 )}
// //               </TouchableOpacity>
// //             ))}
// //           </ScrollView>
// //         </TouchableOpacity>
// //       </TouchableOpacity>
// //     );
// //   };

// //   return (
// //     <SafeAreaView style={styles.container} edges={['top']}>
// //       {/* Header */}
// //       <View style={styles.header}>
// //         <TouchableOpacity
// //           style={styles.backButton}
// //           onPress={() => navigation.goBack()}
// //         >
// //           <Image
// //             source={require('../assets/back_arrow.png')}
// //             style={styles.backIcon}
// //           />
// //         </TouchableOpacity>
// //         <Text style={styles.headerTitle}>
// //           {t('Compare')} {selectedCountry?.name || ''} {t('small_visa')}
// //         </Text>
// //         <View style={styles.viewModeButtons}>
// //           <TouchableOpacity
// //             style={[
// //               styles.viewModeButton,
// //               viewMode === 'table' && styles.viewModeButtonActive,
// //             ]}
// //             onPress={() => setViewMode('table')}
// //           >
// //             <Icon
// //               name="view-list"
// //               size={ScaleFont(20)}
// //               color={viewMode === 'table' ? '#0080FF' : '#00366B'}
// //             />
// //           </TouchableOpacity>
// //           <TouchableOpacity
// //             style={[
// //               styles.viewModeButton,
// //               viewMode === 'cards' && styles.viewModeButtonActive,
// //             ]}
// //             onPress={() => setViewMode('cards')}
// //           >
// //             <Icon
// //               name="view-module"
// //               size={ScaleFont(20)}
// //               color={viewMode === 'cards' ? '#0080FF' : '#00366B'}
// //             />
// //           </TouchableOpacity>
// //         </View>
// //       </View>

// //       {/* Filters - Sticky */}
// //       <View style={styles.filtersContainer}>
// //         <TouchableOpacity
// //           style={styles.filter}
// //           onPress={() => setShowPurposeModal(true)}
// //         >
// //           <View style={styles.filterLabelRow}>
// //             <Text style={styles.filterLabel}>Visa purpose</Text>
// //             <Image
// //               source={require('../assets/info.png')}
// //               style={styles.filterInfoIcon}
// //             />
// //           </View>
// //           <View style={styles.filterValueRow}>
// //             <Text style={styles.filterValue}>{visaPurposeFilter}</Text>
// //             <Image
// //               source={require('../assets/downArrow.png')}
// //               style={styles.filterArrow}
// //             />
// //           </View>
// //         </TouchableOpacity>

// //         <TouchableOpacity
// //           style={styles.filter}
// //           onPress={() => setShowSpeedModal(true)}
// //         >
// //           <View style={styles.filterLabelRow}>
// //             <Text style={styles.filterLabel}>Processing speed</Text>
// //             <Image
// //               source={require('../assets/info.png')}
// //               style={styles.filterInfoIcon}
// //             />
// //           </View>
// //           <View style={styles.filterValueRow}>
// //             <Text style={styles.filterValue}>{processingSpeedFilter}</Text>
// //             <Image
// //               source={require('../assets/downArrow.png')}
// //               style={styles.filterArrow}
// //             />
// //           </View>
// //         </TouchableOpacity>
// //       </View>

// //       {/* Content */}
// //       {loading ? (
// //         <View style={styles.loadingContainer}>
// //           <Text style={styles.loadingText}>Loading visa options...</Text>
// //         </View>
// //       ) : (
// //         <View style={styles.contentContainer}>
// //           {viewMode === 'table' ? renderTableView() : renderCardView()}
// //         </View>
// //       )}

// //       {/* Filter Modals */}
// //       <Modal
// //         visible={showPurposeModal}
// //         transparent
// //         animationType="slide"
// //         onRequestClose={() => setShowPurposeModal(false)}
// //       >
// //         {renderFilterModal(
// //           showPurposeModal,
// //           () => setShowPurposeModal(false),
// //           visaPurposes,
// //           visaPurposeFilter,
// //           setVisaPurposeFilter,
// //           'Visa purpose'
// //         )}
// //       </Modal>
// //       <Modal
// //         visible={showSpeedModal}
// //         transparent
// //         animationType="slide"
// //         onRequestClose={() => setShowSpeedModal(false)}
// //       >
// //         {renderFilterModal(
// //           showSpeedModal,
// //           () => setShowSpeedModal(false),
// //           processingSpeeds,
// //           processingSpeedFilter,
// //           setProcessingSpeedFilter,
// //           'Processing speed'
// //         )}
// //       </Modal>
// //     </SafeAreaView>
// //   );
// // };

// // export default CompareVisaScreen;

// // const styles = StyleSheet.create({
// //   container: {
// //     flex: 1,
// //     backgroundColor: '#fff',
// //   },
// //   header: {
// //     flexDirection: 'row',
// //     alignItems: 'center',
// //     paddingHorizontal: ScaleFont(20),
// //     paddingVertical: ScaleFont(12),
// //     borderBottomWidth: 1,
// //     borderBottomColor: '#E5E5E5',
// //   },
// //   backButton: {
// //     marginRight: ScaleFont(12),
// //   },
// //   backIcon: {
// //     width: ScaleFont(24),
// //     height: ScaleFont(24),
// //   },
// //   headerTitle: {
// //     flex: 1,
// //     fontSize: ScaleFont(18),
// //     fontFamily: Fonts.PoppinsSemiBold,
// //     color: '#00366B',
// //   },
// //   viewModeButtons: {
// //     flexDirection: 'row',
// //     gap: ScaleFont(8),
// //   },
// //   viewModeButton: {
// //     padding: ScaleFont(4),
// //     opacity: 0.5,
// //   },
// //   viewModeButtonActive: {
// //     opacity: 1,
// //   },
// //   filtersContainer: {
// //     flexDirection: 'row',
// //     paddingHorizontal: ScaleFont(20),
// //     paddingVertical: ScaleFont(12),
// //     gap: ScaleFont(12),
// //     backgroundColor: '#fff',
// //     borderBottomWidth: 1,
// //     borderBottomColor: '#E5E5E5',
// //   },
// //   filter: {
// //     flex: 1,
// //     borderWidth: 1,
// //     borderColor: '#E5E5E5',
// //     borderRadius: ScaleFont(8),
// //     padding: ScaleFont(12),
// //   },
// //   filterLabelRow: {
// //     flexDirection: 'row',
// //     alignItems: 'center',
// //     marginBottom: ScaleFont(4),
// //   },
// //   filterLabel: {
// //     fontSize: ScaleFont(12),
// //     fontFamily: Fonts.PoppinsRegular,
// //     color: '#00366B',
// //     marginRight: ScaleFont(4),
// //   },
// //   filterInfoIcon: {
// //     width: ScaleFont(14),
// //     height: ScaleFont(14),
// //   },
// //   filterValueRow: {
// //     flexDirection: 'row',
// //     justifyContent: 'space-between',
// //     alignItems: 'center',
// //   },
// //   filterValue: {
// //     fontSize: ScaleFont(14),
// //     fontFamily: Fonts.PoppinsMedium,
// //     color: '#00366B',
// //   },
// //   filterArrow: {
// //     width: ScaleFont(12),
// //     height: ScaleFont(12),
// //   },
// //   contentContainer: {
// //     flex: 1,
// //   },
// //   tableOuterScroll: {
// //     flex: 1,
// //   },
// //   tableContainer: {
// //     flex: 1,
// //   },
// //   tableContent: {
// //     paddingVertical: ScaleFont(16),
// //   },
// //   tableHeaderRow: {
// //     flexDirection: 'row',
// //     borderBottomWidth: 1,
// //     borderBottomColor: '#E5E5E5',
// //   },
// //   tableHeaderCell: {
// //     width: ScaleFont(180),
// //     padding: ScaleFont(12),
// //     backgroundColor: '#F7F9FC',
// //     borderRightWidth: 1,
// //     borderRightColor: '#E5E5E5',
// //   },
// //   stickyColumn: {
// //     backgroundColor: '#E9F3FF',
// //     zIndex: 10,
// //     elevation: 5,
// //   },
// //   headerColumn: {
// //     backgroundColor: '#E9F3FF',
// //   },
// //   tableHeaderText: {
// //     fontSize: ScaleFont(14),
// //     fontFamily: Fonts.PoppinsSemiBold,
// //     color: '#00366B',
// //   },
// //   visaPurposeText: {
// //     fontSize: ScaleFont(16),
// //     fontFamily: Fonts.PoppinsSemiBold,
// //     color: '#00366B',
// //     marginBottom: ScaleFont(4),
// //   },
// //   badgesContainer: {
// //     flexDirection: 'row',
// //     flexWrap: 'wrap',
// //     gap: ScaleFont(4),
// //   },
// //   badge: {
// //     backgroundColor: '#E8F1FF',
// //     paddingHorizontal: ScaleFont(8),
// //     paddingVertical: ScaleFont(4),
// //     borderRadius: ScaleFont(4),
// //     marginTop: ScaleFont(4),
// //   },
// //   badgeText: {
// //     fontSize: ScaleFont(10),
// //     fontFamily: Fonts.PoppinsMedium,
// //     color: '#0080FF',
// //   },
// //   tableRow: {
// //     flexDirection: 'row',
// //     borderBottomWidth: 1,
// //     borderBottomColor: '#E5E5E5',
// //   },
// //   tableCell: {
// //     width: ScaleFont(180),
// //     padding: ScaleFont(12),
// //     backgroundColor: '#fff',
// //     borderRightWidth: 1,
// //     borderRightColor: '#E5E5E5',
// //     justifyContent: 'center',
// //   },
// //   attributeLabel: {
// //     fontSize: ScaleFont(12),
// //     fontFamily: Fonts.PoppinsRegular,
// //     color: '#00366B',
// //   },
// //   infoIcon: {
// //     width: ScaleFont(14),
// //     height: ScaleFont(14),
// //     marginLeft: ScaleFont(4),
// //   },
// //   attributeValue: {
// //     fontSize: ScaleFont(12),
// //     fontFamily: Fonts.PoppinsRegular,
// //     color: '#00366B',
// //   },
// //   feesText: {
// //     fontSize: ScaleFont(16),
// //     fontFamily: Fonts.PoppinsSemiBold,
// //     color: '#00366B',
// //   },
// //   processingSpeedText: {
// //     fontSize: ScaleFont(12),
// //     fontFamily: Fonts.PoppinsRegular,
// //     color: '#00366B',
// //     marginTop: ScaleFont(4),
// //   },
// //   clockIcon: {
// //     width: ScaleFont(14),
// //     height: ScaleFont(14),
// //     marginTop: ScaleFont(4),
// //   },
// //   selectButton: {
// //     backgroundColor: '#0080FF',
// //     paddingVertical: ScaleFont(10),
// //     paddingHorizontal: ScaleFont(20),
// //     borderRadius: ScaleFont(8),
// //     alignItems: 'center',
// //   },
// //   selectButtonText: {
// //     fontSize: ScaleFont(14),
// //     fontFamily: Fonts.PoppinsSemiBold,
// //     color: '#fff',
// //   },
// //   cardsContainer: {
// //     flex: 1,
// //   },
// //   cardsContent: {
// //     padding: ScaleFont(16),
// //     gap: ScaleFont(16),
// //   },
// //   card: {
// //     backgroundColor: '#fff',
// //     borderRadius: ScaleFont(12),
// //     borderWidth: 1,
// //     borderColor: '#F2F2F8',
// //     padding: ScaleFont(16),
// //     marginBottom: ScaleFont(12),
// //   },
// //   cardHeader: {
// //     marginBottom: ScaleFont(12),
// //   },
// //   cardVisaPurpose: {
// //     fontSize: ScaleFont(18),
// //     fontFamily: Fonts.PoppinsSemiBold,
// //     color: '#00366B',
// //     marginBottom: ScaleFont(8),
// //   },
// //   cardBadgesContainer: {
// //     flexDirection: 'row',
// //     flexWrap: 'wrap',
// //     gap: ScaleFont(6),
// //   },
// //   cardPriceRow: {
// //     flexDirection: 'row',
// //     justifyContent: 'space-between',
// //     alignItems: 'center',
// //     marginBottom: ScaleFont(16),
// //     paddingBottom: ScaleFont(12),
// //     borderBottomWidth: 1,
// //     borderBottomColor: '#E5E5E5',
// //     borderStyle: 'dashed',
// //   },
// //   cardPrice: {
// //     fontSize: ScaleFont(20),
// //     fontFamily: Fonts.PoppinsSemiBold,
// //     color: '#00366B',
// //   },
// //   cardProcessingSpeed: {
// //     fontSize: ScaleFont(12),
// //     fontFamily: Fonts.PoppinsRegular,
// //     color: '#00366B',
// //   },
// //   cardAttributes: {
// //     gap: ScaleFont(12),
// //     marginBottom: ScaleFont(16),
// //   },
// //   cardAttributeRow: {
// //     flexDirection: 'row',
// //     justifyContent: 'space-between',
// //   },
// //   cardAttributeLabel: {
// //     fontSize: ScaleFont(12),
// //     fontFamily: Fonts.PoppinsRegular,
// //     color: '#00366B',
// //     flex: 1,
// //   },
// //   cardAttributeValue: {
// //     fontSize: ScaleFont(12),
// //     fontFamily: Fonts.PoppinsMedium,
// //     color: '#00366B',
// //     flex: 1,
// //     textAlign: 'right',
// //   },
// //   cardSelectButton: {
// //     backgroundColor: '#0080FF',
// //     paddingVertical: ScaleFont(12),
// //     borderRadius: ScaleFont(8),
// //     alignItems: 'center',
// //   },
// //   emptyContainer: {
// //     flex: 1,
// //     justifyContent: 'center',
// //     alignItems: 'center',
// //     padding: ScaleFont(40),
// //   },
// //   emptyText: {
// //     fontSize: ScaleFont(16),
// //     fontFamily: Fonts.PoppinsRegular,
// //     color: '#666',
// //     textAlign: 'center',
// //   },
// //   loadingContainer: {
// //     flex: 1,
// //     justifyContent: 'center',
// //     alignItems: 'center',
// //   },
// //   loadingText: {
// //     fontSize: ScaleFont(16),
// //     fontFamily: Fonts.PoppinsRegular,
// //     color: '#666',
// //   },
// //   modal: {
// //     flex: 1,
// //     backgroundColor: 'rgba(0, 0, 0, 0.5)',
// //     justifyContent: 'flex-end',
// //   },
// //   modalContent: {
// //     backgroundColor: '#fff',
// //     borderTopLeftRadius: ScaleFont(20),
// //     borderTopRightRadius: ScaleFont(20),
// //     maxHeight: '50%',
// //     paddingTop: ScaleFont(20),
// //   },
// //   modalTitle: {
// //     fontSize: ScaleFont(18),
// //     fontFamily: Fonts.PoppinsSemiBold,
// //     color: '#00366B',
// //     paddingHorizontal: ScaleFont(20),
// //     marginBottom: ScaleFont(16),
// //   },
// //   modalOption: {
// //     flexDirection: 'row',
// //     justifyContent: 'space-between',
// //     alignItems: 'center',
// //     paddingHorizontal: ScaleFont(20),
// //     paddingVertical: ScaleFont(16),
// //     borderBottomWidth: 1,
// //     borderBottomColor: '#F2F2F8',
// //   },
// //   modalOptionSelected: {
// //     backgroundColor: '#F7F9FC',
// //   },
// //   modalOptionText: {
// //     fontSize: ScaleFont(16),
// //     fontFamily: Fonts.PoppinsRegular,
// //     color: '#00366B',
// //   },
// //   modalOptionTextSelected: {
// //     fontFamily: Fonts.PoppinsSemiBold,
// //   },
// //   modalCheckIcon: {
// //     width: ScaleFont(20),
// //     height: ScaleFont(20),
// //   },
// // });



// import React, { useState } from 'react';
// import { 
//   View, 
//   Text, 
//   ScrollView, 
//   TouchableOpacity, 
//   StyleSheet,
//   Modal,
//   Pressable,
//   Image
// } from 'react-native';

// // Mock data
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

//   const filteredVisas = visaListMock.filter(visa => {
//     const purposeMatch = selectedPurpose === 'All' || visa.title === selectedPurpose;
//     const speedMatch = selectedSpeed === 'All' || visa.visaType === selectedSpeed;
//     return purposeMatch && speedMatch;
//   });

//   const renderDropdown = (label, value, onPress, infoIcon = false) => (
//     <View style={styles.dropdownContainer}>
//       <View style={styles.dropdownHeader}>
//         <Text style={styles.dropdownLabel}>{label}</Text>
//         {infoIcon && <Text style={styles.infoIcon}>ⓘ</Text>}
//       </View>
//       <TouchableOpacity style={styles.dropdown} onPress={onPress}>
//         <Text style={styles.dropdownText}>{value}</Text>
//         <Text style={styles.dropdownArrow}>▼</Text>
//       </TouchableOpacity>
//     </View>
//   );

//   const renderModal = (visible, onClose, title, options, onSelect) => (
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
//             <TouchableOpacity onPress={onClose} style={styles.closeButton}>
//               <Text style={styles.closeButtonText}>✕</Text>
//             </TouchableOpacity>
//           </View>
//           <ScrollView horizontal showsHorizontalScrollIndicator={false}>
//             {options.map((option, index) => (
//               <TouchableOpacity
//                 key={index}
//                 style={styles.modalOption}
//                 onPress={() => {
//                   onSelect(option.value);
//                   onClose();
//                 }}
//               >
//                 {option.icon && (
//                   <Image source={{ uri: option.icon }} style={styles.optionIcon} />
//                 )}
//                 <Text style={styles.modalOptionText}>{option.label}</Text>
//               </TouchableOpacity>
//             ))}
//           </ScrollView>
//         </View>
//       </Pressable>
//     </Modal>
//   );

//   return (
//     <View style={styles.container}>
//       {/* Header */}
//       <View style={styles.header}>
//         <TouchableOpacity>
//           <Text style={styles.backButton}>←</Text>
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>Compare German visa</Text>
//         <TouchableOpacity style={styles.filterButton}>
//           <Text style={styles.filterIcon}>⚏</Text>
//         </TouchableOpacity>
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

//       {/* Table */}
//       <ScrollView style={styles.tableContainer}>
//         <ScrollView horizontal showsHorizontalScrollIndicator={true}>
//           <View style={styles.table}>
//             {/* Header Row */}
//             <View style={styles.tableRow}>
//               <View style={[styles.tableCell, styles.firstColumn, styles.headerCell]}>
//                 <Text style={styles.headerText}></Text>
//               </View>
//               {filteredVisas.map((visa, index) => (
//                 <View key={index} style={[styles.tableCell, styles.headerCell]}>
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
//               <View style={[styles.tableCell, styles.firstColumn, styles.labelCell]}>
//                 <Text style={styles.labelText}>Stay duration</Text>
//               </View>
//               {filteredVisas.map((visa, index) => (
//                 <View key={index} style={styles.tableCell}>
//                   <Text style={styles.cellText}>{visa.stayDuration}</Text>
//                 </View>
//               ))}
//             </View>

//             {/* Entry Type Row */}
//             <View style={styles.tableRow}>
//               <View style={[styles.tableCell, styles.firstColumn, styles.labelCell]}>
//                 <Text style={styles.labelText}>Entry type</Text>
//               </View>
//               {filteredVisas.map((visa, index) => (
//                 <View key={index} style={styles.tableCell}>
//                   <Text style={styles.cellText}>{visa.entryType}</Text>
//                 </View>
//               ))}
//             </View>

//             {/* Validity Period Row */}
//             <View style={styles.tableRow}>
//               <View style={[styles.tableCell, styles.firstColumn, styles.labelCell]}>
//                 <Text style={styles.labelText}>Validity period</Text>
//               </View>
//               {filteredVisas.map((visa, index) => (
//                 <View key={index} style={styles.tableCell}>
//                   <Text style={styles.cellText}>{visa.validity}</Text>
//                 </View>
//               ))}
//             </View>

//             {/* Stay Window Row */}
//             <View style={styles.tableRow}>
//               <View style={[styles.tableCell, styles.firstColumn, styles.labelCell]}>
//                 <Text style={styles.labelText}>Stay window</Text>
//               </View>
//               {filteredVisas.map((visa, index) => (
//                 <View key={index} style={styles.tableCell}>
//                   <Text style={styles.cellText}>
//                     {visa.stayWindow || 'Subject to immigration approval'}
//                   </Text>
//                 </View>
//               ))}
//             </View>

//             {/* Get in Days Row */}
//             <View style={styles.tableRow}>
//               <View style={[styles.tableCell, styles.firstColumn, styles.labelCell]}>
//                 <Text style={styles.labelText}>Get in</Text>
//               </View>
//               {filteredVisas.map((visa, index) => (
//                 <View key={index} style={styles.tableCell}>
//                   <Text style={styles.cellText}>{visa.getInDays}</Text>
//                 </View>
//               ))}
//             </View>

//             {/* Total Fees Row */}
//             <View style={styles.tableRow}>
//               <View style={[styles.tableCell, styles.firstColumn, styles.labelCell]}>
//                 <Text style={styles.labelText}>Total</Text>
//               </View>
//               {filteredVisas.map((visa, index) => (
//                 <View key={index} style={styles.tableCell}>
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
//               <View style={[styles.tableCell, styles.firstColumn]}>
//                 <Text></Text>
//               </View>
//               {filteredVisas.map((visa, index) => (
//                 <View key={index} style={[styles.tableCell, styles.buttonCell]}>
//                   <TouchableOpacity style={styles.selectButton}>
//                     <Text style={styles.selectButtonText}>Select</Text>
//                   </TouchableOpacity>
//                 </View>
//               ))}
//             </View>
//           </View>
//         </ScrollView>
//       </ScrollView>

//       {/* Modals */}
//       {renderModal(
//         showPurposeModal,
//         () => setShowPurposeModal(false),
//         'Visa purpose',
//         visaPurposeMock,
//         setSelectedPurpose
//       )}
//       {renderModal(
//         showSpeedModal,
//         () => setShowSpeedModal(false),
//         'Processing speed',
//         visaProcessingSpeedMock,
//         setSelectedSpeed
//       )}
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#F5F5F5',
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
//   },
//   backButton: {
//     fontSize: 24,
//     color: '#000',
//   },
//   headerTitle: {
//     fontSize: 16,
//     fontWeight: '600',
//     color: '#000',
//   },
//   filterButton: {
//     padding: 4,
//   },
//   filterIcon: {
//     fontSize: 20,
//     color: '#007AFF',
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
//     fontSize: 12,
//     color: '#666',
//     marginRight: 4,
//   },
//   infoIcon: {
//     fontSize: 12,
//     color: '#999',
//   },
//   dropdown: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     backgroundColor: '#F8F8F8',
//     borderWidth: 1,
//     borderColor: '#E0E0E0',
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//   },
//   dropdownText: {
//     fontSize: 14,
//     color: '#000',
//   },
//   dropdownArrow: {
//     fontSize: 10,
//     color: '#666',
//   },
//   tableContainer: {
//     flex: 1,
//     backgroundColor: '#FFFFFF',
//   },
//   table: {
//     paddingBottom: 20,
//   },
//   tableRow: {
//     flexDirection: 'row',
//     borderBottomWidth: 1,
//     borderBottomColor: '#E8E8E8',
//   },
//   tableCell: {
//     width: 140,
//     padding: 16,
//     justifyContent: 'center',
//   },
//   firstColumn: {
//     width: 120,
//     backgroundColor: '#FAFAFA',
//   },
//   headerCell: {
//     paddingVertical: 20,
//   },
//   labelCell: {
//     justifyContent: 'center',
//   },
//   buttonCell: {
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   visaHeader: {
//     alignItems: 'center',
//   },
//   visaTitle: {
//     fontSize: 16,
//     fontWeight: '600',
//     color: '#000',
//     marginBottom: 8,
//   },
//   tagContainer: {
//     backgroundColor: '#E3F2FD',
//     paddingHorizontal: 8,
//     paddingVertical: 4,
//     borderRadius: 12,
//   },
//   tagText: {
//     fontSize: 11,
//     color: '#007AFF',
//   },
//   headerText: {
//     fontSize: 14,
//     fontWeight: '600',
//     color: '#000',
//   },
//   labelText: {
//     fontSize: 12,
//     color: '#666',
//   },
//   cellText: {
//     fontSize: 13,
//     color: '#000',
//     textAlign: 'center',
//   },
//   priceText: {
//     fontSize: 18,
//     fontWeight: '700',
//     color: '#007AFF',
//     textAlign: 'center',
//     marginBottom: 4,
//   },
//   feeLabelContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   feeIcon: {
//     width: 14,
//     height: 14,
//     marginRight: 4,
//   },
//   feeLabel: {
//     fontSize: 12,
//     color: '#666',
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
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: 'rgba(0, 0, 0, 0.5)',
//     justifyContent: 'flex-end',
//   },
//   modalContent: {
//     backgroundColor: '#FFFFFF',
//     borderTopLeftRadius: 20,
//     borderTopRightRadius: 20,
//     padding: 20,
//     maxHeight: '50%',
//   },
//   modalHeader: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     marginBottom: 20,
//   },
//   modalTitle: {
//     fontSize: 18,
//     fontWeight: '600',
//     color: '#000',
//   },
//   closeButton: {
//     padding: 4,
//   },
//   closeButtonText: {
//     fontSize: 24,
//     color: '#666',
//   },
//   modalOption: {
//     paddingHorizontal: 20,
//     paddingVertical: 12,
//     borderRadius: 20,
//     backgroundColor: '#F0F0F0',
//     marginRight: 12,
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   optionIcon: {
//     width: 16,
//     height: 16,
//     marginRight: 6,
//   },
//   modalOptionText: {
//     fontSize: 14,
//     color: '#000',
//   },
// });

// export default CompareVisaScreen;

import React, { useState } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  StyleSheet,
  Modal,
  Pressable,
  Image
} from 'react-native';

// Mock data
const expressVisaIcon = "https://cdn-icons-png.flaticon.com/512/3388/3388651.png";

const visaListMock = [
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
    visaType: 'Standard visa',
    icon: null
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
    visaType: 'Express visa',
    icon: expressVisaIcon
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
    visaType: 'Standard visa',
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
    visaType: 'Express visa',
    icon: expressVisaIcon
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
    visaType: 'Standard visa',
    icon: null
  },
];

const visaProcessingSpeedMock = [
  { label: 'All', value: 'All', icon: null },
  { label: 'Standard Visa', value: 'Standard visa', icon: null },
  { label: 'Express Visa', value: 'Express visa', icon: expressVisaIcon },
  { label: "Premium visa", value: "Premium visa", icon: null },
  { label: "VIP visa", value: "VIP visa", icon: null },
];

const visaPurposeMock = [
  { label: 'All', value: 'All' },
  { label: 'Tourist', value: 'Tourist' },
  { label: 'Business', value: 'Business' },
  { label: 'Transit', value: 'Transit' },
];

const CompareVisaScreen = () => {
  const [selectedPurpose, setSelectedPurpose] = useState('All');
  const [selectedSpeed, setSelectedSpeed] = useState('All');
  const [showPurposeModal, setShowPurposeModal] = useState(false);
  const [showSpeedModal, setShowSpeedModal] = useState(false);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'table'

  const filteredVisas = visaListMock.filter(visa => {
    const purposeMatch = selectedPurpose === 'All' || visa.title === selectedPurpose;
    const speedMatch = selectedSpeed === 'All' || visa.visaType === selectedSpeed;
    return purposeMatch && speedMatch;
  });

  const renderDropdown = (label, value, onPress, infoIcon = false) => (
    <View style={styles.dropdownContainer}>
      <View style={styles.dropdownHeader}>
        <Text style={styles.dropdownLabel}>{label}</Text>
        {infoIcon && <Text style={styles.infoIcon}>ⓘ</Text>}
      </View>
      <TouchableOpacity style={styles.dropdown} onPress={onPress}>
        <Text style={styles.dropdownText}>{value}</Text>
        <Text style={styles.dropdownArrow}>▼</Text>
      </TouchableOpacity>
    </View>
  );

  const renderModal = (visible, onClose, title, options, onSelect) => (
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
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {options.map((option, index) => (
              <TouchableOpacity
                key={index}
                style={styles.modalOption}
                onPress={() => {
                  onSelect(option.value);
                  onClose();
                }}
              >
                {option.icon && (
                  <Image source={{ uri: option.icon }} style={styles.optionIcon} />
                )}
                <Text style={styles.modalOptionText}>{option.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </Pressable>
    </Modal>
  );

  const renderListView = () => (
    <ScrollView style={styles.listContainer}>
      {filteredVisas.map((visa, index) => (
        <View key={index} style={styles.card}>
          {/* Header */}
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
                  <Image source={{ uri: visa.icon }} style={styles.cardFeeIcon} />
                )}
                <Text style={styles.cardFeeLabelText}>{visa.feeLabel}</Text>
              </View>
            </View>
          </View>

          {/* Details Grid */}
          <View style={styles.detailsGrid}>
            <View style={styles.detailRow}>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Stay duration</Text>
                <Text style={styles.detailValue}>{visa.stayDuration}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Entry type</Text>
                <Text style={styles.detailValue}>{visa.entryType}</Text>
              </View>
            </View>

            <View style={styles.detailRow}>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Validity period</Text>
                <Text style={styles.detailValue}>{visa.validity}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Stay window</Text>
                <Text style={styles.detailValue}>
                  {visa.stayWindow || 'Subject to immigration approval'}
                </Text>
              </View>
            </View>

            <View style={styles.detailRowFull}>
              <Text style={styles.detailLabel}>Get in</Text>
              <Text style={styles.detailValue}>{visa.getInDays}</Text>
            </View>
          </View>

          {/* Select Button */}
          <TouchableOpacity style={styles.cardSelectButton}>
            <Text style={styles.cardSelectButtonText}>Select</Text>
          </TouchableOpacity>
        </View>
      ))}
    </ScrollView>
  );

  const renderTableView = () => (
    <ScrollView style={styles.tableContainer}>
      <ScrollView horizontal showsHorizontalScrollIndicator={true}>
        <View style={styles.table}>
          {/* Header Row */}
          <View style={styles.tableRow}>
            <View style={[styles.tableCell, styles.firstColumn, styles.headerCell]}>
              <Text style={styles.headerText}></Text>
            </View>
            {filteredVisas.map((visa, index) => (
              <View key={index} style={[styles.tableCell, styles.headerCell]}>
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
            <View style={[styles.tableCell, styles.firstColumn, styles.labelCell]}>
              <Text style={styles.labelText}>Stay duration</Text>
            </View>
            {filteredVisas.map((visa, index) => (
              <View key={index} style={styles.tableCell}>
                <Text style={styles.cellText}>{visa.stayDuration}</Text>
              </View>
            ))}
          </View>

          {/* Entry Type Row */}
          <View style={styles.tableRow}>
            <View style={[styles.tableCell, styles.firstColumn, styles.labelCell]}>
              <Text style={styles.labelText}>Entry type</Text>
            </View>
            {filteredVisas.map((visa, index) => (
              <View key={index} style={styles.tableCell}>
                <Text style={styles.cellText}>{visa.entryType}</Text>
              </View>
            ))}
          </View>

          {/* Validity Period Row */}
          <View style={styles.tableRow}>
            <View style={[styles.tableCell, styles.firstColumn, styles.labelCell]}>
              <Text style={styles.labelText}>Validity period</Text>
            </View>
            {filteredVisas.map((visa, index) => (
              <View key={index} style={styles.tableCell}>
                <Text style={styles.cellText}>{visa.validity}</Text>
              </View>
            ))}
          </View>

          {/* Stay Window Row */}
          <View style={styles.tableRow}>
            <View style={[styles.tableCell, styles.firstColumn, styles.labelCell]}>
              <Text style={styles.labelText}>Stay window</Text>
            </View>
            {filteredVisas.map((visa, index) => (
              <View key={index} style={styles.tableCell}>
                <Text style={styles.cellText}>
                  {visa.stayWindow || 'Subject to immigration approval'}
                </Text>
              </View>
            ))}
          </View>

          {/* Get in Days Row */}
          <View style={styles.tableRow}>
            <View style={[styles.tableCell, styles.firstColumn, styles.labelCell]}>
              <Text style={styles.labelText}>Get in</Text>
            </View>
            {filteredVisas.map((visa, index) => (
              <View key={index} style={styles.tableCell}>
                <Text style={styles.cellText}>{visa.getInDays}</Text>
              </View>
            ))}
          </View>

          {/* Total Fees Row */}
          <View style={styles.tableRow}>
            <View style={[styles.tableCell, styles.firstColumn, styles.labelCell]}>
              <Text style={styles.labelText}>Total</Text>
            </View>
            {filteredVisas.map((visa, index) => (
              <View key={index} style={styles.tableCell}>
                <Text style={styles.priceText}>{visa.totalFees}</Text>
                <View style={styles.feeLabelContainer}>
                  {visa.icon && (
                    <Image source={{ uri: visa.icon }} style={styles.feeIcon} />
                  )}
                  <Text style={styles.feeLabel}>{visa.feeLabel}</Text>
                </View>
              </View>
            ))}
          </View>

          {/* Select Button Row */}
          <View style={styles.tableRow}>
            <View style={[styles.tableCell, styles.firstColumn]}>
              <Text></Text>
            </View>
            {filteredVisas.map((visa, index) => (
              <View key={index} style={[styles.tableCell, styles.buttonCell]}>
                <TouchableOpacity style={styles.selectButton}>
                  <Text style={styles.selectButtonText}>Select</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </ScrollView>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity>
          <Text style={styles.backButton}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Compare German visa</Text>
        <TouchableOpacity 
          style={styles.viewToggleButton}
          onPress={() => setViewMode(viewMode === 'list' ? 'table' : 'list')}
        >
          <Text style={styles.viewToggleIcon}>
            {viewMode === 'list' ? '⚏' : '☰'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Filters */}
      <View style={styles.filtersContainer}>
        <View style={styles.filterRow}>
          {renderDropdown(
            'Visa purpose',
            selectedPurpose,
            () => setShowPurposeModal(true),
            true
          )}
          {renderDropdown(
            'Processing speed',
            selectedSpeed,
            () => setShowSpeedModal(true),
            true
          )}
        </View>
      </View>

      {/* Content - List or Table View */}
      {viewMode === 'list' ? renderListView() : renderTableView()}

      {/* Modals */}
      {renderModal(
        showPurposeModal,
        () => setShowPurposeModal(false),
        'Visa purpose',
        visaPurposeMock,
        setSelectedPurpose
      )}
      {renderModal(
        showSpeedModal,
        () => setShowSpeedModal(false),
        'Processing speed',
        visaProcessingSpeedMock,
        setSelectedSpeed
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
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
  },
  backButton: {
    fontSize: 24,
    color: '#000',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  viewToggleButton: {
    padding: 4,
  },
  viewToggleIcon: {
    fontSize: 20,
    color: '#007AFF',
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
    fontSize: 12,
    color: '#666',
    marginRight: 4,
  },
  infoIcon: {
    fontSize: 12,
    color: '#999',
  },
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8F8F8',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  dropdownText: {
    fontSize: 14,
    color: '#000',
  },
  dropdownArrow: {
    fontSize: 10,
    color: '#666',
  },
  
  // List View Styles
  listContainer: {
    flex: 1,
    padding: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginBottom: 6,
  },
  cardTag: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  cardTagText: {
    fontSize: 11,
    color: '#007AFF',
    fontWeight: '500',
  },
  priceContainer: {
    alignItems: 'flex-end',
  },
  cardPrice: {
    fontSize: 22,
    fontWeight: '700',
    color: '#007AFF',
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
    fontSize: 12,
    color: '#666',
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
    fontSize: 11,
    color: '#999',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 13,
    color: '#000',
    fontWeight: '500',
  },
  cardSelectButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cardSelectButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },

  // Table View Styles
  tableContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  table: {
    paddingBottom: 20,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#E8E8E8',
  },
  tableCell: {
    width: 140,
    padding: 16,
    justifyContent: 'center',
  },
  firstColumn: {
    width: 120,
    backgroundColor: '#FAFAFA',
  },
  headerCell: {
    paddingVertical: 20,
  },
  labelCell: {
    justifyContent: 'center',
  },
  buttonCell: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  visaHeader: {
    alignItems: 'center',
  },
  visaTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 8,
  },
  tagContainer: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tagText: {
    fontSize: 11,
    color: '#007AFF',
  },
  headerText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
  labelText: {
    fontSize: 12,
    color: '#666',
  },
  cellText: {
    fontSize: 13,
    color: '#000',
    textAlign: 'center',
  },
  priceText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#007AFF',
    textAlign: 'center',
    marginBottom: 4,
  },
  feeLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  feeIcon: {
    width: 14,
    height: 14,
    marginRight: 4,
  },
  feeLabel: {
    fontSize: 12,
    color: '#666',
  },
  selectButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 32,
    paddingVertical: 10,
    borderRadius: 8,
  },
  selectButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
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
    padding: 20,
    maxHeight: '50%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  closeButton: {
    padding: 4,
  },
  closeButtonText: {
    fontSize: 24,
    color: '#666',
  },
  modalOption: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
    marginRight: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionIcon: {
    width: 16,
    height: 16,
    marginRight: 6,
  },
  modalOptionText: {
    fontSize: 14,
    color: '#000',
  },
});

export default CompareVisaScreen;