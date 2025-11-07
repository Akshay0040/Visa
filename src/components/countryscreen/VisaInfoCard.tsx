import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import VisaSelectionModal from './VisaSelectionModal';
import ApiService from '../../services/ApiService';
import VisaInfoCardSkeleton from '../skeletons/VisaInfoCardSkeleton';

interface VisaDetails {
  price: string;
  visaType: string;
  getDate: string;
  validity: string;
  processingTime: string;
  stayValidity: string;
}

interface VisaSkuResponse {
  skuId: string;
  code: string;
  isoCode2: string;
  purposeCode: string;
  stayDuration: string;
  validity: string;
  entryType: string;
  mode: string;
  skuPricing: number;
  status: string;
  deliveryDate: string;
}

interface ApiResponse {
  context: {
    statusCode: number;
    trackingId: string;
    message: string;
    tte: any;
    transactionId: string;
  };
  response: VisaSkuResponse[];
  error: any;
}

interface Props {
  price?: string;
  visaType?: string;
  getDate?: string;
  validity?: string;
  stayValidity?: string;
  onVisaUpdate?: (visa: VisaDetails) => void;
  onShowToast?: () => void;
  countryName: string;
  isoCode2: string;
}

const VisaInfoCard: React.FC<Props> = ({
  price,
  visaType,
  getDate,
  validity,
  stayValidity,
  onVisaUpdate,
  onShowToast,
  countryName,
  isoCode2,
}) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [currentVisa, setCurrentVisa] = useState<VisaDetails>({
    price,
    visaType,
    getDate,
    validity,
    stayValidity,
    processingTime: '3 days',
  });
  const [loading, setLoading] = useState(true);
  const [hasData, setHasData] = useState(false);

  // NEW: Track current selections
  const [currentSelections, setCurrentSelections] = useState<
    Record<string, string>
  >({
    purpose: 'tourist',
    duration: '30',
    validity: '60',
    entry: 'single',
    window: '90',
  });

  // Helper to extract selections from SKU
  const extractSelectionsFromSku = (sku: VisaSkuResponse): Record<string, string> => {
    const selections: Record<string, string> = {};
    
    // Extract purpose
    const purposeLower = sku.purposeCode.toLowerCase();
    if (purposeLower.includes('tourist')) selections.purpose = 'tourist';
    else if (purposeLower.includes('business')) selections.purpose = 'business';
    else if (purposeLower.includes('medical')) selections.purpose = 'medical';
    else if (purposeLower.includes('transit')) selections.purpose = 'transit';
    
    // Extract duration
    const durationMatch = sku.stayDuration.match(/\d+/);
    if (durationMatch) selections.duration = durationMatch[0];
    
    // Extract validity
    const validityMatch = sku.validity.match(/\d+/);
    if (validityMatch) selections.validity = validityMatch[0];
    
    // Extract entry type
    const entryLower = sku.entryType.toLowerCase();
    if (entryLower.includes('single')) selections.entry = 'single';
    else if (entryLower.includes('multiple')) selections.entry = 'multiple';
    
    return selections;
  };

  // Fetch initial visa data from API
  useEffect(() => {
    const fetchInitialVisaData = async () => {
      if (!isoCode2) {
        setHasData(false);
        setLoading(false);
        return;
      }

      try {
        const endpoint = `v1/sku/visaselection?entityId=68df7149872198361965b962&isoCode2=${isoCode2}`;
        const response = await ApiService.request<ApiResponse>(
          endpoint,
          {},
          'GET'
        );

        if (response?.context?.statusCode === 200 && Array.isArray(response.response) && response.response.length > 0) {
          // Get first available SKU (or you can implement logic to select best match)
          const firstSku = response.response[0];
          
          // Calculate processing days
          const deliveryDate = new Date(firstSku.deliveryDate);
          const today = new Date();
          const processingDays = Math.ceil(
            (deliveryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
          );
          
          // Format delivery date as "Get on 10 Nov 2025"
          const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
          const day = deliveryDate.getDate();
          const month = months[deliveryDate.getMonth()];
          const year = deliveryDate.getFullYear();
          const formattedDate = `Get on ${day} ${month} ${year}`;
          
          // Format visa type
          const purposeLabel = firstSku.purposeCode.replace(' Visa', '');
          // Extract duration number and format as "X days stay"
          const durationMatch = firstSku.stayDuration.match(/\d+/);
          const durationText = durationMatch ? `${durationMatch[0]} days stay` : firstSku.stayDuration;
          // Format entry type (Single Entry -> Single entry)
          const entryText = firstSku.entryType.charAt(0) + firstSku.entryType.slice(1).toLowerCase();
          
          // Format validity as "Validity: 90days"
          const validityMatch = firstSku.validity.match(/\d+/);
          const validityNumber = validityMatch ? validityMatch[0] : '0';
          const formattedValidity = `Validity: ${validityNumber} days`;
          
          // Update visa details with API data
          const apiVisa: VisaDetails = {
            price: `₹${firstSku.skuPricing}`,
            visaType: `${purposeLabel} e-Visa • ${durationText} • ${entryText}`,
            getDate: formattedDate,
            validity: formattedValidity,
            processingTime: `${processingDays > 0 ? processingDays : 3} days`,
            stayValidity: '', // Don't duplicate - already in visaType
          };
          
          setCurrentVisa(apiVisa);
          
          // Extract and set selections from API data
          const apiSelections = extractSelectionsFromSku(firstSku);
          setCurrentSelections(apiSelections);
          
          // Mark that we have data
          setHasData(true);
        } else {
          // No data available
          setHasData(false);
        }
      } catch (err: any) {
        console.error('Error fetching initial visa data:', err);
        // No data available on error
        setHasData(false);
      } finally {
        setLoading(false);
      }
    };

    fetchInitialVisaData();
  }, [isoCode2]);

  const handleEditPress = () => {
    setModalVisible(true);
  };

  const handleVisaUpdate = (updatedVisa: VisaDetails) => {
    setCurrentVisa(updatedVisa);
    onVisaUpdate?.(updatedVisa);

    // NEW: Parse and store selections from updated visa
    const updatedSelections = parseVisaToSelections(updatedVisa);
    setCurrentSelections(updatedSelections);
  };

  // NEW: Helper to parse visa details back to selections
  const parseVisaToSelections = (visa: VisaDetails): Record<string, string> => {
    const selections = { ...currentSelections };
    const visaTypeLower = visa.visaType.toLowerCase();
    const validityMatch = visa.validity.match(/\d+/);

    // Extract purpose
    if (visaTypeLower.includes('tourist')) {
      selections.purpose = 'tourist';
    } else if (visaTypeLower.includes('business')) {
      selections.purpose = 'business';
    } else if (visaTypeLower.includes('medical')) {
      selections.purpose = 'medical';
    } else if (visaTypeLower.includes('transit')) {
      selections.purpose = 'transit';
    }

    // Extract duration
    const durationMatch = visaTypeLower.match(/(\d+)\s*days/);
    if (durationMatch) {
      selections.duration = durationMatch[1];
    }

    // Extract entry type
    if (visaTypeLower.includes('single')) {
      selections.entry = 'single';
    } else if (visaTypeLower.includes('multiple')) {
      selections.entry = 'multiple';
    }

    // Extract validity
    if (validityMatch) {
      selections.validity = validityMatch[0];
    }

    return selections;
  };

  const handleModalClose = () => {
    setModalVisible(false);
  };

  if (loading) {
    return <VisaInfoCardSkeleton />;
  }

  // Don't render anything if no data is available
  if (!hasData) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.cardContainer}>
        {/* Gradient only at top section */}
        <LinearGradient
          colors={['#E9F3FF', '#F7FBFF', '#FFFFFF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.gradientTop}
        />

        {/* Content Layer */}
        <View style={styles.contentWrapper}>
          {/* Top Row */}
          <View style={styles.rowBetween}>
            <Text style={styles.priceText}>{currentVisa.price}</Text>
            <TouchableOpacity
              style={styles.editIconWrapper}
              onPress={handleEditPress}
            >
              <Image
                source={require('../../assets/pencil_country_screen.png')}
                style={styles.penciletIcon}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </View>

          {/* Visa type + Stay Validity */}
          <View style={styles.visaTypeWrapper}>
            <Text style={styles.visaTypeText}>{currentVisa.visaType}</Text>
            {currentVisa.stayValidity ? (
              <Text style={styles.subVisaInfoText}>
                {currentVisa.stayValidity}
              </Text>
            ) : null}
          </View>

          {/* Dotted Divider */}
          <View style={styles.dottedDivider} />

          {/* Bottom Row */}
          <View style={styles.bottomRow}>
            <View style={styles.getVisaRow}>
              <Image
                source={require('../../assets/product_icon.png')}
                style={styles.productIcon}
                resizeMode="contain"
              />
              <Text style={styles.getVisaText}>{currentVisa.getDate}</Text>
            </View>

            <View style={styles.validityBadge}>
              <Text style={styles.validityText}>{currentVisa.validity}</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Visa Selection Modal - NOW passes currentSelections */}
      <VisaSelectionModal
        visible={modalVisible}
        onClose={handleModalClose}
        currentVisa={currentVisa}
        onVisaUpdate={handleVisaUpdate}
        currentSelections={currentSelections}
        onShowToast={onShowToast}
        countryName={countryName}
        isoCode2={isoCode2}
      />
    </View>
  );
};

