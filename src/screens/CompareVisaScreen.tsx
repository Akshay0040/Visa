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
import { ScaleFont } from '../common/ScaleFonts';
import { Fonts } from '../common/Fonts';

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
        {/* {infoIcon && <Text style={styles.infoIcon}>ⓘ</Text>} */}
        <Image
          source={require('../assets/info.png')}
          style={styles.info}
          resizeMode="contain"
        />
      </View>
      <TouchableOpacity style={styles.dropdown} onPress={onPress}>
        <Text style={styles.dropdownText}>{value}</Text>
        {/* <Text style={styles.dropdownArrow}>▼</Text> */}
        <Image
          source={require('../assets/downArrow.png')}
          style={styles.downArrow}
          resizeMode="contain"
        />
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
          {/* <TouchableOpacity style={styles.cardSelectButton}>
            <Text style={styles.cardSelectButtonText}>Select</Text>
          </TouchableOpacity> */}
          <TouchableOpacity
            style={[
              styles.cardSelectButton,
              {
                backgroundColor: "#0080FF",
                borderColor: "#0868cf",
              },
            ]}
          // onPress={() => handleVerify(otp.join(''))}
          >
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
  info: {
    height: 15,
    width: 15,

  },
  downArrow: {
    height: 10,
    width: 10,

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
    // shadowOffset: { width: 0, height: 2 },
    // shadowOpacity: 0.1,
    // shadowRadius: 4,
    // elevation: 3,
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
    fontWeight: '500',
  },
  priceContainer: {
    // alignItems: 'flex-end',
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
    borderBottomWidth: ScaleFont(6),
    elevation: ScaleFont(3),
    alignItems: 'center',
    marginBottom: ScaleFont(40),
    marginTop: 'auto',
  },
  cardSelectButtonText: {
    color: '#FFFFFF',
    fontSize: ScaleFont(10),
   fontFamily:Fonts.PoppinsMedium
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