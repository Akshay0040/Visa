import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Image,
  I18nManager,
  TextInput,
  ScrollView,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import ApplicationCard, {
  type ApplicationCardData,
  type CTAConfig,
} from './ApplicationCard';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import { RootStackParamList } from '../../navigations/AppNavigator';
import { Images } from '../../assets/images';

export const getHistoryHeaderPaddingTop = (
  platformOS: typeof Platform.OS = Platform.OS,
) => (platformOS === 'ios' ? ScaleFont(30) : ScaleFont(40));

type HistoryStatus = 'visa_issued' | 'visa_rejected';

interface HistoryApplication {
  id: string;
  linkedApplicationId: string;
  destination: string;
  countryCode: string;
  visaType: string;
  stayInfo: string;
  entryInfo: string;
  validity: string;
  applicantName: string;
  status: HistoryStatus;
  statusLabel: string;
  appliedOn: string;
  issuedOn?: string;
  stepsCompleted: number;
  totalSteps: number;
  progressLabelText: string;
}

type HistoryNavigation = NativeStackNavigationProp<
  RootStackParamList,
  'History'
>;

const History = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<HistoryNavigation>();

  const [search, setSearch] = useState('');

  const historyData = useMemo<HistoryApplication[]>(
    () => [
      {
        id: 'history-uae-visa',
        linkedApplicationId: 'applied-issued',
        destination: 'United Arab Emirates',
        countryCode: 'ae',
        visaType: 'Tourist e-Visa',
        stayInfo: '30 days stay',
        entryInfo: 'Single entry',
        validity: '90 days within 180 days (rolling)',
        applicantName: 'John Doe',
        status: 'visa_issued',
        statusLabel: 'Visa Issued',
        appliedOn: '25 Oct 2025',
        issuedOn: '28 Oct 2025',
        stepsCompleted: 6,
        totalSteps: 6,
        progressLabelText: 'Application approved',
      },
    ],
    [],
  );

  const filteredHistory = useMemo(() => {
    if (!search.trim()) {
      return historyData;
    }
    const query = search.trim().toLowerCase();
    return historyData.filter(
      entry =>
        entry.destination.toLowerCase().includes(query) ||
        entry.applicantName.toLowerCase().includes(query),
    );
  }, [historyData, search]);

  const convertToCardData = (
    historyApp: HistoryApplication,
  ): ApplicationCardData => {
    return {
      id: historyApp.id,
      destination: historyApp.destination,
      countryCode: historyApp.countryCode,
      visaType: historyApp.visaType,
      stayInfo: historyApp.stayInfo,
      entryInfo: historyApp.entryInfo,
      validity: historyApp.validity,
      applicantName: historyApp.applicantName,
      journeyStage: 'history',
      status: historyApp.status,
      statusChipLabel: historyApp.statusLabel,
      progressLabelText: historyApp.progressLabelText,
      progressLabelPosition: 'end',
      leftDateLabel: 'Applied on:',
      leftDateValue: historyApp.appliedOn,
      ctas: [
        {
          id: 'view-details',
          label: 'View details',
          variant: 'primary',
          type: 'viewDetails',
        } as CTAConfig,
      ],
    };
  };

  const handleCtaPress = (cta: CTAConfig, application: ApplicationCardData) => {
    const historyApp = historyData.find(app => app.id === application.id);
    if (historyApp && cta.type === 'viewDetails') {
      navigation.navigate('ApplicationProgress', {
        applicationId: historyApp.linkedApplicationId,
      });
    }
  };

  return (
    <View style={styles.container}>
      {/* Top Shadow */}
      <LinearGradient
        colors={['#E9F2F6', 'rgba(230,242,255,0.6)', 'rgba(230,242,255,0)']}
        style={styles.topShadow}
      />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          testID="back-button"
          onPress={() => navigation.goBack()}
        >
          <Image
            testID="language-back-icon"
            source={Images.arrowLeftIcon}
            style={[
              styles.icon,
              I18nManager.isRTL && { transform: [{ scaleX: -1 }] },
            ]}
          />
        </TouchableOpacity>

        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>{t('history')}</Text>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder={t('search_by_country_or_applicant_name')}
          placeholderTextColor="#B5B5B5"
          value={search}
          onChangeText={setSearch}
        />
        <Image
          source={require('../../assets/search.png')}
          style={styles.searchIcon}
        />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollArea}
      >
        {filteredHistory.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateTitle}>No records found</Text>
            <Text style={styles.emptyStateText}>
              Try searching for another destination or applicant.
            </Text>
          </View>
        ) : (
          filteredHistory.map(historyApp => (
            <ApplicationCard
              key={historyApp.id}
              application={convertToCardData(historyApp)}
              onCtaPress={handleCtaPress}
            />
          ))
        )}
      </ScrollView>
    </View>
  );
};

export default History;

// ===================== styles ===========================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingVertical: ScaleFont(10),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: getHistoryHeaderPaddingTop(),
    paddingBottom: ScaleFont(16),
    backgroundColor: 'transparent',
    zIndex: 2,
    paddingHorizontal: ScaleFont(28),
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: ScaleFont(16),
    textAlign: 'center',
    fontFamily: Fonts.PoppinsMedium,
    color: '#00366B',
  },
  topShadow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: ScaleFont(120),
    zIndex: 1,
  },
  icon: {
    width: ScaleFont(24),
    height: ScaleFont(24),
    resizeMode: 'contain',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: ScaleFont(20),
    paddingHorizontal: ScaleFont(12),
    paddingVertical: Platform.OS === 'ios' ? ScaleFont(15) : ScaleFont(5),
    borderRadius: ScaleFont(14),
    borderWidth: ScaleFont(2),
    borderColor: '#F2F2F8',
    backgroundColor: 'transparent',
    zIndex: 2,
    marginHorizontal: ScaleFont(28),
  },
  searchIcon: {
    width: ScaleFont(16),
    height: ScaleFont(16),
    resizeMode: 'contain',
  },
  searchInput: {
    flex: 1,
    fontSize: ScaleFont(12),
    color: '#00366B',
    fontFamily: Fonts.PoppinsRegular,
  },
  scrollArea: {
    paddingBottom: ScaleFont(10),
  },
  emptyState: {
    paddingVertical: ScaleFont(80),
    alignItems: 'center',
  },
  emptyStateTitle: {
    fontFamily: Fonts.PoppinsSemiBold,
    fontSize: ScaleFont(14),
    color: '#00366B',
    marginBottom: ScaleFont(8),
  },
  emptyStateText: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(12),
    color: '#7B8794',
    textAlign: 'center',
  },
});
