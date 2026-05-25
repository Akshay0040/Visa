// import React, { useState, useRef, useEffect } from 'react';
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
//   Platform,
//   NativeSyntheticEvent,
//   NativeScrollEvent,
//   ImageSourcePropType
// } from 'react-native';
// import Icon from 'react-native-vector-icons/MaterialIcons';
// import { useNavigation, useRoute } from '@react-navigation/native';
// import { useTranslation } from 'react-i18next';
// import { NativeStackNavigationProp } from '@react-navigation/native-stack';
// import { RootStackParamList } from '../navigations/AppNavigator';
// import { Fonts } from '../common/Fonts';
// import { ScaleFont } from '../common/ScaleFonts';
// import ApiService, { ENTITY_ID } from '../services/ApiService';
// import CompareVisaSkeleton from '../components/skeletons/CompareVisaSkeleton';


// // Types
// interface VisaItem {
//   skuId: string;
//   title: string;
//   tag: string[];
//   stayDuration: string;
//   entryType: string;
//   validity: string;
//   stayWindow: string;
//   getInDays: string;
//   totalCost: number;
//   currency: string;
//   processing: string;
//   processingCode: string;
//   purpose: string;
//   purposeCode: string;
//   icon: ImageSourcePropType | null;
// }

// interface FilterOption {
//   label: string;
//   value: string;
//   icon: ImageSourcePropType | null;
// }

// interface ApiResponse {
//   context: {
//     statusCode: number;
//     message: string;
//   };
//   response: VisaItem[];
//   error: any;
// }

// interface FiltersResponse {
//   context: {
//     statusCode: number;
//     message: string;
//   };
//   response: {
//     purposes: Array<{ code: string; displayName: string }>;
//     processingSpeeds: Array<{ code: string; displayName: string; icon?: string }>;
//   };
//   error: any;
// }

// const CompareVisaScreen = () => {
//   const isRTL = I18nManager.isRTL;
//   const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
//   const route = useRoute();
//   const { t } = useTranslation();

//   const { entityId, isoCode, purposeCode } = (route.params as { entityId: string; isoCode: string; purposeCode?: string }) || {
//     entityId: ENTITY_ID,
//     isoCode: 'DE'
//   };

//   const allLabel = isRTL ? 'الكل' : 'All';

//   // Clean purposeCode by removing "visa" suffix if present
//   const cleanedPurposeCode = purposeCode ? purposeCode.replace(/\s+visa$/i, '').trim() : undefined;

//   const [loading, setLoading] = useState(true);
//   const [visaList, setVisaList] = useState<VisaItem[]>([]);
//   const [purposeOptions, setPurposeOptions] = useState<FilterOption[]>([]);
//   const [speedOptions, setSpeedOptions] = useState<FilterOption[]>([]);
//   const [selectedPurpose, setSelectedPurpose] = useState<string>(cleanedPurposeCode || 'All');
//   const [selectedSpeed, setSelectedSpeed] = useState<string>('All');
//   const [selectedPurposeLabel, setSelectedPurposeLabel] = useState<string>(allLabel);
//   const [selectedSpeedLabel, setSelectedSpeedLabel] = useState<string>(allLabel);
//   const [processingCounts, setProcessingCounts] = useState<Record<string, number>>({});
//   const [showPurposeModal, setShowPurposeModal] = useState(false);
//   const [showSpeedModal, setShowSpeedModal] = useState(false);
//   const [viewMode, setViewMode] = useState('table');

//   const scrollViewRef = useRef<ScrollView | null>(null);
//   const fixedColumnRef = useRef<ScrollView | null>(null);
//   const scrollingMainRef = useRef(false);
//   const scrollingFixedRef = useRef(false);

//   // Fetch visa comparison data and filters
//   useEffect(() => {
//     let isMounted = true;

//     const fetchData = async () => {
//       try {
//         setLoading(true);

//         // Fetch filters first
//         const filtersEndpoint = `v1/visa/sku/comparison/filters?entityId=${ENTITY_ID}&isoCode=${isoCode}`;
//         const filtersResponse = await ApiService.request<FiltersResponse>(
//           filtersEndpoint,
//           {},
//           'GET'
//         );

//         if (isMounted && filtersResponse?.context?.statusCode === 200) {
//           const allOptionPurpose: FilterOption = { label: allLabel, value: 'All', icon: null };
//           const allOptionSpeed: FilterOption = { label: allLabel, value: 'All', icon: null };

//           const purposeOpts: FilterOption[] = [
//             allOptionPurpose,
//             ...(filtersResponse.response?.purposes?.map(p => ({
//               label: (p.displayName || p.code).replace(/\s+visa$/i, ''),
//               value: p.code,
//               icon: null
//             })) || [])
//           ];

//           const speedOpts: FilterOption[] = [
//             allOptionSpeed,
//             ...(filtersResponse.response?.processingSpeeds?.map(p => ({
//               label: p.displayName || p.code,
//               value: p.code,
//               icon: null
//             })) || [])
//           ];

//           setPurposeOptions(purposeOpts);
//           setSpeedOptions(speedOpts);

//           // Try to match selectedPurpose with filter options (by code or cleaned label)
//           const matchedPurpose = purposeOpts.find(opt => 
//             opt.value === selectedPurpose || 
//             opt.value.toUpperCase() === selectedPurpose.toUpperCase() ||
//             opt.label.replace(/\s+visa$/i, '').trim().toUpperCase() === selectedPurpose.toUpperCase()
//           );
          
//           if (matchedPurpose) {
//             // Update selectedPurpose to use the exact code value from options
//             setSelectedPurpose(matchedPurpose.value);
//             setSelectedPurposeLabel(matchedPurpose.label);
//           } else if (selectedPurpose !== 'All' && selectedPurpose !== (isRTL ? 'الكل' : 'All')) {
//             // If selectedPurpose doesn't match any option, try to find by cleaned purposeCode
//             if (cleanedPurposeCode) {
//               const matchedByCleaned = purposeOpts.find(opt => 
//                 opt.value.toUpperCase() === cleanedPurposeCode.toUpperCase() ||
//                 opt.label.replace(/\s+visa$/i, '').trim().toUpperCase() === cleanedPurposeCode.toUpperCase()
//               );
//               if (matchedByCleaned) {
//                 setSelectedPurpose(matchedByCleaned.value);
//                 setSelectedPurposeLabel(matchedByCleaned.label);
//               } else {
//                 // If still no match, reset to 'All'
//                 setSelectedPurpose('All');
//                 setSelectedPurposeLabel(allLabel);
//               }
//             } else {
//               // If selectedPurpose doesn't match any option, reset to 'All'
//               setSelectedPurpose('All');
//               setSelectedPurposeLabel(allLabel);
//             }
//           }

//           const matchedSpeed = speedOpts.find(opt => opt.value === selectedSpeed);
//           if (matchedSpeed) {
//             setSelectedSpeedLabel(matchedSpeed.label);
//           }
//         }

//         // Fetch visa comparison data
//         // Use selectedPurpose for API call (it's already matched to the correct code value)
//         const purposeParam = selectedPurpose === 'All' || (isRTL && selectedPurpose === 'الكل') ? 'All' : selectedPurpose;
//         const processingParam = selectedSpeed === 'All' || (isRTL && selectedSpeed === 'الكل') ? 'All' : selectedSpeed;
//         const comparisonEndpoint = `v1/visa/sku/comparison?entityId=${ENTITY_ID}&isoCode=${isoCode}&purposeCode=${purposeParam}&processing=${processingParam}`;
        
//         console.log('##CompareVisaScreen API Call:', {
//           purposeParam,
//           processingParam,
//           originalPurposeCode: purposeCode,
//           cleanedPurposeCode,
//           selectedPurpose
//         });
//         const comparisonResponse = await ApiService.request<ApiResponse>(
//           comparisonEndpoint,
//           {},
//           'GET'
//         );
//         console.log("###FilterValues", comparisonResponse)

