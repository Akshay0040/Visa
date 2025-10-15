import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Modal,
  Dimensions,
  ScrollView,
  Image,
} from 'react-native';
import { Fonts } from '../../common/Fonts';
import { ScaleFont } from '../../common/ScaleFonts';
import visaInfo from '../../data/visaInfo.json';
import LinearGradient from 'react-native-linear-gradient';

const { width: screenWidth } = Dimensions.get('window');

interface ProcessingOption {
  id: string;
  type: string;
  price: string;
  deliveryTime: string;
  icon: string | null;
}

interface StickyApplyNowBarProps {
  optionsCount?: number;
  onOptionSelect?: (option: ProcessingOption) => void;
  onApplyNow?: () => void;
}

const StickyApplyNowBar: React.FC<StickyApplyNowBarProps> = ({
  optionsCount = 2,
  onOptionSelect,
  onApplyNow,
}) => {
  const initialOptions: ProcessingOption[] =
    (visaInfo.processingOptions as ProcessingOption[]) || [];

  const [options, setOptions] = useState<ProcessingOption[]>(initialOptions);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);

  const visibleOptions = options.slice(0, optionsCount);

  const handleOptionSelect = (option: ProcessingOption) => {
    setSelectedOption(option.id);
    onOptionSelect?.(option);
  };

  const handleApplyNow = () => {
    if (selectedOption) {
      const option = options.find(opt => opt.id === selectedOption);
      if (option) onOptionSelect?.(option);
    }
    onApplyNow?.();
  };

  const openModal = () => setIsModalVisible(true);
  const closeModal = () => setIsModalVisible(false);

  const renderRadioButton = (isSelected: boolean) => (
    <View
      style={[
        styles.radioButton,
        isSelected
          ? styles.radioButtonSelected
          : { borderColor: '#D4D4D4', backgroundColor: '#E8E8E8' },
      ]}
    >
      {isSelected && <View style={styles.radioButtonInner} />}
    </View>
  );

  const renderIcon = (iconUrl: string | null) => {
    if (!iconUrl) return null;
    return (
      <Image
        source={{ uri: iconUrl }}
        style={styles.optionIconImage}
        resizeMode="contain"
      />
    );
  };

  const renderSingleOption = () => {
    const option = visibleOptions[0];
    return (
      <View>
        <Text style={styles.optionDeliveryTime}>{option.deliveryTime}</Text>
        <TouchableOpacity
          style={styles.applyNowButton}
          onPress={handleApplyNow}
        >
          <Text style={styles.applyNowButtonText}>
            Apply Now with {option.price}
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderTwoOptions = () => (
    <View style={styles.twoOptionsContainer}>
      <View style={styles.optionsRow}>
        {visibleOptions.map(option => (
          <TouchableOpacity
            key={option.id}
            activeOpacity={0.8}
            onPress={() => handleOptionSelect(option)}
          >
            <LinearGradient
              colors={
                selectedOption === option.id
                  ? ['#D536F6', '#75ECF3']
                  : ['#F8F9FA', '#F8F9FA']
              }
              style={[
                styles.optionCard,
                selectedOption === option.id && { padding: ScaleFont(2) },
              ]}
            >
              {selectedOption === option.id ? (
                <LinearGradient
                  colors={['#D6E9ED', '#BADEF4', '#CDD2ED', '#E2E1F0']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.optionCardInner}
                >
                  <View style={{ flex: 1 }}>
                    <View style={styles.optionHeader}>
                      <LinearGradient
                        colors={['#D536F6', '#75ECF3']}
                        style={styles.checkIcon}
                      >
                        <Text
                          style={{ color: '#fff', fontSize: ScaleFont(10) }}
                        >
                          ✓
                        </Text>
                      </LinearGradient>
                      <Text style={styles.optionType}>{option.type}</Text>
                      {renderIcon(option.icon)}
                    </View>
                    <View style={styles.optionDetails}>
                      <Text style={styles.optionPrice}>{option.price}</Text>
                      <Text style={styles.optionDeliveryTime}>
                        {option.deliveryTime}
                      </Text>
                    </View>
                  </View>
                </LinearGradient>
              ) : (
                <View style={styles.optionCardInner}>
                  <View style={styles.optionHeader}>
                    {renderRadioButton(false)}
                    <Text style={styles.optionType}>{option.type}</Text>
                    {renderIcon(option.icon)}
                  </View>
                  <View style={styles.optionDetails}>
                    <Text style={styles.optionPrice}>{option.price}</Text>
                    <Text style={styles.optionDeliveryTime}>
                      {option.deliveryTime}
                    </Text>
                  </View>
                </View>
              )}
            </LinearGradient>
          </TouchableOpacity>
        ))}
      </View>

      {options.length > 2 && (
        <TouchableOpacity style={styles.seeMoreButton} onPress={openModal}>
          <Text style={styles.seeMoreButtonText}>See more options</Text>
        </TouchableOpacity>
      )}

      {selectedOption && (
        <TouchableOpacity style={styles.proceedButton} onPress={handleApplyNow}>
          <Text style={styles.proceedButtonText}>
            Apply now with{' '}
            {options.find(opt => opt.id === selectedOption)?.price}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );

  const renderMultipleOptions = () => (
    <View style={styles.multipleOptionsContainer}>
      <TouchableOpacity style={styles.seeAllButton} onPress={openModal}>
        <Text style={styles.seeAllButtonText}>See all options</Text>
      </TouchableOpacity>
    </View>
  );

  const renderModal = () => (
    <Modal
      visible={isModalVisible}
      transparent
      animationType="slide"
      onRequestClose={closeModal}
    >
      <View style={styles.modalOverlay}>
        <TouchableOpacity style={styles.closeButton} onPress={closeModal}>
          <Text style={styles.closeButtonText}>✕</Text>
        </TouchableOpacity>
        <View style={styles.modalContainer}>
          <ScrollView style={styles.modalContent}>
            <View style={styles.modalOptionsGrid}>
              {options.map(option => (
                <TouchableOpacity
                  key={option.id}
                  activeOpacity={0.8}
                  onPress={() => {
                    handleOptionSelect(option);
                    setOptions(prev => [
                      option,
                      ...prev.filter(o => o.id !== option.id),
                    ]);
                    closeModal();
                  }}
                >
                  <LinearGradient
                    colors={
                      selectedOption === option.id
                        ? ['#D536F6', '#75ECF3']
                        : ['#F8F9FA', '#F8F9FA']
                    }
                    style={[
                      styles.optionCard,
                      selectedOption === option.id && { padding: ScaleFont(2) },
                    ]}
                  >
                    {selectedOption === option.id ? (
                      <LinearGradient
                        colors={['#D6E9ED', '#BADEF4', '#CDD2ED', '#E2E1F0']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.optionCardInner}
                      >
                        <View style={{ flex: 1 }}>
                          <View style={styles.optionHeader}>
                            <LinearGradient
                              colors={['#D536F6', '#75ECF3']}
                              style={styles.checkIcon}
                            >
                              <Text
                                style={{ color: '#fff', fontSize: ScaleFont(10) }}
                              >
                                ✓
                              </Text>
                            </LinearGradient>
                            <Text style={styles.optionType}>{option.type}</Text>
                            {renderIcon(option.icon)}
                          </View>
                          <View style={styles.optionDetails}>
                            <Text style={styles.optionPrice}>{option.price}</Text>
                            <Text style={styles.optionDeliveryTime}>
                              {option.deliveryTime}
                            </Text>
                          </View>
                        </View>
                      </LinearGradient>
                    ) : (
                      <View style={styles.optionCardInner}>
                        <View style={styles.optionHeader}>
                          {renderRadioButton(false)}
                          <Text style={styles.optionType}>{option.type}</Text>
                          {renderIcon(option.icon)}
                        </View>
                        <View style={styles.optionDetails}>
                          <Text style={styles.optionPrice}>{option.price}</Text>
                          <Text style={styles.optionDeliveryTime}>
                            {option.deliveryTime}
                          </Text>
                        </View>
                      </View>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  const renderContent = () => {
    if (visibleOptions.length === 1) return renderSingleOption();
    else if (visibleOptions.length === 2) return renderTwoOptions();
    else return renderMultipleOptions();
  };

  return (
    <View style={styles.container}>
      {renderContent()}
      {renderModal()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderWidth: ScaleFont(1),
    borderColor: '#E6F2FF',
    paddingHorizontal: ScaleFont(20),
    paddingVertical: ScaleFont(16),
    paddingBottom: ScaleFont(20),
  },
  optionPrice: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: '#00366B',
    marginRight: ScaleFont(12),
  },
  optionDeliveryTime: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(10),
    color: '#07A654',
    textAlign: 'center',
  },
  applyNowButton: {
    backgroundColor: '#0080FF',
    paddingHorizontal: ScaleFont(32),
    paddingVertical: ScaleFont(12),
    borderRadius: ScaleFont(10),
    marginTop: ScaleFont(8),
  },
  applyNowButtonText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(14),
    color: '#FFFFFF',
    textAlign: 'center',
  },
  twoOptionsContainer: { alignItems: 'center' },
  optionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  optionCard: {
    borderRadius: ScaleFont(8),
    width: (screenWidth - ScaleFont(60)) / 2,
    marginBottom: ScaleFont(12),
  },
  optionCardInner: {
    borderRadius: ScaleFont(6),
    paddingHorizontal: ScaleFont(8),
    paddingVertical: ScaleFont(6),
    backgroundColor: '#F8F9FA',
  },
  checkIcon: {
    width: ScaleFont(15),
    height: ScaleFont(15),
    borderRadius: ScaleFont(10),
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: ScaleFont(8),
  },
  optionType: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: '#00366B',
    marginLeft: ScaleFont(8),
    flex: 1,
  },
  optionIcon: { fontSize: ScaleFont(18), marginLeft: ScaleFont(4) },
  optionDetails: { flexDirection: 'row', alignItems: 'center' },
  proceedButton: {
    width: '100%',
    backgroundColor: '#0080FF',
    paddingHorizontal: ScaleFont(32),
    paddingVertical: ScaleFont(12),
    borderRadius: ScaleFont(10),
    marginBottom: ScaleFont(10),
    marginTop: ScaleFont(8),
  },
  proceedButtonText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(14),
    color: '#FFFFFF',
    textAlign: 'center',
  },
  seeMoreButton: { paddingBottom: ScaleFont(6), paddingTop: ScaleFont(4) },
  seeMoreButtonText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: '#0080FF',
  },
  multipleOptionsContainer: { alignItems: 'center' },
  seeAllButton: {
    backgroundColor: '#0080FF',
    paddingHorizontal: ScaleFont(32),
    paddingVertical: ScaleFont(12),
    borderRadius: ScaleFont(25),
  },
  seeAllButtonText: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(16),
    color: '#FFFFFF',
  },
  radioButton: {
    width: ScaleFont(14),
    height: ScaleFont(14),
    borderRadius: ScaleFont(10),
    borderWidth: ScaleFont(1),
    borderColor: '#CED4DA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioButtonSelected: { borderColor: '#0080FF' },
  radioButtonInner: {
    width: ScaleFont(10),
    height: ScaleFont(10),
    borderRadius: ScaleFont(5),
    backgroundColor: '#0080FF',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: ScaleFont(30),
    borderTopRightRadius: ScaleFont(30),
    maxHeight: '80%',
    paddingTop: ScaleFont(30),
  },
  closeButton: {
    alignSelf: 'center',
    width: ScaleFont(35),
    height: ScaleFont(35),
    borderRadius: ScaleFont(20),
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: ScaleFont(10),
  },
  closeButtonText: {
    fontFamily: Fonts.PoppinsBold,
    fontSize: ScaleFont(16),
    color: '#000000',
  },
  modalContent: { paddingHorizontal: ScaleFont(20) },
  modalOptionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  optionIconImage: {
    width: ScaleFont(18),
    height: ScaleFont(18),
  },
});

export default StickyApplyNowBar;
