import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Platform } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import VisaSelectionModal from './VisaSelectionModal';
import { useTranslation } from 'react-i18next';
import IcDivider from '../../assets/svg/ic_divider.svg'
import { Images } from '../../assets/images';
import { AppColors } from '../../common/Colors';
import { trackEvent } from '../../analytics/tracker';
import { EventConstants } from '../../common/EventsConstant';
import type { PdpVisaOption } from '../../services/b2cTypes';

interface VisaDetails {
  price: string;
  visaType: string;
  getDate: string;
  validity: string;
  processingTime: string;
  stayValidity?: string;
  skuId?: string;
  skuCode?: string;
  purposeCode?: string;
  mode?: string;
  isPrimary?: boolean;
  inclusions?: unknown[];
  exclusions?: unknown[];
}

interface Props {
  price: string;
  visaType: string;
  getDate: string;
  validity: string;
  stayValidity: string;
  skuId?: string;
  skuCode?: string;
  purposeCode?: string;
  mode?: string;
  isPrimary?: boolean;
  inclusions?: unknown[];
  exclusions?: unknown[];
  pdpOptions?: PdpVisaOption[];
  onVisaUpdate?: (visa: VisaDetails) => void;
  onShowToast?: () => void;
  countryName: string;
  code: string;
  setToastVisible: (visible: boolean) => void;
  setToastMessage: (message: string) => void;
}

const VisaInfoCard: React.FC<Props> = ({
  price,
  visaType,
  getDate,
  validity,
  stayValidity,
  skuId,
  skuCode,
  purposeCode,
  mode,
  isPrimary,
  inclusions,
  exclusions,
  pdpOptions,
  onVisaUpdate,
  onShowToast,
  countryName,
  code,
  setToastVisible,
  setToastMessage
}) => {
  const [modalVisible, setModalVisible] = useState(false);
    const { t } = useTranslation();
  
	  const [currentVisa, setCurrentVisa] = useState<VisaDetails>({
	    price,
	    visaType,
	    getDate,
	    validity,
	    stayValidity,
      processingTime: '3 days',
      skuId,
      skuCode,
      purposeCode,
      mode,
      isPrimary,
      inclusions,
      exclusions,
	  });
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

  useEffect(() => {
    const nextVisa: VisaDetails = {
      price,
      visaType,
      getDate,
      validity,
      stayValidity,
      processingTime: currentVisa.processingTime || '3 days',
      skuId,
      skuCode,
      purposeCode,
      mode,
      isPrimary,
      inclusions,
      exclusions,
    };
    setCurrentVisa(nextVisa);
    setCurrentSelections(parseVisaToSelections(nextVisa));
  }, [
    price,
    visaType,
    getDate,
    validity,
    stayValidity,
    skuCode,
    skuId,
    purposeCode,
    mode,
    isPrimary,
    inclusions,
    exclusions,
  ]);

	  const handleEditPress = async () => {
	    await trackEvent(EventConstants.VISA_CHANGE_OPEN, {
	      sku_id: currentVisa.skuCode || currentVisa.skuId || '',
	      destination: countryName,
	    });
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
	    if (visa.purposeCode) {
	      selections.purpose = visa.purposeCode;
	    } else if (visaTypeLower.includes('tourist')) {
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

  return (
    <View style={styles.container}>
      <View style={styles.cardContainer}>
        {/* Gradient only at top section */}
        <LinearGradient
          colors={[AppColors.blue_039, AppColors.white_018, AppColors.white]}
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
                source={require('../../assets/pencil.png')}
                style={styles.penciletIcon}
                resizeMode="contain"
              />
               <Text style={styles.editVisa}>{t('change_visa')}</Text>
            </TouchableOpacity>
          </View>

          {/* Visa type + Stay Validity */}
          <View style={styles.visaTypeWrapper}>
            {currentVisa.visaType && (
              <View style={styles.visaTypeTextContainer}>
                {[
                  ...currentVisa.visaType
                    .split('•')
                    .map(val => val.trim())
                    .filter(Boolean),

                  ...(currentVisa.stayValidity ? [currentVisa.stayValidity] : []),
                ].map((item, index) => (
                  <Text key={index} style={styles.visaTypeText}>
                    {index === 0 ? item : ` • ${item}`}
                  </Text>
                ))}
              </View>
            )}
          </View>

          {/* Dotted Divider */}
          <IcDivider height={1} style={styles.dottedDivider} />

          {/* Bottom Row */}
          <View style={styles.bottomRow}>
            <View style={styles.getVisaRow}>
              <Image
                source={Images.productIcon}
                style={styles.productIcon}
                resizeMode="contain"
              />
              <Text style={styles.getVisaText}>{currentVisa.getDate}</Text>
            </View>

            {!!currentVisa.validity && (
              <View style={styles.validityBadge}>
                <Text style={styles.validityText} numberOfLines={2}>
                  {currentVisa.validity}
                </Text>
              </View>
            )}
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
        isoCode2={code}
        pdpOptions={pdpOptions}
        setToastVisible={setToastVisible}
        setToastMessage={setToastMessage}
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
    borderColor: AppColors.blue_007,
    overflow: 'hidden',
    position: 'relative',
  },
  editVisa: {
    fontSize: ScaleFont(12),
    color: AppColors.blue_015,
    fontFamily: Fonts.PoppinsMedium,
    marginStart:ScaleFont(8),
    fontWeight: '500',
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
    padding: ScaleFont(14),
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
    color: AppColors.blue_003,
    fontFamily: Fonts.PoppinsSemiBold,
  },
  editIconWrapper: {
    borderRadius: ScaleFont(100),
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection:'row'
  },
  penciletIcon: {
    width: ScaleFont(12),
    height: ScaleFont(12),
  },
  visaTypeWrapper: {
    marginTop: ScaleFont(8),
  },
  visaTypeTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  visaTypeText: {
    fontSize: ScaleFont(12),
    color: AppColors.blue_003,
    fontFamily: Fonts.PoppinsRegular,
    fontWeight: '400',
  },
  subVisaInfoText: {
    fontSize: ScaleFont(12),
    color: AppColors.blue_003,
    fontFamily: Fonts.PoppinsRegular,
    marginTop: ScaleFont(Platform.OS === 'ios' ? 6 : 2),
  },
  dottedDivider: {
    width: '100%',
    maxHeight: 1,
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
    color: AppColors.green_002,
    marginLeft: ScaleFont(8),
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
  },
  validityBadge: {
    backgroundColor: AppColors.blue_040,
    marginLeft: ScaleFont(12),
    borderTopLeftRadius: ScaleFont(20),
    borderBottomLeftRadius: ScaleFont(20),
    paddingLeft: ScaleFont(12),
    paddingRight: ScaleFont(14),
    paddingVertical: ScaleFont(4),
    alignSelf: 'flex-end',
    maxWidth: ScaleFont(170),

  },
  validityText: {
    color: AppColors.blue_041,
    fontSize: ScaleFont(10),
    marginRight: ScaleFont(10),
    fontFamily: Fonts.PoppinsRegular,
  },
});