//         if (isMounted && comparisonResponse?.context?.statusCode === 200) {
//           const mappedVisas: VisaItem[] = (comparisonResponse.response || []).map((item: any) => {
             
//             return ({
//               skuId: item.skuId || '',
//               title: (item.purpose || '').replace(/\s+visa$/i, ''),
//               tag: Array.isArray(item.tag) ? item.tag : (item.tag ? [item.tag] : []),
//               stayDuration: item.stayDuration || '',
//               entryType: item.entryType,
//               validity: item.validity || '',
//               stayWindow: item.stayWindow || '',
//               getInDays: item.getInDays || '',
//               totalCost: item.totalCost || 0,
//               currency: item.currency || '₹',
//               processing:item.processing,
//               processingCode: item.processingCode || '',
//               purpose: item.purpose || '',
//               purposeCode: item.purposeCode || '',
//               icon: item.processingCode === 'EXPRS' ? require('../assets/express_iocn.png') : null
//             });
//           });

//           setVisaList(mappedVisas);
//           console.log("###FilterValuesmappedVisas", mappedVisas)

//           const processingCountMap: Record<string, number> = {};

//           mappedVisas.forEach((visa) => {
//             const processingKey = visa.processingCode || visa.processing || 'UNKNOWN';
//             processingCountMap[processingKey] = (processingCountMap[processingKey] || 0) + 1;
//           });

//           setProcessingCounts(processingCountMap);
//         }
//       } catch (error) {
//         console.error('Error fetching visa comparison data:', error);
//       } finally {
//         if (isMounted) {
//           setLoading(false);
//         }
//       }
//     };

//     fetchData();

//     return () => {
//       isMounted = false;
//     };
//   }, [entityId, isoCode, isRTL, selectedPurpose, selectedSpeed]);

//   // Always show filters; API already filters the data, so we use visaList directly
//   const filteredVisas = visaList;

//   const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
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

//   const handleFixedScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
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

//   const renderDropdown = (label: string, value: string, onPress: () => void) => (
//     <View style={styles.dropdownContainer}>
//       <View style={styles.dropdownHeader}>
//         <Text style={styles.dropdownLabel}>{label}</Text>
//         <Text style={styles.infoIcon}>ⓘ</Text>
//       </View>
//       <TouchableOpacity style={styles.dropdown} onPress={onPress}>
//         <Text style={styles.dropdownText}>{value}</Text>
//         <Image
//           source={
//             require('../assets/downArrow.png')
//           }
//           style={styles.downArrow}
//           resizeMode="contain"
//         />
//       </TouchableOpacity>
//     </View>
//   );

//   const handlePurposeSelect = (value: string) => {
//     setSelectedPurpose(value);
//     const matched = purposeOptions.find(opt => opt.value === value);
//     if (matched) {
//       setSelectedPurposeLabel(matched.label);
//     }
//   };

//   const handleSpeedSelect = (value: string) => {
//     setSelectedSpeed(value);
//     const matched = speedOptions.find(opt => opt.value === value);
//     if (matched) {
//       setSelectedSpeedLabel(matched.label);
//     }
//   };

//   useEffect(() => {
//     if (selectedSpeed !== 'All') {
//       const count = processingCounts[selectedSpeed] || 0;
//       if (count < 2) {
//         setSelectedSpeed('All');
//         setSelectedSpeedLabel(allLabel);
//       }
//     }
//   }, [processingCounts, selectedSpeed, allLabel]);

//   const renderModal = (
//     visible: boolean,
//     onClose: () => void,
//     title: string,
//     options: FilterOption[],
//     onSelect: (value: string) => void,
//     selectedValue: string,
//     countMap?: Record<string, number>
//   ) => (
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
//               const optionCount = option.value === 'All'
//                 ? visaList.length
//                 : countMap
//                   ? countMap[option.value] || 0
//                   : visaList.length;
//               const isDisabled = option.value !== 'All' && !!countMap && optionCount < 2;
//               const isSelected = selectedValue === option.value;
//               return (
//                 <TouchableOpacity
//                   key={index}
//                   style={[
//                     styles.modalOption,
//                     isSelected && styles.modalOptionSelected,
//                     isDisabled && styles.modalOptionDisabled
//                   ]}
//                   disabled={isDisabled}
//                   onPress={() => {
//                     if (isDisabled) {
//                       return;
//                     }
//                     onSelect(option.value);
//                     onClose();
//                   }}
//                 >
//                   {/* {option.icon && (
//                     <Image source={{ uri: option.icon }} style={styles.optionIcon} />
//                   )} */}
//                   <Text style={[
//                     styles.modalOptionText,
//                     isSelected && styles.modalOptionTextSelected,
//                     isDisabled && styles.modalOptionTextDisabled
//                   ]}>
//                     {option.label}
//                   </Text>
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
//         <View key={visa.skuId || index} style={styles.card}>
//           <View style={styles.cardHeader}>
//             <View>
//               <Text style={styles.cardTitle}>{visa.title}</Text>
//               {/* {visa.tag && visa.tag.length > 0 && (
//                 <View style={styles.cardTag}>
//                   <Text style={styles.cardTagText}>{visa.tag[0]}</Text>
//                 </View>
//               )} */}
//               {visa.tag && visa.tag.length > 0 && (
//                 <>
//                   {console.log("Visa Tag:", visa.tag[0])}
//                   <View style={styles.cardTag}>
//                     <Text style={styles.cardTagText}>{visa.tag[0]}</Text>
//                   </View>
//                 </>
//               )}

//             </View>
//             <View style={styles.priceContainer}>
//               <Text style={styles.cardPrice}>{visa.currency}{visa.totalCost.toLocaleString()}</Text>
//               <View style={styles.cardFeeLabel}>
//                 {visa.icon && (
//                   <Image source={visa.icon} style={styles.cardFeeIcon} />
//                 )}
//                 <Text style={styles.cardFeeLabelText}>{visa.processing}</Text>
//               </View>
//             </View>
//           </View>

//           {/* Vertical dashed separator under header */}
//           <View style={styles.cardVerticalDash} />

//           <View style={styles.detailsGrid}>
//             <View style={styles.detailRow}>
//               <View style={styles.detailItem}>
//                 <Text style={styles.detailLabel}>{t('stay_duration')}</Text>
//                 <Text style={styles.detailValue}>{visa.stayDuration}</Text>
//               </View>
//               <View style={styles.detailItem}>
//                 <Text style={styles.detailLabel}>{t('entry_type')}</Text>
//                 <Text style={styles.detailValue}>{visa.entryType}</Text>
//               </View>
//             </View>

//             <View style={styles.detailRow}>
//               <View style={styles.detailItem}>
//                 <Text style={styles.detailLabel}>{t('validity_period')}</Text>
//                 <Text style={styles.detailValue}>{visa.validity}</Text>
//               </View>
//               <View style={styles.detailItem}>
//                  <Text style={styles.detailLabel}>{t('get_in')}</Text>
//               <Text style={styles.detailValue}>{visa.getInDays}</Text>
             
//               </View>
//             </View>

//             <View style={styles.detailRowFull}>
//                 <Text style={styles.detailLabel}>{t('stay_window')}</Text>
//                 <Text style={styles.detailValue}>
//                   {visa.stayWindow || t('subject_to_immigration_approval')}
//                 </Text>
//             </View>
//           </View>

//           <TouchableOpacity style={styles.cardSelectButton} onPress={() => navigation.goBack()}>
//             <Text style={styles.cardSelectButtonText}>{t('select')}</Text>
//           </TouchableOpacity>
//         </View>
//       ))}
//     </ScrollView>
//   );