export default VisaInfoCard;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: ScaleFont(28),
    paddingVertical: ScaleFont(10),
    marginVertical: ScaleFont(10),
  },
  cardContainer: {
    borderRadius: ScaleFont(12),
    borderWidth: ScaleFont(2),
    borderColor: '#F2F2F8',
    overflow: 'hidden',
    position: 'relative',
  },
  gradientTop: {
    position: 'absolute',
    top: ScaleFont(0),
    left: ScaleFont(0),
    right: ScaleFont(0),
    height: '45%',
    zIndex: 0,
  },
  contentWrapper: {
    padding: ScaleFont(16),
    zIndex: 1,
    backgroundColor: 'transparent',
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceText: {
    fontSize: ScaleFont(20),
    color: '#00366B',
    fontFamily: Fonts.PoppinsSemiBold,
  },
  editIconWrapper: {
    width: ScaleFont(28),
    height: ScaleFont(28),
    borderRadius: ScaleFont(100),
    alignItems: 'center',
    justifyContent: 'center',
  },
  penciletIcon: {
    width: ScaleFont(28),
    height: ScaleFont(28),
  },
  visaTypeWrapper: {
    marginTop: ScaleFont(4),
  },
  visaTypeText: {
    fontSize: ScaleFont(12),
    color: '#00366B',
    fontFamily: Fonts.PoppinsRegular,
  },
  subVisaInfoText: {
    fontSize: ScaleFont(12),
    color: '#00366B',
    fontFamily: Fonts.PoppinsRegular,
    marginTop: ScaleFont(2),
  },
  dottedDivider: {
    borderBottomColor: '#C7D7E6',
    borderBottomWidth: ScaleFont(1),
    borderStyle: 'dashed',
    marginVertical: ScaleFont(10),
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  getVisaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  productIcon: {
    width: ScaleFont(16),
    height: ScaleFont(16),
  },
  getVisaText: {
    color: '#07A654',
    marginLeft: ScaleFont(6),
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
  },
  validityBadge: {
    backgroundColor: '#E8F1FF',
    marginLeft: ScaleFont(60),
    borderTopLeftRadius: ScaleFont(20),
    borderBottomLeftRadius: ScaleFont(20),
    paddingHorizontal: ScaleFont(15),
    paddingVertical: ScaleFont(6),
    alignSelf: 'flex-end',
  },
  validityText: {
    color: '#003366',
    fontSize: ScaleFont(10),
    marginRight: ScaleFont(10),
    fontFamily: Fonts.PoppinsMedium,
  },
});
