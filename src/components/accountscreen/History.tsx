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
import Icon from 'react-native-vector-icons/Ionicons';
import { ScaleFont } from '../../common/ScaleFonts';
import { Fonts } from '../../common/Fonts';
import { RootStackParamList } from '../../navigations/AppNavigator';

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

const STATUS_COLOR_MAP: Record<HistoryStatus, string> = {
  visa_issued: '#1FAB5D',
  visa_rejected: '#D44333',
};

const getStatusChipStyle = (status: HistoryStatus) => {
  if (status === 'visa_rejected') {
    return { backgroundColor: '#FEECEC', color: '#B12626' };
  }
  return { backgroundColor: '#E9F7EF', color: '#1E7C4D' };
};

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
        statusLabel: 'Application approved',
        appliedOn: '25 Oct 2025',
        issuedOn: '28 Oct 2025',
        stepsCompleted: 6,
        totalSteps: 6,
        progressLabelText: 'Visa issued',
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

  const handleViewDetails = (application: HistoryApplication) => {
    navigation.navigate('ApplicationProgress', {
      applicationId: application.linkedApplicationId,
    });
  };

  const getProgressRatio = (application: HistoryApplication) => {
    if (!application.totalSteps) {
      return 0;
    }
    return Math.min(
      1,
      Math.max(0, application.stepsCompleted / application.totalSteps),
    );
  };

  const renderApplicantChip = (label: string) => (
    <View style={styles.applicantChip}>
      <Icon name="person-outline" size={ScaleFont(14)} color="#0F5EA8" />
      <Text style={styles.applicantChipText}>{label}</Text>
    </View>
  );

  const renderMiniStepIndicator = (application: HistoryApplication) => (
    <View style={styles.miniStepsRow}>
      {Array.from({ length: application.totalSteps || 6 }).map((_, index) => {
        const isCompleted = index < application.stepsCompleted;
        return (
          <View
            key={`${application.id}-mini-step-${index}`}
            style={[
              styles.miniStepBar,
              isCompleted && styles.miniStepBarActive,
            ]}
          />
        );
      })}
    </View>
  );

  const renderTimelineMeta = (
    label?: string,
    value?: string,
    align: 'left' | 'right' = 'left',
  ) => {
    if (!label || !value) {
      return <View style={styles.timelineSpacer} />;
    }
    return (
      <View
        style={[
          styles.timelineMetaBlock,
          align === 'right' && styles.timelineMetaRight,
        ]}
      >
        <Text style={styles.dateLabel}>{label}</Text>
        <Text style={styles.dateValue}>{value}</Text>
      </View>
    );
  };

  const renderSingleProgress = (application: HistoryApplication) => {
    const ratio = getProgressRatio(application) * 100;
    const markerLeft = `${ratio}%`;
    return (
      <View style={styles.singleProgress}>
        <View style={styles.singleProgressTrack} />
        <View
          style={[
            styles.singleProgressFill,
            {
              width: `${ratio}%`,
              backgroundColor: STATUS_COLOR_MAP[application.status],
            },
          ]}
        />
        <View
          style={[
            styles.singleProgressMarker,
            {
              left: markerLeft,
              borderColor: STATUS_COLOR_MAP[application.status],
            },
          ]}
        >
          <Image
            source={
              application.status === 'visa_rejected'
                ? require('../../assets/errorToast.png')
                : require('../../assets/successToast.png')
            }
            style={styles.markerIcon}
          />
        </View>
      </View>
    );
  };

  const renderHistoryCard = (application: HistoryApplication) => {
    const timelineStatusStyle = getStatusChipStyle(application.status);
    // Use same gradient as Draft cards - no colored gradients
    const gradient = ['#F4F9FF', '#FFFFFF'];

    return (
      <View key={application.id} style={styles.cardWrapper}>
        <LinearGradient colors={gradient} style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.headerContent}>
              <View style={styles.flagTitleRow}>
                <View style={styles.flagWrapper}>
                  <Image
                    source={{
                      uri: `https://flagcdn.com/w80/${application.countryCode}.png`,
                    }}
                    style={styles.flagImage}
                  />
                </View>
                <Text style={styles.destinationText}>
                  {application.destination}
                </Text>
              </View>
              <Text style={styles.visaMetaText}>
                {application.visaType} • {application.stayInfo} •{' '}
                {application.entryInfo}
              </Text>
              <Text style={styles.validityText}>{application.validity}</Text>
            </View>
            <View style={styles.iconSpacer} />
          </View>
          <View style={styles.cardDivider} />
          <View style={styles.applicantRow}>
            {renderApplicantChip(application.applicantName)}
            <View style={styles.stepSummaryBlock}>
              <Text style={styles.stepsLabel}>All steps completed</Text>
              {renderMiniStepIndicator(application)}
            </View>
          </View>

          <View style={styles.timelineMetaRow}>
            {renderTimelineMeta('Applied on:', application.appliedOn, 'left')}
            <View
              style={[
                styles.statusPill,
                { backgroundColor: timelineStatusStyle.backgroundColor },
              ]}
            >
              <Text
                style={[
                  styles.statusPillText,
                  { color: timelineStatusStyle.color },
                ]}
              >
                {application.progressLabelText}
              </Text>
            </View>
            {renderTimelineMeta(undefined, undefined, 'right')}
          </View>
          {renderSingleProgress(application)}

          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.outlineButton}
            onPress={() => handleViewDetails(application)}
          >
            <Text style={styles.outlineButtonText}>View details</Text>
          </TouchableOpacity>
        </LinearGradient>
      </View>
    );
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
            source={require('../../assets/arrow_left.png')}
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
          filteredHistory.map(renderHistoryCard)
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
    paddingHorizontal: ScaleFont(28),
    paddingVertical: ScaleFont(10),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: getHistoryHeaderPaddingTop(),
    paddingBottom: ScaleFont(16),
    backgroundColor: 'transparent',
    zIndex: 2,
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
    paddingBottom: ScaleFont(60),
  },
  cardWrapper: {
    marginBottom: ScaleFont(18),
    borderRadius: ScaleFont(20),
    shadowColor: '#0F18281A',
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 4,
  },
  card: {
    borderRadius: ScaleFont(20),
    padding: ScaleFont(18),
    borderWidth: 1,
    borderColor: '#ECF0F4',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(12),
  },
  headerContent: {
    flex: 1,
  },
  flagTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(10),
  },
  flagWrapper: {
    width: ScaleFont(46),
    height: ScaleFont(46),
    borderRadius: ScaleFont(14),
    backgroundColor: '#F3F6FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  flagImage: {
    width: ScaleFont(32),
    height: ScaleFont(32),
    borderRadius: ScaleFont(16),
  },
  destinationText: {
    fontSize: ScaleFont(15),
    fontFamily: Fonts.PoppinsSemiBold,
    color: '#08213A',
  },
  visaMetaText: {
    fontSize: ScaleFont(12),
    fontFamily: Fonts.PoppinsRegular,
    color: '#4E5F73',
  },
  validityText: {
    fontSize: ScaleFont(11),
    fontFamily: Fonts.PoppinsRegular,
    color: '#8895A3',
    marginTop: ScaleFont(2),
  },
  iconSpacer: {
    width: ScaleFont(30),
    height: ScaleFont(30),
  },
  cardDivider: {
    height: 1,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: '#E5E9F0',
    borderStyle: 'dashed',
    marginVertical: ScaleFont(14),
  },
  applicantRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: ScaleFont(12),
  },
  applicantChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ScaleFont(6),
    paddingHorizontal: ScaleFont(12),
    paddingVertical: ScaleFont(6),
    borderRadius: ScaleFont(16),
    backgroundColor: '#E8F1FF',
  },
  applicantChipText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(12),
    color: '#00366B',
  },
  stepSummaryBlock: {
    alignItems: 'flex-end',
  },
  stepsLabel: {
    fontFamily: Fonts.PoppinsRegular,
    color: '#7B8794',
    fontSize: ScaleFont(12),
  },
  miniStepsRow: {
    flexDirection: 'row',
    gap: ScaleFont(4),
    marginTop: ScaleFont(6),
  },
  miniStepBar: {
    width: ScaleFont(10),
    height: ScaleFont(4),
    borderRadius: ScaleFont(2),
    backgroundColor: '#D6DEEE',
  },
  miniStepBarActive: {
    backgroundColor: '#0F5EA8',
  },
  timelineMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: ScaleFont(12),
  },
  timelineMetaBlock: {
    flex: 1,
  },
  timelineSpacer: {
    flex: 1,
  },
  timelineMetaRight: {
    alignItems: 'flex-end',
  },
  dateLabel: {
    fontFamily: Fonts.PoppinsRegular,
    fontSize: ScaleFont(10),
    color: '#7B8794',
  },
  dateValue: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(11),
    color: '#00835A',
  },
  statusPill: {
    paddingHorizontal: ScaleFont(12),
    paddingVertical: ScaleFont(4),
    borderRadius: ScaleFont(20),
  },
  statusPillText: {
    fontFamily: Fonts.PoppinsMedium,
    fontSize: ScaleFont(11),
  },
  singleProgress: {
    height: ScaleFont(8),
    marginBottom: ScaleFont(16),
    justifyContent: 'center',
  },
  singleProgressTrack: {
    height: ScaleFont(6),
    backgroundColor: '#E4E8EF',
    borderRadius: ScaleFont(4),
  },
  singleProgressFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: ScaleFont(4),
  },
  singleProgressMarker: {
    position: 'absolute',
    top: -ScaleFont(6),
    width: ScaleFont(24),
    height: ScaleFont(24),
    borderRadius: ScaleFont(12),
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    marginLeft: -ScaleFont(12),
  },
  markerIcon: {
    width: ScaleFont(12),
    height: ScaleFont(12),
    resizeMode: 'contain',
  },
  outlineButton: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: '#E4E8EF',
    paddingVertical: ScaleFont(14),
    alignItems: 'center',
    marginTop: ScaleFont(4),
  },
  outlineButtonText: {
    fontFamily: Fonts.PoppinsSemiBold,
    color: '#0F5EA8',
    fontSize: ScaleFont(13),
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