//   const renderTableView = () => {
//     const ROW_HEIGHT = 90;
//     const rowLabels = [
//       '',
//       t('stay_duration'),
//       t('entry_type'),
//       t('validity_period'),
//       t('stay_window'),
//       t('get_in'),
//       t('total'),
//       '',
//     ];

//     return (
//       <View style={styles.tableWrapper}>
//         {/* Fixed First Column (labels) */}
//         <View style={styles.fixedColumnContainer}>
//           {/* Sticky top-left cell (does not scroll vertically) */}
//           <View
//             style={[
//               styles.fixedCell,
//               { height: ROW_HEIGHT },
//               styles.firstRowCell
//             ]}
//           >
//             <Text style={styles.labelText}>{rowLabels[0]}</Text>
//           </View>

//           {/* Scrollable label column for body rows */}
//           <ScrollView
//             ref={fixedColumnRef}
//             onScroll={handleFixedScroll}
//             scrollEventThrottle={16}
//             showsVerticalScrollIndicator={false}
//             style={styles.fixedColumnScroll}
//           >
//             <View style={styles.fixedColumn}>
//               {rowLabels.slice(1).map((label, idx) => {
//                 const isLast = idx === rowLabels.slice(1).length - 1;
//                 return (
//                   <View
//                     key={idx + 1}
//                     style={[
//                       styles.fixedCell,
//                       { height: ROW_HEIGHT },
//                       isLast && styles.lastRowFixed
//                     ]}
//                   >
//                     <Text style={styles.labelText}>{label}</Text>
//                   </View>
//                 );
//               })}
//             </View>
//           </ScrollView>
//         </View>

//         {/* Scrollable Content */}
//         <ScrollView
//           style={styles.scrollableContainer}
//           horizontal
//           showsHorizontalScrollIndicator={true}
//         >
//           <View>
//             {/* Sticky header row (does not scroll vertically) */}
//             <View style={styles.tableRow}>
//               {filteredVisas.map((visa, index) => (
//                 <View
//                   key={visa.skuId || index}
//                   style={[
//                     styles.tableCell,
//                     { height: ROW_HEIGHT },
//                     styles.headerCellData,
//                     index === filteredVisas.length - 1 && styles.lastCellTopRight
//                   ]}
//                 >
//                   <View style={styles.visaHeader}>
//                     <Text style={styles.visaTitle}>{visa.title}</Text>
//                     {visa.tag && visa.tag.length > 0 && (
//                       <>
//                         {console.log("Visa Tag:", visa.tag)}
//                         <View style={styles.tagContainer}>
//                           <Text style={styles.tagText}>{visa.tag[0]}</Text>
//                         </View>
//                       </>
//                     )}
//                   </View>
//                 </View>
//               ))}
//             </View>

//             {/* Scrollable body rows */}
//             <ScrollView
//               ref={scrollViewRef}
//               onScroll={handleScroll}
//               scrollEventThrottle={16}
//               showsVerticalScrollIndicator={false}
//             >
//               <View style={styles.scrollableTable}>
//                 {/* Stay Duration Row */}
//                 <View style={styles.tableRow}>
//                   {filteredVisas.map((visa, index) => (
//                     <View
//                       key={visa.skuId || index}
//                       style={[
//                         styles.tableCell,
//                         { height: ROW_HEIGHT },
//                         index === filteredVisas.length - 1 && styles.lastCell
//                       ]}
//                     >
//                       <Text style={styles.cellText}>{visa.stayDuration}</Text>
//                     </View>
//                   ))}
//                 </View>

//                 {/* Entry Type Row */}
//                 <View style={styles.tableRow}>
//                   {filteredVisas.map((visa, index) => (
//                     <View
//                       key={visa.skuId || index}
//                       style={[
//                         styles.tableCell,
//                         { height: ROW_HEIGHT },
//                         index === filteredVisas.length - 1 && styles.lastCell
//                       ]}
//                     >
//                       <Text style={styles.cellText}>{visa.entryType}</Text>
//                     </View>
//                   ))}
//                 </View>

//                 {/* Validity Period Row */}
//                 <View style={styles.tableRow}>
//                   {filteredVisas.map((visa, index) => (
//                     <View
//                       key={visa.skuId || index}
//                       style={[
//                         styles.tableCell,
//                         { height: ROW_HEIGHT },
//                         index === filteredVisas.length - 1 && styles.lastCell
//                       ]}
//                     >
//                       <Text style={styles.cellText}>{visa.validity}</Text>
//                     </View>
//                   ))}
//                 </View>

//                 {/* Stay Window Row */}
//                 <View style={styles.tableRow}>
//                   {filteredVisas.map((visa, index) => (
//                     <View
//                       key={visa.skuId || index}
//                       style={[
//                         styles.tableCell,
//                         { height: ROW_HEIGHT },
//                         index === filteredVisas.length - 1 && styles.lastCell
//                       ]}
//                     >
//                       <Text style={styles.cellText}>
//                         {visa.stayWindow || t('subject_to_immigration_approval')}
//                       </Text>
//                     </View>
//                   ))}
//                 </View>

//                 {/* Get in Days Row */}
//                 <View style={styles.tableRow}>
//                   {filteredVisas.map((visa, index) => (
//                     <View
//                       key={visa.skuId || index}
//                       style={[
//                         styles.tableCell,
//                         { height: ROW_HEIGHT },
//                         index === filteredVisas.length - 1 && styles.lastCell
//                       ]}
//                     >
//                       <Text style={styles.cellText}>{visa.getInDays}</Text>
//                     </View>
//                   ))}
//                 </View>

//                 {/* Total Fees Row */}
//                 <View style={styles.tableRow}>
//                   {filteredVisas.map((visa, index) => (
//                     <View
//                       key={visa.skuId || index}
//                       style={[
//                         styles.tableCell,
//                         { height: ROW_HEIGHT },
//                         index === filteredVisas.length - 1 && styles.lastCell
//                       ]}
//                     >
//                       <Text style={styles.priceText}>{visa.currency}{visa.totalCost.toLocaleString()}</Text>
//                       <View style={styles.feeLabelContainer}>
//                         <Text style={styles.feeLabel}>{visa.processing}</Text>
//                         {visa.icon && (
//                           <Image source={visa.icon} style={styles.cardFeeIcon} />
//                         )}
//                       </View>
//                     </View>
//                   ))}
//                 </View>

//                 {/* Select Button Row */}
//                 <View style={styles.tableRow}>
//                   {filteredVisas.map((visa, index) => (
//                     <View
//                       key={visa.skuId || index}
//                       style={[
//                         styles.tableCell,
//                         styles.buttonCell,
//                         { height: ROW_HEIGHT },
//                         index === filteredVisas.length - 1 && [styles.lastCell, styles.lastCellBottomRight]
//                       ]}
//                     >
//                       <TouchableOpacity style={styles.tableSelectButton} onPress={() => navigation.goBack()}>
//                         <Text style={styles.tableSelectButtonText}>{t('select')}</Text>
//                       </TouchableOpacity>
//                     </View>
//                   ))}
//                 </View>
//               </View>
//             </ScrollView>
//           </View>
//         </ScrollView>
//       </View>
//     );
//   };

//   if (loading) {
//     return <CompareVisaSkeleton />;
//   }

//   return (
//     <View style={styles.container}>
//       {/* Header */}
//       <View style={styles.header}>
//         <TouchableOpacity
//           onPress={() => navigation.goBack()}
//           style={styles.iconButton}>
//           <Image
//             source={require('../assets/back_arrow_black.png')}
//             style={[styles.icon, I18nManager.isRTL && { transform: [{ scaleX: -1 }] }]}
//           />
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>{t('compare_german_visa')}</Text>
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
//             <Image
//               source={
//                 viewMode === 'list'
//                   ? require('../assets/listview_white.png')
//                   : require('../assets/listview_icon.png')
//               }
//               style={styles.viewToggleIcon}
//               resizeMode="contain"
//             />
//           </TouchableOpacity>
//         </View>
//       </View>

