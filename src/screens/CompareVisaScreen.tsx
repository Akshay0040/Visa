import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { ScaleFont } from '../common/ScaleFonts';
import { Fonts } from '../common/Fonts';
import { useTranslation } from 'react-i18next';
import { fetchVisaSkus, VisaSku } from '../services/visaSkuService';
import { Destination } from '../components/homescreen/RequestDestinationModal';
import { Modal } from 'react-native';
import { useApiLanguage } from '../hooks/useApiLanguage';
import Icon from 'react-native-vector-icons/MaterialIcons';

const { width } = Dimensions.get('window');

interface CompareVisaScreenParams {
  selectedCountry: Destination;
  selectedVisaSku?: VisaSku;
  selectedProcessingMode?: string;
}

const CompareVisaScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { selectedCountry } = (route.params as CompareVisaScreenParams) || {};
  const { t } = useTranslation();
  const currentLang = useApiLanguage();

  const [visaSkus, setVisaSkus] = useState<VisaSku[]>([]);
  const [filteredSkus, setFilteredSkus] = useState<VisaSku[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  
  // Filter states
  const [visaPurposeFilter, setVisaPurposeFilter] = useState<string>('All');
  const [processingSpeedFilter, setProcessingSpeedFilter] = useState<string>('All');
  
  // Modal states for filters
  const [showPurposeModal, setShowPurposeModal] = useState(false);
  const [showSpeedModal, setShowSpeedModal] = useState(false);

  // Get unique values for filters
  const visaPurposes = ['All', ...Array.from(new Set(visaSkus.map(sku => sku.visaPurpose)))];
  const processingSpeeds = ['All', ...Array.from(new Set(visaSkus.map(sku => sku.processingSpeed)))];

  // Fetch visa SKUs
  useEffect(() => {
    const loadVisaSkus = async () => {
      if (!selectedCountry?.code) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const skus = await fetchVisaSkus(selectedCountry.code, currentLang);
        setVisaSkus(skus);
        setFilteredSkus(skus);
      } catch (error) {
        console.error('Error loading visa SKUs:', error);
      } finally {
        setLoading(false);
      }
    };

    loadVisaSkus();
  }, [selectedCountry?.code, currentLang]);

  // Apply filters when they change
  useEffect(() => {
    let filtered = [...visaSkus];

    if (visaPurposeFilter !== 'All') {
      filtered = filtered.filter(sku => sku.visaPurpose === visaPurposeFilter);
    }

    if (processingSpeedFilter !== 'All') {
      filtered = filtered.filter(sku => sku.processingSpeed === processingSpeedFilter);
    }

    setFilteredSkus(filtered);
  }, [visaPurposeFilter, processingSpeedFilter, visaSkus]);

  // Calculate badges
  const getBadges = (sku: VisaSku): string[] => {
    const badges: string[] = [];
    
    // Best value (default SKU)
    if (sku.isDefault) {
      badges.push('Best value');
    }

    // Best price (lowest fees)
    const lowestPrice = Math.min(...filteredSkus.map(s => s.totalFees));
    if (sku.totalFees === lowestPrice) {
      badges.push('Best price');
    }

    // Fastest (lowest processing time)
    const fastestTime = Math.min(...filteredSkus.map(s => s.processingTime || s.getInDays));
    if ((sku.processingTime || sku.getInDays) === fastestTime) {
      badges.push('Fastest');
    }

    return badges;
  };

  // Handle select button
  const handleSelect = (sku: VisaSku) => {
    // Navigate back to CountryScreen with selected SKU
    // The CountryScreen can read these params using useRoute and update the visa info card
    navigation.navigate('CountryScreen' as never, {
      selectedCountry,
      selectedVisaSku: sku,
      selectedProcessingMode: sku.processingSpeed,
    } as never);
  };

  // Render table view
  const renderTableView = () => {
    if (filteredSkus.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No visa options match your filters</Text>
        </View>
      );
    }

    const attributes = [
      { key: 'stayDuration', label: 'Stay duration' },
      { key: 'entryType', label: 'Entry type' },
      { key: 'validityPeriod', label: 'Validity period' },
      { key: 'stayWindow', label: 'Stay window' },
      { key: 'getInDate', label: 'Get in days' },
      { key: 'totalFees', label: 'Total fees' },
    ];

    return (
      <ScrollView
        nestedScrollEnabled
        style={styles.tableOuterScroll}
        showsVerticalScrollIndicator={false}
      >
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={true}
          style={styles.tableContainer}
          contentContainerStyle={styles.tableContent}
        >
          <View>
            {/* Header Row */}
            <View style={styles.tableHeaderRow}>
            <View style={[styles.tableHeaderCell, styles.stickyColumn]}>
              <Text style={styles.tableHeaderText}></Text>
            </View>
            {filteredSkus.map((sku, index) => (
              <View key={sku.skuId} style={styles.tableHeaderCell}>
                <Text style={styles.visaPurposeText}>{sku.visaPurpose}</Text>
                <View style={styles.badgesContainer}>
                  {getBadges(sku).map((badge, idx) => (
                    <View key={idx} style={styles.badge}>
                      <Text style={styles.badgeText}>{badge}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </View>

          {/* Data Rows */}
          {attributes.map((attr) => (
            <View key={attr.key} style={styles.tableRow}>
              <View style={[styles.tableCell, styles.stickyColumn, styles.headerColumn]}>
                <Text style={styles.attributeLabel}>
                  {attr.label}
                  {attr.key === 'totalFees' && (
                    <Image
                      source={require('../assets/info.png')}
                      style={styles.infoIcon}
                    />
                  )}
                </Text>
              </View>
              {filteredSkus.map((sku) => (
                <View key={sku.skuId} style={styles.tableCell}>
                  {attr.key === 'totalFees' ? (
                    <View>
                      <Text style={styles.feesText}>{sku.totalFeesFormatted}</Text>
                      <Text style={styles.processingSpeedText}>{sku.processingSpeed}</Text>
                      {sku.processingSpeed.toLowerCase().includes('express') && (
                        <Image
                          source={require('../assets/hour_clock.png')}
                          style={styles.clockIcon}
                        />
                      )}
                    </View>
                  ) : (
                    <Text style={styles.attributeValue}>
                      {(sku as any)[attr.key]}
                    </Text>
                  )}
                </View>
              ))}
            </View>
          ))}

          {/* Select Buttons Row */}
          <View style={styles.tableRow}>
            <View style={[styles.tableCell, styles.stickyColumn]}></View>
            {filteredSkus.map((sku) => (
              <View key={sku.skuId} style={styles.tableCell}>
                <TouchableOpacity
                  style={styles.selectButton}
                  onPress={() => handleSelect(sku)}
                >
                  <Text style={styles.selectButtonText}>Select</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>
        </ScrollView>
      </ScrollView>
    );
  };

  // Render card view
  const renderCardView = () => {
    if (filteredSkus.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No visa options match your filters</Text>
        </View>
      );
    }

    return (
      <ScrollView
        style={styles.cardsContainer}
        contentContainerStyle={styles.cardsContent}
        showsVerticalScrollIndicator={false}
      >
        {filteredSkus.map((sku) => (
          <View key={sku.skuId} style={styles.card}>
            {/* Card Header */}
            <View style={styles.cardHeader}>
              <Text style={styles.cardVisaPurpose}>{sku.visaPurpose}</Text>
              <View style={styles.cardBadgesContainer}>
                {getBadges(sku).map((badge, idx) => (
                  <View key={idx} style={styles.badge}>
                    <Text style={styles.badgeText}>{badge}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Price and Processing Speed */}
            <View style={styles.cardPriceRow}>
              <Text style={styles.cardPrice}>{sku.totalFeesFormatted}</Text>
              <Text style={styles.cardProcessingSpeed}>{sku.processingSpeed}</Text>
            </View>

            {/* Attributes */}
            <View style={styles.cardAttributes}>
              <View style={styles.cardAttributeRow}>
                <Text style={styles.cardAttributeLabel}>Stay Duration</Text>
                <Text style={styles.cardAttributeValue}>{sku.stayDuration}</Text>
              </View>
              <View style={styles.cardAttributeRow}>
                <Text style={styles.cardAttributeLabel}>Entry Type</Text>
                <Text style={styles.cardAttributeValue}>{sku.entryType}</Text>
              </View>
              <View style={styles.cardAttributeRow}>
                <Text style={styles.cardAttributeLabel}>Validity Period</Text>
                <Text style={styles.cardAttributeValue}>{sku.validityPeriod}</Text>
              </View>
              <View style={styles.cardAttributeRow}>
                <Text style={styles.cardAttributeLabel}>Stay Window</Text>
                <Text style={styles.cardAttributeValue}>{sku.stayWindow}</Text>
              </View>
              <View style={styles.cardAttributeRow}>
                <Text style={styles.cardAttributeLabel}>Get in days</Text>
                <Text style={styles.cardAttributeValue}>{sku.getInDate}</Text>
              </View>
            </View>

            {/* Select Button */}
            <TouchableOpacity
              style={styles.cardSelectButton}
              onPress={() => handleSelect(sku)}
            >
              <Text style={styles.selectButtonText}>Select</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    );
  };

  // Render filter modal
  const renderFilterModal = (
    visible: boolean,
    onClose: () => void,
    options: string[],
    selected: string,
    onSelect: (value: string) => void,
    title: string
  ) => {
    if (!visible) return null;

    return (
      <TouchableOpacity
        style={styles.modal}
        activeOpacity={1}
        onPress={onClose}
      >
        <TouchableOpacity
          style={styles.modalContent}
          activeOpacity={1}
          onPress={(e) => e.stopPropagation()}
        >
          <Text style={styles.modalTitle}>{title}</Text>
          <ScrollView>
            {options.map((option) => (
              <TouchableOpacity
                key={option}
                style={[
                  styles.modalOption,
                  selected === option && styles.modalOptionSelected,
                ]}
                onPress={() => {
                  onSelect(option);
                  onClose();
                }}
              >
                <Text
                  style={[
                    styles.modalOptionText,
                    selected === option && styles.modalOptionTextSelected,
                  ]}
                >
                  {option}
                </Text>
                {selected === option && (
                  <Image
                    source={require('../assets/option_done.png')}
                    style={styles.modalCheckIcon}
                  />
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Image
            source={require('../assets/back_arrow.png')}
            style={styles.backIcon}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {t('Compare')} {selectedCountry?.name || ''} {t('small_visa')}
        </Text>
        <View style={styles.viewModeButtons}>
          <TouchableOpacity
            style={[
              styles.viewModeButton,
              viewMode === 'table' && styles.viewModeButtonActive,
            ]}
            onPress={() => setViewMode('table')}
          >
            <Icon
              name="view-list"
              size={ScaleFont(20)}
              color={viewMode === 'table' ? '#0080FF' : '#00366B'}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.viewModeButton,
              viewMode === 'cards' && styles.viewModeButtonActive,
            ]}
            onPress={() => setViewMode('cards')}
          >
            <Icon
              name="view-module"
              size={ScaleFont(20)}
              color={viewMode === 'cards' ? '#0080FF' : '#00366B'}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Filters - Sticky */}
      <View style={styles.filtersContainer}>
        <TouchableOpacity
          style={styles.filter}
          onPress={() => setShowPurposeModal(true)}
        >
          <View style={styles.filterLabelRow}>
            <Text style={styles.filterLabel}>Visa purpose</Text>
            <Image
              source={require('../assets/info.png')}
              style={styles.filterInfoIcon}
            />
          </View>
          <View style={styles.filterValueRow}>
            <Text style={styles.filterValue}>{visaPurposeFilter}</Text>
            <Image
              source={require('../assets/downArrow.png')}
              style={styles.filterArrow}
            />
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.filter}
          onPress={() => setShowSpeedModal(true)}
        >
          <View style={styles.filterLabelRow}>
            <Text style={styles.filterLabel}>Processing speed</Text>
            <Image
              source={require('../assets/info.png')}
              style={styles.filterInfoIcon}
            />
          </View>
          <View style={styles.filterValueRow}>
            <Text style={styles.filterValue}>{processingSpeedFilter}</Text>
            <Image
              source={require('../assets/downArrow.png')}
              style={styles.filterArrow}
            />
          </View>
        </TouchableOpacity>
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading visa options...</Text>
        </View>
      ) : (
        <View style={styles.contentContainer}>
          {viewMode === 'table' ? renderTableView() : renderCardView()}
        </View>
      )}

      {/* Filter Modals */}
      <Modal
        visible={showPurposeModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowPurposeModal(false)}
      >
        {renderFilterModal(
          showPurposeModal,
          () => setShowPurposeModal(false),
          visaPurposes,
          visaPurposeFilter,
          setVisaPurposeFilter,
          'Visa purpose'
        )}
      </Modal>
      <Modal
        visible={showSpeedModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowSpeedModal(false)}
      >
        {renderFilterModal(
          showSpeedModal,
          () => setShowSpeedModal(false),
          processingSpeeds,
          processingSpeedFilter,
          setProcessingSpeedFilter,
          'Processing speed'
        )}
      </Modal>
    </SafeAreaView>
  );
};

export default CompareVisaScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: ScaleFont(20),
    paddingVertical: ScaleFont(12),
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  backButton: {
    marginRight: ScaleFont(12),
  },
  backIcon: {
    width: ScaleFont(24),
    height: ScaleFont(24),
  },
  headerTitle: {
    flex: 1,
    fontSize: ScaleFont(18),
    fontFamily: Fonts.PoppinsSemiBold,
    color: '#00366B',
  },
  viewModeButtons: {
    flexDirection: 'row',
    gap: ScaleFont(8),
  },
  viewModeButton: {
    padding: ScaleFont(4),
    opacity: 0.5,
  },
  viewModeButtonActive: {
    opacity: 1,
  },
  filtersContainer: {
    flexDirection: 'row',
    paddingHorizontal: ScaleFont(20),
    paddingVertical: ScaleFont(12),
    gap: ScaleFont(12),
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  filter: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: ScaleFont(8),
    padding: ScaleFont(12),
  },
  filterLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: ScaleFont(4),
  },
  filterLabel: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: '#00366B',
    marginRight: ScaleFont(4),
  },
  filterInfoIcon: {
    width: ScaleFont(14),
    height: ScaleFont(14),
  },
  filterValueRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  filterValue: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsMedium,
    color: '#00366B',
  },
  filterArrow: {
    width: ScaleFont(12),
    height: ScaleFont(12),
  },
  contentContainer: {
    flex: 1,
  },
  tableOuterScroll: {
    flex: 1,
  },
  tableContainer: {
    flex: 1,
  },
  tableContent: {
    paddingVertical: ScaleFont(16),
  },
  tableHeaderRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  tableHeaderCell: {
    width: ScaleFont(180),
    padding: ScaleFont(12),
    backgroundColor: '#F7F9FC',
    borderRightWidth: 1,
    borderRightColor: '#E5E5E5',
  },
  stickyColumn: {
    backgroundColor: '#E9F3FF',
    zIndex: 10,
    elevation: 5,
  },
  headerColumn: {
    backgroundColor: '#E9F3FF',
  },
  tableHeaderText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsSemiBold,
    color: '#00366B',
  },
  visaPurposeText: {
    fontSize: ScaleFont(16),
    fontFamily: Fonts.PoppinsSemiBold,
    color: '#00366B',
    marginBottom: ScaleFont(4),
  },
  badgesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: ScaleFont(4),
  },
  badge: {
    backgroundColor: '#E8F1FF',
    paddingHorizontal: ScaleFont(8),
    paddingVertical: ScaleFont(4),
    borderRadius: ScaleFont(4),
    marginTop: ScaleFont(4),
  },
  badgeText: {
    fontSize: ScaleFont(10),
    fontFamily: Fonts.PoppinsMedium,
    color: '#0080FF',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  tableCell: {
    width: ScaleFont(180),
    padding: ScaleFont(12),
    backgroundColor: '#fff',
    borderRightWidth: 1,
    borderRightColor: '#E5E5E5',
    justifyContent: 'center',
  },
  attributeLabel: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: '#00366B',
  },
  infoIcon: {
    width: ScaleFont(14),
    height: ScaleFont(14),
    marginLeft: ScaleFont(4),
  },
  attributeValue: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: '#00366B',
  },
  feesText: {
    fontSize: ScaleFont(16),
    fontFamily: Fonts.PoppinsSemiBold,
    color: '#00366B',
  },
  processingSpeedText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: '#00366B',
    marginTop: ScaleFont(4),
  },
  clockIcon: {
    width: ScaleFont(14),
    height: ScaleFont(14),
    marginTop: ScaleFont(4),
  },
  selectButton: {
    backgroundColor: '#0080FF',
    paddingVertical: ScaleFont(10),
    paddingHorizontal: ScaleFont(20),
    borderRadius: ScaleFont(8),
    alignItems: 'center',
  },
  selectButtonText: {
    fontSize: ScaleFont(14),
    fontFamily: Fonts.PoppinsSemiBold,
    color: '#fff',
  },
  cardsContainer: {
    flex: 1,
  },
  cardsContent: {
    padding: ScaleFont(16),
    gap: ScaleFont(16),
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: ScaleFont(12),
    borderWidth: 1,
    borderColor: '#F2F2F8',
    padding: ScaleFont(16),
    marginBottom: ScaleFont(12),
  },
  cardHeader: {
    marginBottom: ScaleFont(12),
  },
  cardVisaPurpose: {
    fontSize: ScaleFont(18),
    fontFamily: Fonts.PoppinsSemiBold,
    color: '#00366B',
    marginBottom: ScaleFont(8),
  },
  cardBadgesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: ScaleFont(6),
  },
  cardPriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: ScaleFont(16),
    paddingBottom: ScaleFont(12),
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
    borderStyle: 'dashed',
  },
  cardPrice: {
    fontSize: ScaleFont(20),
    fontFamily: Fonts.PoppinsSemiBold,
    color: '#00366B',
  },
  cardProcessingSpeed: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: '#00366B',
  },
  cardAttributes: {
    gap: ScaleFont(12),
    marginBottom: ScaleFont(16),
  },
  cardAttributeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cardAttributeLabel: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: '#00366B',
    flex: 1,
  },
  cardAttributeValue: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsMedium,
    color: '#00366B',
    flex: 1,
    textAlign: 'right',
  },
  cardSelectButton: {
    backgroundColor: '#0080FF',
    paddingVertical: ScaleFont(12),
    borderRadius: ScaleFont(8),
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: ScaleFont(40),
  },
  emptyText: {
    fontSize: ScaleFont(16),
    fontFamily: Fonts.PoppinsRegular,
    color: '#666',
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: ScaleFont(16),
    fontFamily: Fonts.PoppinsRegular,
    color: '#666',
  },
  modal: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: ScaleFont(20),
    borderTopRightRadius: ScaleFont(20),
    maxHeight: '50%',
    paddingTop: ScaleFont(20),
  },
  modalTitle: {
    fontSize: ScaleFont(18),
    fontFamily: Fonts.PoppinsSemiBold,
    color: '#00366B',
    paddingHorizontal: ScaleFont(20),
    marginBottom: ScaleFont(16),
  },
  modalOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: ScaleFont(20),
    paddingVertical: ScaleFont(16),
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F8',
  },
  modalOptionSelected: {
    backgroundColor: '#F7F9FC',
  },
  modalOptionText: {
    fontSize: ScaleFont(16),
    fontFamily: Fonts.PoppinsRegular,
    color: '#00366B',
  },
  modalOptionTextSelected: {
    fontFamily: Fonts.PoppinsSemiBold,
  },
  modalCheckIcon: {
    width: ScaleFont(20),
    height: ScaleFont(20),
  },
});

