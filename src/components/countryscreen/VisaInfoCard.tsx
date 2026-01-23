import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Platform } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import VisaSelectionModal from './VisaSelectionModal';
import { useTranslation } from 'react-i18next';
import IcDivider from '../../assets/svg/ic_divider.svg'

interface VisaDetails {
  price: string;
  visaType: string;
  getDate: string;
  validity: string;
  processingTime: string;
  stayValidity: string;
}

interface Props {
  price: string;
  visaType: string;
  getDate: string;
  validity: string;
  stayValidity: string;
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
                source={require('../../assets/pencil.png')}
                style={styles.penciletIcon}
                resizeMode="contain"
              />
               <Text style={styles.editVisa}>{t('change_visa')}</Text>
            </TouchableOpacity>
          </View>

          {/* Visa type + Stay Validity */}
          <View style={styles.visaTypeWrapper}>
            {
              currentVisa.visaType && currentVisa.visaType.includes('•') && (
                <View style={styles.visaTypeTextContainer}>
                  {
                    currentVisa.visaType.split('•').map(val => val.trim()).map((visaTypeItem, index, arr) => {
                      return (
                        <>
                          <Text style={styles.visaTypeText}>{visaTypeItem}</Text>
                          {
                            arr.length - 1 !== index ? (
                              <Text style={styles.visaTypeText}>{'•'}</Text>
                            ) : null
                          }
                        </>
                      )
                    })
                  }
                </View>
              )
            }
            {currentVisa.stayValidity ? (
              <Text style={styles.subVisaInfoText}>
                {currentVisa.stayValidity}
              </Text>
            ) : null}
          </View>

          {/* Dotted Divider */}
          <IcDivider height={1} style={styles.dottedDivider} />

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
        isoCode2={code}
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
    borderColor: '#F2F2F8',
    overflow: 'hidden',
    position: 'relative',
  },
  editVisa: {
    fontSize: ScaleFont(12),
    color: '#0080FF',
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
    color: '#00366B',
    fontFamily: Fonts.PoppinsSemiBold,
  },
  editIconWrapper: {
    // width: ScaleFont(38),
    // height: ScaleFont(28),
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
    gap: 8,
  },
  visaTypeText: {
    fontSize: ScaleFont(12),
    color: '#00366B',
    fontFamily: Fonts.PoppinsRegular,
    fontWeight: '400',
  },
  subVisaInfoText: {
    fontSize: ScaleFont(12),
    color: '#00366B',
    fontFamily: Fonts.PoppinsRegular,
    marginTop: ScaleFont(Platform.OS === 'ios' ? 4 : 0),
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
    color: '#07A654',
    marginLeft: ScaleFont(8),
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
  },
  validityBadge: {
    backgroundColor: '#E8F1FF',
    marginLeft: ScaleFont(40),
    borderTopLeftRadius: ScaleFont(20),
    borderBottomLeftRadius: ScaleFont(20),
    paddingLeft: ScaleFont(12),
    paddingRight: ScaleFont(14),
    paddingVertical: ScaleFont(4),
    alignSelf: 'flex-end',

  },
  validityText: {
    color: '#003366',
    fontSize: ScaleFont(10),
    marginRight: ScaleFont(10),
    fontFamily: Fonts.PoppinsMedium,
  },
});