//       <View style={styles.filtersContainer}>
//         <View style={styles.filterRow}>
//           {renderDropdown(
//             t('visa_purpose'),
//             selectedPurposeLabel,
//             () => setShowPurposeModal(true)
//           )}
//           {renderDropdown(
//             t('processing_speed'),
//             selectedSpeedLabel,
//             () => setShowSpeedModal(true)
//           )}
//         </View>
//       </View>

//       {/* Content */}
//       {filteredVisas.length > 0 ? (
//         viewMode === 'list' ? renderListView() : renderTableView()
//       ) : (
//         <View style={styles.emptyContainer}>
//           <Text style={styles.emptyText}>{t('no_visas_found')}</Text>
//         </View>
//       )}

//       {/* Modals */}
//       {renderModal(
//         showPurposeModal,
//         () => setShowPurposeModal(false),
//         t('visa_purpose'),
//         purposeOptions,
//         handlePurposeSelect,
//         selectedPurpose
//       )}
//       {renderModal(
//         showSpeedModal,
//         () => setShowSpeedModal(false),
//         t('processing_speed'),
//         speedOptions,
//         handleSpeedSelect,
//         selectedSpeed,
//         processingCounts
//       )}
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#FFFFFF',
//   },
//   icon: {
//     width: ScaleFont(20),
//     height: ScaleFont(20),
//     resizeMode: 'contain',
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
//   header: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     backgroundColor: '#FFFFFF',
//     marginTop:ScaleFont(30)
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
//     textAlign: 'center',
//     fontFamily: Fonts.PoppinsMedium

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
//   viewToggleIcon: {
//     width: ScaleFont(20),
//     height: ScaleFont(20),
//     resizeMode: 'contain',
//   },
//   downArrow: {
//     width: ScaleFont(10),
//     height: ScaleFont(10),
//     resizeMode: 'contain',
//   },
//   viewToggleIconInactive: {
//     tintColor: '#00366B',
//   },
//   viewToggleIconActive: {
//     tintColor: '#FFFFFF',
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
//     borderRadius: ScaleFont(10),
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
//     borderColor: AppColors.blue_007'
    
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
//     textAlign: 'left'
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
//     textAlign: 'left'
//   },
//   priceContainer: {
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
//     width: 20,
//     height: 20,
//     marginRight: 4,
//     marginStart: 10,
//   },
//   cardFeeLabelText: {
//     fontSize: ScaleFont(12),
//     fontFamily: Fonts.PoppinsRegular,
//     color: '#00366B',
//   },
//   detailsGrid: {
//     marginBottom: 16,
//     marginTop:10,
//   },
//   cardVerticalDash: {
//     alignSelf: 'stretch',
//     borderBottomWidth: 1,
//     borderStyle: 'dashed',
//     borderColor: '#9D9FA3',
//     marginVertical: ScaleFont(2),
//     marginHorizontal: ScaleFont(4),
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
//     backgroundColor: "#0087FA",
//     borderBottomWidth: ScaleFont(6),
//     borderColor: "#0868cf",
//     elevation: ScaleFont(3),
//     alignItems: 'center',
//     marginBottom: ScaleFont(10),
//     marginTop: 'auto',
//   },
//   cardSelectButtonText: {
//     color: '#FFFFFF',
//     fontSize: ScaleFont(10),
//     fontFamily: Fonts.PoppinsMedium
//   },

//   // Table View Styles
//   tableWrapper: {
//     // Set a fixed height for the table view container
//     // so the table appears within a boxed area with border
//     height: ScaleFont(500),
//     flexDirection: 'row',
//     backgroundColor: '#FFFFFF',
//     margin: 16,
//     borderRadius: 16,
//     overflow: 'hidden',
//     borderWidth: 1,
//     borderColor: '#E6F2FF',
//   },
//   fixedColumnContainer: {
//     zIndex: 10,
//     backgroundColor: '#FFFFFF',
//     borderRightWidth: 1,
//     borderRightColor: '#fff',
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
//     width: 80,
//     paddingHorizontal: 12,
//     paddingVertical: 12,
//     justifyContent: 'center',
//     backgroundColor: '#E6F3FF',
//     borderBottomWidth: 1,
//     borderBottomColor: '#fff',
//   },
//   firstRowCell: {
//     borderTopLeftRadius: 16,
//   },
//   lastRowFixed: {
//     borderBottomLeftRadius: 16,
//     borderBottomWidth: 0,
//   },
//   scrollableContainer: {
//     flex: 1,
//     backgroundColor: '#FFFFFF',
//   },
//   scrollableTable: {
//   },
//   tableRow: {
//     flexDirection: 'row',
//   },
//   tableCell: {
//     width: 140,
//     paddingHorizontal: 12,
//     paddingVertical: 12,
//     justifyContent: 'center',
//     borderRightWidth: 1,
//     borderRightColor: '#EEEEEE',
//     backgroundColor: '#FFFFFF',
//     borderBottomWidth: 1,
//     borderBottomColor: '#EEEEEE',
//   },
//   headerCellData: {
//     backgroundColor: '#E6F3FF',
//   },
//   lastCell: {
//     borderRightWidth: 0,
//   },
//   lastCellTopRight: {
//     borderTopRightRadius: 16,
//     borderRightWidth: 0,
//   },
//   lastCellBottomRight: {
//     borderBottomRightRadius: 16,
//     borderBottomWidth: 0,
//   },
//   buttonCell: {
//     justifyContent: 'center',
//     alignItems: 'center',
//     borderBottomWidth: 0,
//   },
//   visaHeader: {
//   },
//   visaTitle: {
//     fontSize: ScaleFont(12),
//     fontFamily: Fonts.PoppinsMedium,
//     color: '#00366B',
//     marginBottom: 4,
//     textAlign: 'left'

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
//     fontFamily: Fonts.PoppinsRegular,
//     color: '#007AFF',
//   },
//   labelText: {
//     fontSize: ScaleFont(12),
//     fontFamily: Fonts.PoppinsRegular,
//     color: '#00366B',
//   },
//   cellText: {
//     fontSize: ScaleFont(12),
//     fontFamily: Fonts.PoppinsMedium,
//     color: '#00366B',
//     textAlign: 'left'

//   },
//   priceText: {
//     fontSize: ScaleFont(16),
//     fontFamily: Fonts.PoppinsMedium,
//     color: '#0087FA',
//     marginBottom: 4,
//     textAlign: 'left'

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
//     fontSize: ScaleFont(12),
//     fontFamily: Fonts.PoppinsRegular,
//     color: '#00366B',
//   },
//   tableSelectButton: {
//     paddingHorizontal: ScaleFont(30),
//     paddingVertical: ScaleFont(6),
//     borderRadius: ScaleFont(8),
//     backgroundColor: '#0087FA',
//     borderBottomWidth: ScaleFont(5),
//     borderColor: '#0868cf',
//     elevation: ScaleFont(2),
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   tableSelectButtonText: {
//     color: '#FFFFFF',
//     fontSize: ScaleFont(12),
//     fontFamily: Fonts.PoppinsMedium,
//     marginTop:ScaleFont(3),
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
//     fontFamily: Fonts.PoppinsSemiBold,
//     color: '#003669',
//   },
//   modalOptionsContainer: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     marginHorizontal: -6,
//   },
//   modalOption: {
//     paddingHorizontal: 15,
//     paddingVertical: 10,
//     borderRadius: 15,
//     // backgroundColor: '#F0F0F0',
//     flexDirection: 'row',
//     alignItems: 'center',
//     borderWidth: 2,
//     borderColor: '#F2F2F8',
//     marginRight: 12,
//     marginBottom: 12,
//     marginHorizontal: 6,
//   },
//   modalOptionSelected: {
//     borderColor: '#0080FF',
//     backgroundColor: '#E6F3FF',
//   },
//   modalOptionDisabled: {
//     borderColor: '#CCCCCC',
//     backgroundColor: '#F5F5F5',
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
//   modalOptionTextDisabled: {
//     color: '#A0A0A0',
//     fontFamily: Fonts.PoppinsRegular,
//   },
//   emptyContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     padding: 20,
//   },
//   emptyText: {
//     fontSize: ScaleFont(16),
//     fontFamily: Fonts.PoppinsMedium,
//     color: '#00366B',
//     textAlign: 'center',
//   },
// });

// export default CompareVisaScreen;


import React, { useState, useRef, useEffect } from 'react';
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
  Platform,
  NativeSyntheticEvent,
  NativeScrollEvent,
  ImageSourcePropType,
  Dimensions
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigations/AppNavigator';
import { Fonts } from '../common/Fonts';
import { ScaleFont } from '../common/ScaleFonts';
import CompareVisaSkeleton from '../components/skeletons/CompareVisaSkeleton';
import { Images } from '../assets/images';
import { AppColors } from '../common/Colors';
import { trackEvent } from '../analytics/tracker';
import { EventConstants } from '../common/EventsConstant';
import { getB2CConfig } from '../services/b2cConfig';
import { getVisaPdp } from '../services/b2cService';
import type { PdpVisaOption } from '../services/b2cTypes';
import { useApiLanguage } from '../hooks/useApiLanguage';
import { resolveStoredTravellerContext } from '../utils/travellerContext';
import {
  formatEntryTypeLabel,
  formatProcessingDaysLabel,
  formatProcessingFeeLabel,
  formatPurposeLabel,
  formatStayDurationLabel,
  formatStayWindowLabel,
  formatValidityValue,
} from '../utils/pdpDisplay';


// Types
interface VisaItem {
  skuId: string;
  skuCode: string;
  title: string;
  tag: string[];
  stayDuration: string;
  entryType: string;
  validity: string;
  stayWindow: string;
  getInDays: string;
  totalCost: number;
  currency: string;
  processing: string;
  processingCode: string;
  purpose: string;
  purposeCode: string;
  icon: ImageSourcePropType | null;
}

interface FilterOption {
  label: string;
  value: string;
  icon: ImageSourcePropType | null;
}

const CompareVisaScreen = () => {
  const isRTL = I18nManager.isRTL;
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute();
  const { t } = useTranslation();
  const apiLanguage = useApiLanguage();
  const b2cConfig = getB2CConfig();

  const { entityId, isoCode, purposeCode, countryName, selectedCountry } = (route.params as RootStackParamList['CompareVisaScreen']) || {
    entityId: b2cConfig.entityId,
    isoCode: 'DE',
    countryName: 'Germany',
  };

  const allLabel = isRTL ? 'الكل' : 'All';

  // Clean purposeCode by removing "visa" suffix if present
  const cleanedPurposeCode = purposeCode ? purposeCode.replace(/\s+visa$/i, '').trim() : undefined;

  const [loading, setLoading] = useState(true);
  const [visaList, setVisaList] = useState<VisaItem[]>([]);
  const [purposeOptions, setPurposeOptions] = useState<FilterOption[]>([]);
  const [speedOptions, setSpeedOptions] = useState<FilterOption[]>([]);
  const [selectedPurpose, setSelectedPurpose] = useState<string>(cleanedPurposeCode || 'All');
  const [selectedSpeed, setSelectedSpeed] = useState<string>('All');
  const [selectedPurposeLabel, setSelectedPurposeLabel] = useState<string>(allLabel);
  const [selectedSpeedLabel, setSelectedSpeedLabel] = useState<string>(allLabel);
  const [resolvedCountryName, setResolvedCountryName] = useState<string>(countryName || '');
  const [processingCounts, setProcessingCounts] = useState<Record<string, number>>({});
  const [showPurposeModal, setShowPurposeModal] = useState(false);
  const [showSpeedModal, setShowSpeedModal] = useState(false);
  const [viewMode, setViewMode] = useState('table');
  const scrollViewRef = useRef<ScrollView | null>(null);
  const fixedColumnRef = useRef<ScrollView | null>(null);
  const scrollingMainRef = useRef(false);
  const scrollingFixedRef = useRef(false);

  const formatCurrencyPrefix = (currencyCode?: string) => {
    if (currencyCode === 'INR') return '₹';
    return currencyCode ? `${currencyCode} ` : '';
  };

  const formatProcessingName = (option: PdpVisaOption) => {
    return formatProcessingFeeLabel(option);
  };

  const formatGetInDays = (option: PdpVisaOption) => {
    const label = formatProcessingDaysLabel(option);
    return label ? label.replace(/^get/, 'Get') : '';
  };

  const badgeForOption = (
    option: PdpVisaOption,
    options: PdpVisaOption[],
  ) => {
    if (options.length <= 1) return undefined;
    const pricedOptions = options.filter(item => (item.Price || 0) > 0);
    const cheapest = Math.min(...pricedOptions.map(item => item.Price || 0));
    const fastest = Math.min(
      ...options
        .map(item => item.ProcessingMinDays || item.GetVisaDays)
        .filter((days): days is number => typeof days === 'number' && days > 0),
    );
    const optionDays = option.ProcessingMinDays || option.GetVisaDays;

    if (
      Number.isFinite(cheapest) &&
      Number.isFinite(fastest) &&
      option.Price === cheapest &&
      optionDays === fastest
    ) {
      return 'Best value';
    }
    if (Number.isFinite(cheapest) && option.Price === cheapest) {
      return 'Best price';
    }
    if (Number.isFinite(fastest) && optionDays === fastest) {
      return 'Fastest';
    }
    return option.IsPrimary ? 'Popular' : undefined;
  };

  const optionToVisaItem = (
    option: PdpVisaOption,
    options: PdpVisaOption[],
  ): VisaItem => {
    const badge = badgeForOption(option, options);
    const processing = formatProcessingName(option);
    return {
      skuId: option.SkuId || '',
      skuCode: option.SkuCode || '',
      title: formatPurposeLabel(option.PurposeLabel, option.PurposeCode),
      tag: badge ? [badge] : [],
      stayDuration: formatStayDurationLabel(
        option.StayDurationLabel,
        option.StayDurationCode,
      ),
      entryType: formatEntryTypeLabel(option.EntryTypeLabel, option.EntryTypeCode),
      validity:
        formatValidityValue(option.ValidityLabel, option.ValidityCode) ||
        t('subject_to_immigration_approval'),
      stayWindow: formatStayWindowLabel(option.StayWindowLabel, option.StayWindowCode),
      getInDays: formatGetInDays(option),
      totalCost: option.Price || 0,
      currency: formatCurrencyPrefix(option.CurrencyCode),
      processing,
      processingCode: option.ProcessingCode || option.ProcessingLabel || '',
      purpose: formatPurposeLabel(option.PurposeLabel, option.PurposeCode),
      purposeCode: option.PurposeCode || option.PurposeLabel || '',
      icon: processing.toLowerCase().includes('express') ? Images.expressIcon : null,
    };
  };

  const handleVisaSelect = (visa: VisaItem) => {
    const destination =
      selectedCountry ||
      ({
        code: isoCode,
        name: resolvedCountryName || countryName || isoCode,
      } as RootStackParamList['CountryScreen']['selectedCountry']);

    navigation.popTo('CountryScreen', {
      selectedCountry: destination,
      selectedVisaSkuCode: visa.skuCode,
      selectedVisaSkuId: visa.skuId,
      selectedVisaSelectionToken: Date.now(),
    });
  };

  // Fetch B2C PDP once, then filter comparison rows client-side.
  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      try {
        setLoading(true);

        const travellerContext = await resolveStoredTravellerContext();
        const pdp = await getVisaPdp({
          isoCode2: isoCode,
          nationality: travellerContext.nationalityCode || '',
          residency: travellerContext.residencyCode || '',
          language: apiLanguage,
        });

        const options = pdp.VisaGroups?.flatMap(group => group.Options || []) || [];
        const mappedVisas = options.map(option => optionToVisaItem(option, options));

        const purposeMap = new Map<string, FilterOption>();
        const speedMap = new Map<string, FilterOption>();
        const processingCountMap: Record<string, number> = {};

        mappedVisas.forEach(visa => {
          if (visa.purposeCode) {
            purposeMap.set(visa.purposeCode, {
              label: visa.purpose || visa.purposeCode,
              value: visa.purposeCode,
              icon: null,
            });
          }

          const speedKey = visa.processingCode || visa.processing;
          if (speedKey) {
            speedMap.set(speedKey, {
              label: visa.processing || speedKey,
              value: speedKey,
              icon: visa.icon,
            });
            processingCountMap[speedKey] =
              (processingCountMap[speedKey] || 0) + 1;
          }
        });

        if (isMounted) {
          const purposeOpts = [
            { label: allLabel, value: 'All', icon: null },
            ...Array.from(purposeMap.values()),
          ];
          const speedOpts = [
            { label: allLabel, value: 'All', icon: null },
            ...Array.from(speedMap.values()),
          ];

          setVisaList(mappedVisas);
          setResolvedCountryName(pdp.Header?.Name || countryName || isoCode);
          setPurposeOptions(purposeOpts);
          setSpeedOptions(speedOpts);
          setProcessingCounts(processingCountMap);

          const purposeToMatch = cleanedPurposeCode || selectedPurpose;
          const matchedPurpose = purposeOpts.find(
            opt =>
              opt.value.toUpperCase() === purposeToMatch.toUpperCase() ||
              opt.label.toUpperCase() === purposeToMatch.toUpperCase(),
          );
          if (matchedPurpose) {
            setSelectedPurpose(matchedPurpose.value);
            setSelectedPurposeLabel(matchedPurpose.label);
          } else {
            setSelectedPurpose('All');
            setSelectedPurposeLabel(allLabel);
          }

          const matchedSpeed = speedOpts.find(opt => opt.value === selectedSpeed);
          setSelectedSpeedLabel(matchedSpeed?.label || allLabel);
        }
      } catch (error) {
        console.error('Error fetching visa comparison data:', error);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      isMounted = false;
    };
  }, [entityId, isoCode, isRTL, apiLanguage, countryName]);

  const filteredVisas = visaList.filter(visa => {
    const purposeMatches =
      selectedPurpose === 'All' || visa.purposeCode === selectedPurpose;
    const speedMatches =
      selectedSpeed === 'All' ||
      visa.processingCode === selectedSpeed ||
      visa.processing === selectedSpeed;
    return purposeMatches && speedMatches;
  });

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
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

  const handleFixedScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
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

  const renderDropdown = (label: string, value: string, onPress: () => void) => (
    <View style={styles.dropdownContainer}>
      <View style={styles.dropdownHeader}>
        <Text style={styles.dropdownLabel}>{label}</Text>
        <Text style={styles.infoIcon}>ⓘ</Text>
      </View>
      <TouchableOpacity style={styles.dropdown} onPress={onPress}>
        <Text style={styles.dropdownText}>{value}</Text>
        <Image
          source={Images.downArrowIcon}
          style={styles.downArrow}
          resizeMode="contain"
        />
      </TouchableOpacity>
    </View>
  );

  const handlePurposeSelect = (value: string) => {
    setSelectedPurpose(value);
    const matched = purposeOptions.find(opt => opt.value === value);
    if (matched) {
      setSelectedPurposeLabel(matched.label);
    }
  };

  const handleSpeedSelect = (value: string) => {
    setSelectedSpeed(value);
    const matched = speedOptions.find(opt => opt.value === value);
    if (matched) {
      setSelectedSpeedLabel(matched.label);
    }
  };

  useEffect(() => {
    if (selectedSpeed !== 'All') {
      const count = processingCounts[selectedSpeed] || 0;
      if (count < 2) {
        setSelectedSpeed('All');
        setSelectedSpeedLabel(allLabel);
      }
    }
  }, [processingCounts, selectedSpeed, allLabel]);

  const renderModal = (
    visible: boolean,
    onClose: () => void,
    title: string,
    options: FilterOption[],
    onSelect: (value: string) => void,
    selectedValue: string,
    countMap?: Record<string, number>
  ) => (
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
                <Icon name="close" size={24} color={AppColors.black} />
              </TouchableOpacity>
            </View>
          </View>
          <View style={styles.modalOptionsContainer}>
            {options.map((option, index) => {
              const optionCount = option.value === 'All'
                ? visaList.length
                : countMap
                  ? countMap[option.value] || 0
                  : visaList.length;
              const isDisabled = option.value !== 'All' && !!countMap && optionCount < 2;
              const isSelected = selectedValue === option.value;
              return (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.modalOption,
                    isSelected && styles.modalOptionSelected,
                    isDisabled && styles.modalOptionDisabled
                  ]}
                  disabled={isDisabled}
                  onPress={() => {
                    if (isDisabled) {
                      return;
                    }
                    onSelect(option.value);
                    onClose();
                  }}
                >
                  {/* {option.icon && (
                    <Image source={{ uri: option.icon }} style={styles.optionIcon} />
                  )} */}
                  <Text style={[
                    styles.modalOptionText,
                    isSelected && styles.modalOptionTextSelected,
                    isDisabled && styles.modalOptionTextDisabled
                  ]}>
                    {option.label}
                  </Text>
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
        <View key={visa.skuId || index} style={styles.card}>
          <View style={styles.cardHeader}>
            <View>
              <Text style={styles.cardTitle}>{visa.title}</Text>
              {/* {visa.tag && visa.tag.length > 0 && (
                <View style={styles.cardTag}>
                  <Text style={styles.cardTagText}>{visa.tag[0]}</Text>
                </View>
              )} */}
              {visa.tag && visa.tag.length > 0 && (
                <>
                  {console.log("Visa Tag:", visa.tag[0])}
                  <View style={styles.cardTag}>
                    <Text style={styles.cardTagText}>{visa.tag[0]}</Text>
                  </View>
                </>
              )}

            </View>
            <View style={styles.priceContainer}>
              <Text style={styles.cardPrice}>{visa.currency}{visa.totalCost.toLocaleString()}</Text>
              <View style={styles.cardFeeLabel}>
                {visa.icon && (
                  <Image source={visa.icon} style={styles.cardFeeIcon} />
                )}
                <Text style={styles.cardFeeLabelText}>{visa.processing}</Text>
              </View>
            </View>
          </View>

          {/* Vertical dashed separator under header */}
          <View style={styles.cardVerticalDash} />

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
                 <Text style={styles.detailLabel}>{t('get_in')}</Text>
              <Text style={styles.detailValue}>{visa.getInDays}</Text>
             
              </View>
            </View>

            <View style={styles.detailRowFull}>
                <Text style={styles.detailLabel}>{t('stay_window')}</Text>
                <Text style={styles.detailValue}>
                  {visa.stayWindow || t('subject_to_immigration_approval')}
                </Text>
            </View>
          </View>

          <TouchableOpacity style={styles.cardSelectButton} onPress={() => handleVisaSelect(visa)}>
            <Text style={styles.cardSelectButtonText}>{t('select')}</Text>
          </TouchableOpacity>
        </View>
      ))}
    </ScrollView>
  );

  const renderTableView = () => {
    const ROW_HEIGHT = 90;
    const FIXED_COLUMN_WIDTH = 80;
    const TABLE_HORIZONTAL_MARGIN = 32;
    const valueColumnWidth =
      filteredVisas.length <= 1
        ? Math.max(
            140,
            Dimensions.get('window').width -
              TABLE_HORIZONTAL_MARGIN -
              FIXED_COLUMN_WIDTH,
          )
        : 140;
    const valueColumnStyle = { width: valueColumnWidth };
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
      <View style={styles.tableOuterContainer}>
        <View style={styles.tableWrapper}>
          {/* Fixed First Column (labels) */}
          <View style={styles.fixedColumnContainer}>
            {/* Sticky top-left cell (does not scroll vertically) */}
            <View
              style={[
                styles.fixedCell,
                { height: ROW_HEIGHT },
                styles.firstRowCell
              ]}
            >
              <Text style={styles.labelText}>{rowLabels[0]}</Text>
            </View>

            {/* Scrollable label column for body rows */}
            <ScrollView
              ref={fixedColumnRef}
              onScroll={handleFixedScroll}
              scrollEventThrottle={16}
              showsVerticalScrollIndicator={false}
              style={styles.fixedColumnScroll}
            >
              <View style={styles.fixedColumn}>
                {rowLabels.slice(1).map((label, idx) => {
                  const isLast = idx === rowLabels.slice(1).length - 1;
                  return (
                    <View
                      key={idx + 1}
                      style={[
                        styles.fixedCell,
                        { height: ROW_HEIGHT },
                        isLast && styles.lastRowFixed
                      ]}
                    >
                      <Text style={styles.labelText}>{label}</Text>
                    </View>
                  );
                })}
              </View>
            </ScrollView>

          </View>

          {/* Scrollable Content */}
          <View style={styles.scrollableContentWrapper}>
          <ScrollView
            style={styles.scrollableContainer}
            horizontal
            showsHorizontalScrollIndicator={false}
            scrollEventThrottle={16}
          >
            <View>
              {/* Sticky header row (does not scroll vertically) */}
              <View style={styles.tableRow}>
                {filteredVisas.map((visa, index) => (
                  <View
                    key={visa.skuId || index}
                    style={[
                      styles.tableCell,
                      valueColumnStyle,
                      { height: ROW_HEIGHT },
                      styles.headerCellData,
                      index === filteredVisas.length - 1 && styles.lastCellTopRight
                    ]}
                  >
                    <View style={styles.visaHeader}>
                      <Text style={styles.visaTitle}>{visa.title}</Text>
                      {visa.tag && visa.tag.length > 0 && (
                        <>
                          {console.log("Visa Tag:", visa.tag)}
                          <View style={styles.tagContainer}>
                            <Text style={styles.tagText}>{visa.tag[0]}</Text>
                          </View>
                        </>
                      )}
                    </View>
                  </View>
                ))}
              </View>

              {/* Scrollable body rows */}
              <ScrollView
                ref={scrollViewRef}
                onScroll={handleScroll}
                scrollEventThrottle={16}
                showsVerticalScrollIndicator={false}
              >
                <View style={styles.scrollableTable}>
                  {/* Stay Duration Row */}
                  <View style={styles.tableRow}>
                    {filteredVisas.map((visa, index) => (
                      <View
                        key={visa.skuCode || visa.skuId || index}
                        style={[
                          styles.tableCell,
                          valueColumnStyle,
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
                        key={visa.skuId || index}
                        style={[
                          styles.tableCell,
                          valueColumnStyle,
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
                        key={visa.skuId || index}
                        style={[
                          styles.tableCell,
                          valueColumnStyle,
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
                        key={visa.skuId || index}
                        style={[
                          styles.tableCell,
                          valueColumnStyle,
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
                        key={visa.skuId || index}
                        style={[
                          styles.tableCell,
                          valueColumnStyle,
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
                        key={visa.skuId || index}
                        style={[
                          styles.tableCell,
                          valueColumnStyle,
                          { height: ROW_HEIGHT },
                          index === filteredVisas.length - 1 && styles.lastCell
                        ]}
                      >
                        <Text style={styles.priceText}>{visa.currency}{visa.totalCost.toLocaleString()}</Text>
                        <View style={styles.feeLabelContainer}>
                          <Text style={styles.feeLabel}>{visa.processing}</Text>
                          {visa.icon && (
                            <Image source={visa.icon} style={styles.cardFeeIcon} />
                          )}
                        </View>
                      </View>
                    ))}
                  </View>

                  {/* Select Button Row */}
                  <View style={styles.tableRow}>
                    {filteredVisas.map((visa, index) => (
                      <View
                        key={visa.skuId || index}
                        style={[
                          styles.tableCell,
                          valueColumnStyle,
                          styles.buttonCell,
                          { height: ROW_HEIGHT },
                            index === filteredVisas.length - 1 && [styles.lastCell]
                        ]}
                      >
                        <TouchableOpacity style={styles.tableSelectButton} onPress={() => handleVisaSelect(visa)}>
                          <Text style={styles.tableSelectButtonText}>{t('select')}</Text>
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                </View>
              </ScrollView>
            </View>
          </ScrollView>

          {/* Simple static line at bottom instead of scroll indicator */}
          <View style={styles.customScrollbarStickyContainer}>
            <View style={styles.customScrollbarTrack}>
              <View style={styles.customScrollbarInline} />
            </View>
          </View>
          </View>
        </View>
      </View>
    );
  };

  const onPressGoBackClick = async () => {
    await trackEvent(EventConstants.VISA_COMPARE_EXIT, {
      sku_id: '1234567890',
      destination: 'Test',
      time_spent: 1000,
      applied_filters: {},
    });
    navigation.goBack();
  };

  if (loading) {
    return <CompareVisaSkeleton />;
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={onPressGoBackClick}
          style={styles.iconButton}>
          <Image
            source={Images.backArrowBlackIcon}
            style={[styles.icon, I18nManager.isRTL && { transform: [{ scaleX: -1 }] }]}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {resolvedCountryName ? `Compare ${resolvedCountryName} visa` : t('compare_german_visa')}
        </Text>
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
              color={viewMode === 'table' ? AppColors.white : AppColors.blue_003}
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
            <Image
              source={
                viewMode === 'list'
                  ? Images.listViewWhiteIcon
                  : Images.listViewIcon
              }
              style={styles.viewToggleIcon}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.filtersContainer}>
        <View style={styles.filterRow}>
          {renderDropdown(
            t('visa_purpose'),
            selectedPurposeLabel,
            () => setShowPurposeModal(true)
          )}
          {renderDropdown(
            t('processing_speed'),
            selectedSpeedLabel,
            () => setShowSpeedModal(true)
          )}
        </View>
      </View>

      {/* Content */}
      {filteredVisas.length > 0 ? (
        viewMode === 'list' ? renderListView() : renderTableView()
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>{t('no_visas_found')}</Text>
        </View>
      )}

      {/* Modals */}
      {renderModal(
        showPurposeModal,
        () => setShowPurposeModal(false),
        t('visa_purpose'),
        purposeOptions,
        handlePurposeSelect,
        selectedPurpose
      )}
      {renderModal(
        showSpeedModal,
        () => setShowSpeedModal(false),
        t('processing_speed'),
        speedOptions,
        handleSpeedSelect,
        selectedSpeed,
        processingCounts
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.white,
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
    backgroundColor: AppColors.white,
    width: ScaleFont(33.67),
    height: ScaleFont(33.67),
    borderRadius: ScaleFont(21),
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: AppColors.black,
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
    backgroundColor: AppColors.white,
    marginTop:ScaleFont(30)
  },
  backButton: {
    fontSize: 24,
    color: AppColors.black,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: AppColors.black,
    flex: 1,
    marginLeft: 12,
    textAlign: 'center',
    fontFamily: Fonts.PoppinsMedium

  },
  viewToggleContainer: {
    flexDirection: 'row',
    backgroundColor: AppColors.white,
    borderRadius: ScaleFont(8),
    borderWidth: 1,
    borderColor: AppColors.blue_033,
    overflow: 'hidden',
    shadowColor: AppColors.black,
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
    backgroundColor: AppColors.white,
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
    backgroundColor: AppColors.blue_015,
  },
  viewToggleIcon: {
    width: ScaleFont(20),
    height: ScaleFont(20),
    resizeMode: 'contain',
  },
  downArrow: {
    width: ScaleFont(10),
    height: ScaleFont(10),
    resizeMode: 'contain',
  },
  viewToggleIconInactive: {
    tintColor: AppColors.blue_003,
  },
  viewToggleIconActive: {
    tintColor: AppColors.white,
  },
  filtersContainer: {
    backgroundColor: AppColors.white,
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
    color: AppColors.blue_003,
    marginRight: 4,
  },
  infoIcon: {
    fontSize: ScaleFont(15),
    color: AppColors.blue_003,
  },
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: AppColors.black_003,
    borderRadius: ScaleFont(10),
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  dropdownText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.blue_003,
  },
  dropdownArrow: {
    fontSize: 10,
    color: AppColors.black_031,
  },

  // List View Styles
  listContainer: {
    flex: 1,
    padding: 16,
    backgroundColor: AppColors.white,
  },
  card: {
    backgroundColor: AppColors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: AppColors.black,
    borderWidth: 1,
    borderColor: AppColors.blue_007
    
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
    color: AppColors.blue_003,
    marginBottom: 6,
    textAlign: 'left'
  },
  cardTag: {
    backgroundColor: AppColors.blue_019,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  cardTagText: {
    fontSize: ScaleFont(10),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.blue_031,
    textAlign: 'left'
  },
  priceContainer: {
  },
  cardPrice: {
    fontSize: ScaleFont(16),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.blue_001,
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  cardFeeLabel: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardFeeIcon: {
    width: 20,
    height: 20,
    marginRight: 4,
    marginStart: 10,
  },
  cardFeeLabelText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.blue_003,
  },
  detailsGrid: {
    marginBottom: 16,
    marginTop:10,
  },
  cardVerticalDash: {
    alignSelf: 'stretch',
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderColor: AppColors.black_004,
    marginVertical: ScaleFont(2),
    marginHorizontal: ScaleFont(4),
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
    color: AppColors.black_011,
    marginBottom: 4,
  },
  detailValue: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.blue_003,
  },
  cardSelectButton: {
    width: "100%",
    paddingVertical: ScaleFont(7),
    borderRadius: ScaleFont(10),
    backgroundColor: AppColors.blue_001,
    borderBottomWidth: ScaleFont(6),
    borderColor: AppColors.blue_023,
    elevation: ScaleFont(3),
    alignItems: 'center',
    marginBottom: ScaleFont(10),
    marginTop: 'auto',
  },
  cardSelectButtonText: {
    color: AppColors.white,
    fontSize: ScaleFont(10),
    fontFamily: Fonts.PoppinsMedium
  },

  // Table View Styles
  tableOuterContainer: {
    flex: 1,
  },
  tableWrapper: {
    // Set a fixed height for the table view container
    // so the table appears within a boxed area with border
    height: ScaleFont(500),
    flexDirection: 'row',
    backgroundColor: AppColors.white,
    margin: 16,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: AppColors.blue_002,
  },
  fixedColumnContainer: {
    zIndex: 10,
    backgroundColor: AppColors.white,
    borderRightWidth: 1,
    borderRightColor: AppColors.white,
    elevation: 5,
    shadowColor: AppColors.black,
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  fixedColumnScroll: {
    flex: 1,
  },
  fixedColumn: {
    backgroundColor: AppColors.white,
  },
  fixedCell: {
    width: 80,
    paddingHorizontal: 12,
    paddingVertical: 12,
    justifyContent: 'center',
    backgroundColor: AppColors.blue_032,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.white,
  },
  firstRowCell: {
    borderTopLeftRadius: 16,
  },
  lastRowFixed: {
    borderBottomLeftRadius: 16,
    borderBottomWidth: 0,
  },
  scrollbarPlaceholder: {
    backgroundColor: AppColors.white,
    borderBottomWidth: 0,
  },
  scrollableContainer: {
    flex: 1,
    backgroundColor: AppColors.black_024,
  },
  scrollableContentWrapper: {
    flex: 1,
    flexDirection: 'column',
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
    borderRightColor: AppColors.white_017,
    backgroundColor: AppColors.white,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.white_017,
  },
  headerCellData: {
    backgroundColor: AppColors.blue_032,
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
  scrollbarCell: {
    borderBottomWidth: 0,
    justifyContent: 'center',
  },
  scrollbarCellFirst: {
    paddingLeft: 0,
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
    color: AppColors.blue_003,
    marginBottom: 4,
    textAlign: 'left'

  },
  tagContainer: {
    backgroundColor: AppColors.blue_019,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  tagText: {
    fontSize: ScaleFont(10),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.blue_031,
  },
  labelText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: AppColors.blue_003,
  },
  cellText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.blue_003,
    textAlign: 'left'

  },
  priceText: {
    fontSize: ScaleFont(16),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.blue_001,
    marginBottom: 4,
    textAlign: 'left'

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
    color: AppColors.blue_003,
  },
  tableSelectButton: {
    paddingHorizontal: ScaleFont(30),
    paddingVertical: ScaleFont(6),
    borderRadius: ScaleFont(8),
    backgroundColor: AppColors.blue_001,
    borderBottomWidth: ScaleFont(5),
    borderColor: AppColors.blue_023,
    elevation: ScaleFont(2),
    alignItems: 'center',
    justifyContent: 'center',
  },
  tableSelectButtonText: {
    color: AppColors.white,
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
    marginTop:ScaleFont(3),
  },
  // Custom scrollbar styles
  customScrollbarContainer: {
    height: 6,
    backgroundColor: AppColors.black_024,
    marginHorizontal: 96, // Match left margin with table (80px fixed column + 16px padding)
    marginBottom: 16,
    marginTop: -8,
    borderRadius: 3,
    overflow: 'hidden',
  },
  customScrollbar: {
    height: '100%',
    backgroundColor: AppColors.black_010,
    borderRadius: 3,
  },
  customScrollbarInline: {
    height: 8,
    width:110,
    backgroundColor: AppColors.black_010,
    borderRadius: 6,
    marginStart:ScaleFont(20)
  },
  customScrollbarTrack: {
    flex: 1,
    backgroundColor: AppColors.white,
    borderRadius: 3,
    overflow: 'hidden',
  },
  customScrollbarStickyContainer: {
    height: 15,
    marginTop: 4,
    marginRight: 16,
    marginBottom: 0,
    marginLeft: 0,
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: AppColors.black_064,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: AppColors.white,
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
    fontFamily: Fonts.PoppinsSemiBold,
    color: AppColors.blue_004,
  },
  modalOptionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  modalOption: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: AppColors.blue_007,
    marginRight: 12,
    marginBottom: 12,
    marginHorizontal: 6,
  },
  modalOptionSelected: {
    borderColor: AppColors.blue_015,
    backgroundColor: AppColors.blue_032,
  },
  modalOptionDisabled: {
    borderColor: AppColors.black_022,
    backgroundColor: AppColors.white_012,
  },
  optionIcon: {
    width: 16,
    height: 16,
    marginRight: 6,
  },
  modalOptionText: {
    fontSize: ScaleFont(12),
    color: AppColors.blue_003,
    fontFamily: Fonts.PoppinsMedium,

  },
  modalOptionTextSelected: {
    color: AppColors.blue_015,
    fontFamily: Fonts.PoppinsMedium,
  },
  modalOptionTextDisabled: {
    color: AppColors.black_023,
    fontFamily: Fonts.PoppinsRegular,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: ScaleFont(16),
    fontFamily: Fonts.PoppinsMedium,
    color: AppColors.blue_003,
    textAlign: 'center',
  },
});

export default CompareVisaScreen;
